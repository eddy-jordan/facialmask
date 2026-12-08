import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Category, Product, StoreSetting } from '@/payload-types'

export const getPayloadClient = () => getPayload({ config })

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc'

const SORTS: Record<SortOption, string | string[]> = {
  featured: ['-featured', '-createdAt'],
  newest: '-createdAt',
  'price-asc': 'price',
  'price-desc': '-price',
}

// Storefront reads always run with visitor permissions (overrideAccess: false)
// so hidden products can never leak, even if a query forgets to filter.
const asVisitor = { overrideAccess: false } as const

// Used until the owner saves Store settings for the first time (and for any
// field left blank), so the site never renders without contact details.
const DEFAULT_SETTINGS = {
  whatsappNumber: '0592958316',
  tiktokHandle: 'thefacialmask_store',
  location: 'Weija Westhills Mall area, Accra',
}

export const getSettings = cache(async (): Promise<StoreSetting> => {
  const payload = await getPayloadClient()
  const doc = await payload.findGlobal({ slug: 'store-settings', depth: 0, ...asVisitor })
  return {
    ...doc,
    whatsappNumber: doc.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber,
    tiktokHandle: doc.tiktokHandle ?? DEFAULT_SETTINGS.tiktokHandle,
    location: doc.location || DEFAULT_SETTINGS.location,
  }
})

export const getCategories = cache(async (): Promise<Category[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'categories',
    sort: 'order',
    depth: 1,
    limit: 50,
    ...asVisitor,
  })
  return res.docs
})

export async function getProducts(opts: {
  category?: string
  search?: string
  concern?: string
  sort?: SortOption
  featured?: boolean
  limit?: number
  excludeId?: number | string
}): Promise<Product[]> {
  const payload = await getPayloadClient()
  const and: Where[] = [{ active: { equals: true } }]

  if (opts.category) and.push({ 'category.slug': { equals: opts.category } })
  if (opts.concern) and.push({ concerns: { contains: opts.concern } })
  if (opts.featured) and.push({ featured: { equals: true } })
  if (opts.excludeId !== undefined) and.push({ id: { not_equals: opts.excludeId } })
  if (opts.search?.trim()) {
    const q = opts.search.trim()
    and.push({
      or: [{ name: { like: q } }, { brand: { like: q } }, { shortDescription: { like: q } }],
    })
  }

  const res = await payload.find({
    collection: 'products',
    where: { and },
    sort: SORTS[opts.sort ?? 'featured'],
    depth: 1,
    limit: opts.limit ?? 100,
    ...asVisitor,
  })
  return res.docs
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { and: [{ slug: { equals: slug } }, { active: { equals: true } }] },
    depth: 1,
    limit: 1,
    ...asVisitor,
  })
  return res.docs[0] ?? null
})
