import type { Metadata } from 'next'

import { ShopView, type ShopSearchParams } from '@/components/ShopView'

export const metadata: Metadata = {
  title: 'Shop all',
  description: 'Browse authentic skincare and supplements with delivery across Ghana.',
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopSearchParams> }) {
  return <ShopView searchParams={await searchParams} />
}
