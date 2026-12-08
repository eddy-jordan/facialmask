import type { Metadata } from 'next'

import { GHANA_REGIONS } from '@/collections/Orders'
import { getSettings } from '@/lib/queries'

import { CheckoutForm } from './CheckoutForm'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }

export default async function CheckoutPage() {
  const settings = await getSettings()
  return (
    <CheckoutForm
      regions={[...GHANA_REGIONS]}
      location={settings.location ?? 'Weija Westhills Mall area, Accra'}
      deliveryInfo={settings.deliveryInfo ?? ''}
      pickupInfo={settings.pickupInfo ?? ''}
      paymentInfo={settings.paymentInfo ?? ''}
    />
  )
}
