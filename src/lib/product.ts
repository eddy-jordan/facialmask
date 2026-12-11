import type { Category, Media, Product } from '@/payload-types'

import type { CartItem } from '@/components/cart/CartProvider'

function asObject<T extends object>(value: T | number | string | null | undefined): T | null {
  return value && typeof value === 'object' ? value : null
}

export function productCategory(product: Product): Category | null {
  return asObject<Category>(product.category)
}

export type ProductImage = { url: string; alt: string }

/** The photo for a category card: an upload, or a pasted Cloudinary link. */
export function categoryImage(category: Category): ProductImage | null {
  const uploaded = asObject<Media>(category.image)
  if (uploaded?.url) return { url: uploaded.url, alt: uploaded.alt || category.name }
  if (category.imageLink) return { url: category.imageLink, alt: category.name }
  return null
}

/**
 * Every photo of a product, in display order: uploaded images first, then
 * photos linked from Cloudinary. Alt text falls back to the product name.
 */
export function productImages(product: Product): ProductImage[] {
  const uploaded = (product.images ?? [])
    .map((m) => asObject<Media>(m))
    .filter((m): m is Media => !!m?.url)
    .map((m) => ({ url: m.url as string, alt: m.alt || product.name }))
  const linked = (product.imageLinks ?? [])
    .map((link) => ({ url: link.url?.trim() ?? '', alt: link.alt || product.name }))
    .filter((link) => !!link.url)
  return [...uploaded, ...linked]
}

export function mainImage(product: Product): ProductImage | null {
  return productImages(product)[0] ?? null
}

export function mainImageUrl(product: Product): string | null {
  return mainImage(product)?.url ?? null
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
  }
}
