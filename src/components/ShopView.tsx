import Link from 'next/link'
import { Suspense } from 'react'

import { CONCERNS } from '@/collections/Products'
import { getCategories, getProducts, type SortOption } from '@/lib/queries'

import { SearchIcon } from './Icons'
import { ProductGrid } from './ProductCard'
import { Reveal } from './Reveal'
import { SortSelect } from './SortSelect'

export type ShopSearchParams = { q?: string; sort?: string; concern?: string }

const SORT_VALUES: SortOption[] = ['featured', 'newest', 'price-asc', 'price-desc']

export async function ShopView({
  categorySlug,
  searchParams,
}: {
  categorySlug?: string
  searchParams: ShopSearchParams
}) {
  const sort = SORT_VALUES.includes(searchParams.sort as SortOption)
    ? (searchParams.sort as SortOption)
    : 'featured'
  const concern = CONCERNS.some((c) => c.value === searchParams.concern) ? searchParams.concern : undefined
  const q = typeof searchParams.q === 'string' ? searchParams.q.slice(0, 80) : ''

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ category: categorySlug, concern, search: q, sort }),
  ])
  const category = categories.find((c) => c.slug === categorySlug)
  const base = categorySlug ? `/shop/${categorySlug}` : '/shop'

  const withParams = (overrides: Partial<ShopSearchParams>) => {
    const p = new URLSearchParams()
    const merged = { q, sort: sort === 'featured' ? undefined : sort, concern, ...overrides }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const s = p.toString()
    return s ? `${base}?${s}` : base
  }

  const title = q ? `Results for “${q}”` : category?.name ?? 'Shop all'
  const concernLabel = CONCERNS.find((c) => c.value === concern)?.label

  return (
    <div className="on-photo container-page pb-8 pt-10 md:pt-14">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-plum-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        {category ? (
          <>
            <Link href="/shop" className="hover:text-plum-700">
              Shop
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{category.name}</span>
          </>
        ) : (
          <span className="text-ink">Shop</span>
        )}
      </nav>

      <Reveal className="mt-4 flex flex-col gap-2">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-plum-950 sm:text-5xl">{title}</h1>
        {category?.tagline && !q && <p className="text-lg text-muted">{category.tagline}</p>}
      </Reveal>

      {/* Category tabs */}
      <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
        {[{ slug: undefined, name: 'All' }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))].map((c) => {
          const active = c.slug === categorySlug
          return (
            <Link
              key={c.slug ?? 'all'}
              href={c.slug ? `/shop/${c.slug}` : '/shop'}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                active ? 'chip chip-active' : 'chip'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              {c.name}
            </Link>
          )
        })}
      </div>

      {/* Search + sort */}
      <div className="glass mt-5 flex flex-col gap-3 rounded-[1.6rem] p-3 sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:pr-5">
        <form action={base} role="search" className="relative w-full sm:max-w-sm">
          {concern && <input type="hidden" name="concern" value={concern} />}
          {sort !== 'featured' && <input type="hidden" name="sort" value={sort} />}
          <label htmlFor="shop-search" className="sr-only">
            Search products
          </label>
          <SearchIcon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="shop-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search by name or brand"
            className="field !rounded-full !py-2.5 pl-11"
          />
        </form>
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <p className="text-sm text-muted" aria-live="polite">
            {products.length} product{products.length === 1 ? '' : 's'}
          </p>
          <Suspense>
            <SortSelect value={sort} />
          </Suspense>
        </div>
      </div>

      {/* Concern chips */}
      <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {CONCERNS.map((c) => {
          const active = c.value === concern
          return (
            <Link
              key={c.value}
              href={withParams({ concern: active ? undefined : c.value })}
              scroll={false}
              className={`shrink-0 px-3.5 py-1.5 text-[0.82rem] font-medium ${active ? 'chip chip-active' : 'chip'}`}
              aria-pressed={active}
            >
              {c.label}
            </Link>
          )
        })}
      </div>

      <div className="mt-8">
        {products.length > 0 ? (
          <ProductGrid products={products} priorityCount={4} />
        ) : (
          <div className="glass rounded-[2rem] px-6 py-16 text-center">
            <p className="font-display text-2xl text-plum-900">No products found</p>
            <p className="mt-2 text-muted">
              {q || concernLabel
                ? 'Try a different search or clear the filters.'
                : 'New stock is coming soon. Ask us on WhatsApp for what you need.'}
            </p>
            {(q || concern) && (
              <Link href={base} className="btn btn-outline mt-6">
                Clear filters
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
