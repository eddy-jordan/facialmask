import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ShopView, type ShopSearchParams } from '@/components/ShopView'
import { getCategories } from '@/lib/queries'

type Props = {
  params: Promise<{ category: string }>
  searchParams: Promise<ShopSearchParams>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const match = (await getCategories()).find((c) => c.slug === category)
  return match
    ? {
        title: match.name,
        description: match.tagline || `Shop authentic ${match.name.toLowerCase()} in Ghana.`,
      }
    : {}
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params
  const exists = (await getCategories()).some((c) => c.slug === category)
  if (!exists) notFound()
  return <ShopView categorySlug={category} searchParams={await searchParams} />
}
