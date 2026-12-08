'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition } from 'react'

import { useCart } from '@/components/cart/CartProvider'
import { CheckIcon, StoreIcon, TruckIcon, WhatsAppIcon } from '@/components/Icons'
import { ProductVisual } from '@/components/ProductVisual'
import { formatPrice } from '@/lib/format'

import { placeOrder } from './actions'

type Fulfilment = 'delivery' | 'pickup'

export function CheckoutForm({
  regions,
  location,
  deliveryInfo,
  pickupInfo,
  paymentInfo,
}: {
  regions: string[]
  location: string
  deliveryInfo: string
  pickupInfo: string
  paymentInfo: string
}) {
  const { items, subtotal, ready, clear } = useCart()
  const [fulfilment, setFulfilment] = useState<Fulfilment>('delivery')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState<{ orderNumber: string; whatsappUrl: string } | null>(null)
  const [pending, startTransition] = useTransition()

  // After the order is saved, hand the customer straight to WhatsApp. The
  // button on the success screen is the fallback if the redirect is blocked.
  useEffect(() => {
    if (!done) return
    const t = window.setTimeout(() => {
      window.location.href = done.whatsappUrl
    }, 1200)
    return () => window.clearTimeout(t)
  }, [done])

  if (done) {
    return (
      <div className="on-photo container-page max-w-xl pt-16 text-center">
        <div className="glass rounded-[2rem] px-6 py-10 sm:px-10">
        <span className="glass mx-auto flex h-16 w-16 items-center justify-center rounded-full text-[#1a9a4c]">
          <CheckIcon size={32} />
        </span>
        <h1 className="mt-6 font-display text-4xl font-semibold text-plum-950">Almost done!</h1>
        <p className="mt-3 text-lg text-muted">
          Your order <strong className="text-ink">{done.orderNumber}</strong> is ready. Send it to us on WhatsApp
          and we will confirm the total and payment.
        </p>
        <a href={done.whatsappUrl} className="btn btn-whatsapp mt-8 w-full !py-4 text-base">
          <WhatsAppIcon size={22} /> Send order on WhatsApp
        </a>
        <p className="mt-4 text-sm text-muted">Opening WhatsApp… If nothing happens, tap the button above.</p>
        <Link href="/shop" className="mt-8 inline-block text-sm font-medium text-plum-700 hover:underline">
          Continue shopping
        </Link>
        </div>
      </div>
    )
  }

  if (ready && items.length === 0) {
    return (
      <div className="on-photo container-page max-w-xl pt-16 text-center">
        <h1 className="font-display text-4xl font-semibold text-plum-950">Checkout</h1>
        <p className="mt-4 text-muted">Your cart is empty.</p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Start shopping
        </Link>
      </div>
    )
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const get = (k: string) => String(form.get(k) ?? '')
    setError(null)
    setFieldErrors({})

    startTransition(async () => {
      try {
        const res = await placeOrder({
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
          name: get('name'),
          phone: get('phone'),
          fulfilment,
          region: get('region'),
          city: get('city'),
          address: get('address'),
          note: get('note'),
          website: get('website'),
        })
        if (res.ok) {
          clear()
          setDone({ orderNumber: res.orderNumber, whatsappUrl: res.whatsappUrl })
          window.scrollTo({ top: 0 })
        } else {
          setError(res.error)
          setFieldErrors(res.fieldErrors ?? {})
        }
      } catch {
        setError('Something went wrong. Please check your connection and try again.')
      }
    })
  }

  const fieldProps = (name: string) => ({
    id: name,
    name,
    'aria-invalid': fieldErrors[name] ? true : undefined,
    'aria-describedby': fieldErrors[name] ? `${name}-error` : undefined,
  })
  const FieldError = ({ name }: { name: string }) =>
    fieldErrors[name] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm text-[#c02f52]">
        {fieldErrors[name]}
      </p>
    ) : null

  return (
    <div className="on-photo container-page pt-10 md:pt-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-plum-950 sm:text-5xl">Checkout</h1>
      <p className="mt-2 text-muted">No account needed. We will finish your order with you on WhatsApp.</p>

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          {/* Contact */}
          <fieldset className="glass-soft rounded-[2rem] p-5 sm:p-7">
            <legend className="float-left w-full font-display text-2xl font-semibold text-plum-900">Your details</legend>
            <div className="clear-both grid gap-4 pt-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                  Full name
                </label>
                <input {...fieldProps('name')} autoComplete="name" required className="field" />
                <FieldError name="name" />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-medium">
                  Phone (WhatsApp)
                </label>
                <input
                  {...fieldProps('phone')}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="024 123 4567"
                  required
                  className="field"
                />
                <FieldError name="phone" />
              </div>
            </div>
          </fieldset>

          {/* Fulfilment */}
          <fieldset className="glass-soft rounded-[2rem] p-5 sm:p-7">
            <legend className="float-left w-full font-display text-2xl font-semibold text-plum-900">Delivery or pickup?</legend>
            <div className="clear-both grid gap-3 pt-5 sm:grid-cols-2">
              {(
                [
                  { value: 'delivery', icon: TruckIcon, title: 'Deliver to me', text: 'Anywhere in Ghana' },
                  { value: 'pickup', icon: StoreIcon, title: 'I’ll pick it up', text: 'Free · Weija Westhills' },
                ] as const
              ).map(({ value, icon: Icon, title, text }) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${
                    fulfilment === value ? 'border-plum-400 bg-white/90 shadow-[0_10px_24px_-14px_rgba(90,31,128,0.6)]' : 'border-white/90 bg-white/50 hover:bg-white/80'
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfilment"
                    value={value}
                    checked={fulfilment === value}
                    onChange={() => setFulfilment(value)}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      fulfilment === value ? 'bg-gradient-to-br from-plum-500 to-plum-700 text-white' : 'bg-plum-100 text-plum-700'
                    }`}
                  >
                    <Icon size={22} />
                  </span>
                  <span>
                    <span className="block font-semibold text-plum-900">{title}</span>
                    <span className="block text-sm text-muted">{text}</span>
                  </span>
                </label>
              ))}
            </div>

            {fulfilment === 'delivery' ? (
              <div className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="region" className="mb-1.5 block text-sm font-medium">
                      Region
                    </label>
                    <select {...fieldProps('region')} defaultValue="Greater Accra" className="field">
                      {regions.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <FieldError name="region" />
                  </div>
                  <div>
                    <label htmlFor="city" className="mb-1.5 block text-sm font-medium">
                      City / town
                    </label>
                    <input
                      {...fieldProps('city')}
                      autoComplete="address-level2"
                      placeholder="e.g. Kasoa"
                      className="field"
                    />
                    <FieldError name="city" />
                  </div>
                </div>
                <div>
                  <label htmlFor="address" className="mb-1.5 block text-sm font-medium">
                    Address or landmark
                  </label>
                  <textarea
                    {...fieldProps('address')}
                    rows={2}
                    autoComplete="street-address"
                    placeholder="House number, street, GhanaPost GPS or a nearby landmark"
                    className="field resize-none"
                  />
                  <FieldError name="address" />
                </div>
                {deliveryInfo && <p className="glass-tint rounded-2xl p-4 text-sm text-plum-900/80">{deliveryInfo}</p>}
              </div>
            ) : (
              <p className="glass-tint mt-5 rounded-2xl p-4 text-sm text-plum-900/80">
                {pickupInfo || `Pick up at the ${location}.`}
              </p>
            )}
          </fieldset>

          <div className="glass-soft rounded-[2rem] p-5 sm:p-7">
            <label htmlFor="note" className="mb-1.5 block text-sm font-medium">
              Note <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              placeholder="Anything we should know? e.g. best time to call, skin concerns"
              className="field resize-none"
            />
          </div>

          {/* Honeypot for spam bots */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
        </div>

        {/* Summary */}
        <aside className="glass h-fit rounded-[2rem] p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-semibold text-plum-900">Your order</h2>
          {!ready ? (
            <div className="mt-5 h-24 animate-pulse rounded-xl bg-white/60" />
          ) : (
            <ul className="mt-5 space-y-4">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <ProductVisual src={item.image} alt={item.name} kind={item.kind} sizes="56px" />
                    <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-lg bg-gradient-to-br from-plum-500 to-plum-700 px-1 text-[0.68rem] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <span className="line-clamp-2 flex-1 text-sm">{item.name}</span>
                  <span className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-6 space-y-2.5 border-t border-white/80 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">{fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</dt>
              <dd className="text-muted">{fulfilment === 'delivery' ? 'Confirmed on WhatsApp' : 'Free'}</dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-blush-100 p-3 text-sm text-[#a02446]">
              {error}
            </p>
          )}

          <button type="submit" disabled={pending || !ready} className="btn btn-whatsapp mt-6 w-full !py-4 text-base">
            <WhatsAppIcon size={22} />
            {pending ? 'Preparing your order…' : 'Order on WhatsApp'}
          </button>
          {paymentInfo && <p className="mt-4 text-center text-xs leading-relaxed text-muted">{paymentInfo}</p>}
        </aside>
      </form>
    </div>
  )
}
