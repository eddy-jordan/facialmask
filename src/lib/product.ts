import type { Category, Media, Product } from '@/payload-types'

import type { CartItem } from '@/components/cart/CartProvider'

function asObject<T extends object>(value: T | number | string | null | undefined): T | null {
  return value && typeof value === 'object' ? value : null
}

export function productCategory(product: Product): Category | null {
  return asObject<Category>(product.category)
}

/** Supplements get a capsule illustration; everything else is treated as skincare. */
export function productKind(product: Product): CartItem['kind'] {
  const slug = productCategory(product)?.slug ?? ''
  return /supplement|vitamin|wellness/.test(slug) ? 'supplement' : 'skincare'
}

export function mainImage(product: Product): Media | null {
  return asObject<Media>(product.images?.[0])
}

export function mainImageUrl(product: Product, size: 'card' | 'full' = 'card'): string | null {
  const m = mainImage(product)
  if (!m) return null
  return (size === 'card' ? m.sizes?.card?.url : null) || m.url || null
}

/** The plain, serialisable subset of a product that the cart stores. */
export function toCartItem(product: Product): Omit<CartItem, 'quantity'> {
  return {
    id: product.id,
    slug: product.slug ?? String(product.id),
    name: product.name,
    brand: product.brand ?? null,
    size: product.size ?? null,
    price: product.price,
    image: mainImageUrl(product),
    kind: productKind(product),
  }
}
