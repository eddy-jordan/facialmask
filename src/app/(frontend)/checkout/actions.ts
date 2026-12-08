'use server'

import { GHANA_REGIONS } from '@/collections/Orders'
import { formatPrice, isGhanaMobile, whatsappLink } from '@/lib/format'
import { getPayloadClient, getSettings } from '@/lib/queries'

export type PlaceOrderInput = {
  items: { id: number | string; quantity: number }[]
  name: string
  phone: string
  fulfilment: 'delivery' | 'pickup'
  region?: string
  city?: string
  address?: string
  note?: string
  /** Honeypot: real customers never see or fill this field. */
  website?: string
}

export type PlaceOrderResult =
  | {
      ok: true
      orderNumber: string
      whatsappUrl: string
      /** Server-confirmed prices, so the cart can be corrected if anything changed. */
      subtotal: number
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }

const MAX_LINES = 40
const MAX_QTY = 20

function makeOrderNumber() {
  const d = new Date()
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(
    d.getDate(),
  ).padStart(2, '0')}`
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `TFM-${ymd}-${rand}`
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/**
 * Records the order in the CMS (so the owner has a list of every order and
 * its status), then returns a WhatsApp link with the order written out.
 * Prices and stock are always re-read from the database: the browser's cart
 * is never trusted for amounts.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  // Bots that fill the hidden field get a fake success and no order.
  if (clean(input.website, 200)) {
    return { ok: true, orderNumber: 'TFM-0', whatsappUrl: '/', subtotal: 0 }
  }

  const name = clean(input.name, 80)
  const phone = clean(input.phone, 20)
  const fulfilment = input.fulfilment === 'pickup' ? 'pickup' : 'delivery'
  const region = clean(input.region, 40)
  const city = clean(input.city, 80)
  const address = clean(input.address, 300)
  const note = clean(input.note, 500)

  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) fieldErrors.name = 'Please enter your name.'
  if (!isGhanaMobile(phone)) fieldErrors.phone = 'Enter a valid Ghana phone number, e.g. 024 123 4567.'
  if (fulfilment === 'delivery') {
    if (!GHANA_REGIONS.includes(region as (typeof GHANA_REGIONS)[number])) fieldErrors.region = 'Choose your region.'
    if (city.length < 2) fieldErrors.city = 'Enter your city or town.'
    if (address.length < 4) fieldErrors.address = 'Enter an address or landmark so the rider can find you.'
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: 'Please check the highlighted fields.', fieldErrors }
  }

  // Merge duplicate lines and clamp quantities.
  const wanted = new Map<string, number>()
  for (const line of (Array.isArray(input.items) ? input.items : []).slice(0, MAX_LINES)) {
    const qty = Math.floor(Number(line?.quantity))
    if (line?.id === undefined || !Number.isFinite(qty) || qty < 1) continue
    const key = String(line.id)
    wanted.set(key, Math.min(MAX_QTY, (wanted.get(key) ?? 0) + qty))
  }
  if (wanted.size === 0) return { ok: false, error: 'Your cart is empty.' }

  const payload = await getPayloadClient()
  const settings = await getSettings()

  const { docs: products } = await payload.find({
    collection: 'products',
    where: { id: { in: [...wanted.keys()] } },
    limit: MAX_LINES,
    depth: 0,
    overrideAccess: false, // hidden products cannot be ordered
  })

  const unavailable: string[] = []
  const lines = products.flatMap((p) => {
    if (p.stockStatus === 'out_of_stock') {
      unavailable.push(p.name)
      return []
    }
    const quantity = wanted.get(String(p.id)) ?? 0
    const label = [p.brand, p.name].filter(Boolean).join(' ') + (p.size ? ` (${p.size})` : '')
    return [{ product: p.id, name: label, unitPrice: p.price, quantity }]
  })

  if (unavailable.length) {
    return {
      ok: false,
      error: `Sorry, ${unavailable.join(', ')} just sold out. Please remove it from your cart to continue.`,
    }
  }
  if (lines.length !== wanted.size) {
    return {
      ok: false,
      error: 'Some items in your cart are no longer available. Please refresh the page and try again.',
    }
  }

  const subtotal = Math.round(lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0) * 100) / 100

  let orderNumber = ''
  for (let attempt = 0; attempt < 4 && !orderNumber; attempt++) {
    const candidate = makeOrderNumber()
    try {
      await payload.create({
        collection: 'orders',
        data: {
          orderNumber: candidate,
          status: 'new',
          customerName: name,
          customerPhone: phone,
          fulfilment,
          delivery: fulfilment === 'delivery' ? { region: region as never, city, address } : undefined,
          items: lines,
          subtotal,
          customerNote: note || undefined,
        },
      })
      orderNumber = candidate
    } catch (err) {
      // Most likely a duplicate order number: try another one.
      if (attempt === 3) {
        payload.logger.error({ err }, 'Failed to save order')
        return {
          ok: false,
          error: 'We could not save your order. Please try again, or message us directly on WhatsApp.',
        }
      }
    }
  }

  const message = [
    `Hello The Facialmask Store! I'd like to place an order.`,
    ``,
    `*Order ${orderNumber}*`,
    ...lines.map((l) => `• ${l.quantity} × ${l.name}: ${formatPrice(l.unitPrice * l.quantity)}`),
    ``,
    `*Subtotal: ${formatPrice(subtotal)}*`,
    fulfilment === 'delivery' ? `Delivery fee: please confirm` : `Pickup: free`,
    ``,
    `Name: ${name}`,
    `Phone: ${phone}`,
    fulfilment === 'delivery'
      ? `Deliver to: ${address}, ${city}, ${region} Region`
      : `I'll pick up at the store (${settings.location}).`,
    ...(note ? [`Note: ${note}`] : []),
  ].join('\n')

  return {
    ok: true,
    orderNumber,
    whatsappUrl: whatsappLink(settings.whatsappNumber, message),
    subtotal,
  }
}
