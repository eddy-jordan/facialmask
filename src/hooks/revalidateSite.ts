import { revalidatePath } from 'next/cache'

/**
 * Refreshes cached storefront pages after the owner edits content in the
 * admin. Outside a Next.js request (e.g. the seed script) there is no cache to
 * clear, and revalidatePath throws, so that case is ignored.
 */
export function revalidateSite() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // not running inside Next.js
  }
}
