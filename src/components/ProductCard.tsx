import Link from 'next/link'

import { mainImage, mainImageUrl, productKind, toCartItem } from '@/lib/product'
import type { Product } from '@/payload-types'

import { AddToCartButton } from './cart/AddToCartButton'
import { Price } from './Price'
import { ProductVisual } from './ProductVisual'
import { Reveal } from './Reveal'

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const href = `/products/${product.slug}`
  const outOfStock = product.stockStatus === 'out_of_stock'
  const onSale = typeof product.compareAtPrice === 'number' && product.compareAtPrice > product.price

  return (
    <article className="glass-soft shine group flex h-full flex-col rounded-[1.6rem] p-2 transition duration-300 hover:-translate-y-1 hover:shadow-[inset_0_1px_0_white,0_22px_44px_-20px_rgba(66,23,95,0.45)]">
      <Link href={href} className="relative block aspect-square overflow-hidden rounded-[1.2rem]" tabIndex={-1} aria-hidden="true">
        <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]">
          <ProductVisual
            src={mainImageUrl(product)}
            alt={mainImage(product)?.alt || product.name}
            kind={productKind(product)}
            priority={priority}
          />
        </div>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {onSale && (
            <span className="rounded-full bg-[#b0305a] px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-white">
              Sale
            </span>
          )}
          {product.stockStatus === 'low_stock' && (
            <span className="rounded-full bg-gold-100 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-[#8a6420]">
              Few left
            </span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-plum-900/80 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-white">
              Sold out
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 px-2.5 pb-2 pt-3.5">
        {product.brand && (
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-plum-500">{product.brand}</p>
        )}
        <h3 className="line-clamp-2 font-medium leading-snug text-ink">
          <Link href={href} className="hover:text-plum-700">
            {product.name}
          </Link>
        </h3>
        {product.size && <p className="text-xs text-muted">{product.size}</p>}
        <Price price={product.price} compareAt={product.compareAtPrice} className="mt-1" />
        <div className="mt-auto pt-3">
          <AddToCartButton item={toCartItem(product)} disabled={outOfStock} />
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products, priorityCount = 0 }: { products: Product[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <Reveal key={p.id} delay={(i % 4) * 90} className="h-full">
          <ProductCard product={p} priority={i < priorityCount} />
        </Reveal>
      ))}
    </div>
  )
}
