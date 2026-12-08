const ghs = new Intl.NumberFormat('en-GH', {
  style: 'currency',
  currency: 'GHS',
  minimumFractionDigits: 2,
})

/** 120 -> "GH₵120.00" */
export function formatPrice(amount: number): string {
  return ghs.format(amount)
}

/**
 * Converts a Ghana phone number in any common format (0592958316,
 * +233 59 295 8316, 233592958316) to the digits-only international form
 * wa.me expects: 233592958316.
 */
export function toInternationalGhana(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('233')) return digits
  if (digits.startsWith('0')) return `233${digits.slice(1)}`
  return digits
}

/** True for a valid Ghana mobile number in local or international format. */
export function isGhanaMobile(phone: string): boolean {
  return /^233[2-5]\d{8}$/.test(toInternationalGhana(phone))
}

export function whatsappLink(phone: string, message?: string): string {
  const base = `https://wa.me/${toInternationalGhana(phone)}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function tiktokLink(handle: string): string {
  return `https://www.tiktok.com/@${handle.replace(/^@/, '')}`
}

export function instagramLink(handle: string): string {
  return `https://www.instagram.com/${handle.replace(/^@/, '')}`
}
