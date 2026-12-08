import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { AddToCartButton } from '@/components/cart/AddToCartButton'
import { CONCERNS, SKIN_TYPES } from '@/collections/Products'
import { ShieldCheckIcon, StoreIcon, TruckIcon, WhatsAppIcon } from '@/components/Icons'
import { Price } from '@/components/Price'
import { ProductGallery } from '@/components/ProductGallery'
import { ProductGrid } from '@/components/ProductCard'
import { Reveal } from '@/components/Reveal'
import { whatsappLink } from '@/lib/format'
import { mainImageUrl, productCategory, productKind, toCartItem } from '@/lib/product'
import { getProductBySlug, getProducts, getSettings } from '@/lib/queries'
import { SITE_URL } from '@/lib/site'
import type { Media } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}
  const image = mainImageUrl(product, 'full')
  return {
    title: product.brand ? `${product.brand} ${product.name}` : product.name,
    description: product.shortDescription || `Buy authentic ${product.name} in Ghana.`,
    openGraph: image ? { images: [{ url: image }] } : undefined,
    alternates: { canonical: `/products/${product.slug}` },
  }
}

const STOCK_LABEL = {
  in_stock: { text: 'In stock', cls: 'bg-[#e6f6ec] text-[#1a7a44]' },
  low_stock: { text: 'Only a few left', cls: 'bg-gold-100 text-[#8a6420]' },
  out_of_stock: { text: 'Out of stock', cls: 'bg-blush-100 text-[#b0305a]' },
} as const

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()])
  if (!product) notFound()

  const category = productCategory(product)
  const kind = productKind(product)
  const related = category
    ? await getProducts({ category: category.slug ?? undefined, excludeId: product.id, limit: 4 })
    : []

  const images = (product.images ?? [])
    .filter((m): m is Media => typeof m === 'object' && m !== null && !!m.url)
    .map((m) => ({ url: m.url as string, alt: m.alt || product.name }))

  const displayName = product.brand ? `${product.brand} ${product.name}` : product.name
  const productUrl = `${SITE_URL}/products/${product.slug}`
  const askHref = whatsappLink(
    settings.whatsappNumber,
    `Hello The Facialmask Store! I'm interested in ${displayName}${product.size ? ` (${product.size})` : ''}.\n${productUrl}`,
  )
  const stock = STOCK_LABEL[product.stockStatus]
  const skinTypes = SKIN_TYPES.filter((s) => product.skinTypes?.includes(s.value as never))
  const concerns = CONCERNS.filter((c) => product.concerns?.includes(c.value as never))

  const sections = [
    { title: 'Details', body: product.description },
    { title: 'How to use', body: product.howToUse },
    { title: 'Ingredients', body: product.ingredients },
  ].filter((s) => s.body?.trim())

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: displayName,
    description: product.shortDescription || product.description || undefined,
    image: images.map((i) => (i.url.startsWith('http') ? i.url : `${SITE_URL}${i.url}`)),
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'GHS',
      price: product.price,
      availability:
        product.stockStatus === 'out_of_stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
    },
  }

  return (
    <div className="container-page pt-8 md:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-plum-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        {category && (
          <>
            <Link href={`/shop/${category.slug}`} className="hover:text-plum-700">
              {category.name}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <Reveal variant="left">
          <div className="md:sticky md:top-28">
            <ProductGallery images={images} name={displayName} kind={kind} />
          </div>
        </Reveal>

        <Reveal variant="right" delay={120} className="flex flex-col">
          {product.brand && (
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-plum-500">{product.brand}</p>
          )}
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-plum-950 sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {product.size && <span className="text-muted">{product.size}</span>}
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stock.cls}`}>{stock.text}</span>
          </div>
          <Price price={product.price} compareAt={product.compareAtPrice} size="lg" className="mt-5" />

          {product.shortDescription && (
            <p className="mt-5 text-lg leading-relaxed text-ink/80">{product.shortDescription}</p>
          )}

          {(skinTypes.length > 0 || concerns.length > 0) && (
            <dl className="mt-6 space-y-3 text-sm">
              {skinTypes.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="mr-1 font-semibold text-plum-900">Skin type:</dt>
                  {skinTypes.map((s) => (
                    <dd key={s.value} className="chip px-3 py-1">
                      {s.label}
                    </dd>
                  ))}
                </div>
              )}
              {concerns.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="mr-1 font-semibold text-plum-900">Good for:</dt>
                  {concerns.map((c) => (
                    <dd key={c.value}>
                      <Link
                        href={`/shop?concern=${c.value}`}
                        className="chip inline-block px-3 py-1"
                      >
                        {c.label}
                      </Link>
                    </dd>
                  ))}
                </div>
              )}
            </dl>
          )}

          <div className="mt-8">
            <AddToCartButton
              variant="full"
              item={toCartItem(product)}
              disabled={product.stockStatus === 'out_of_stock'}
            />
            <a
              href={askHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp mt-3 w-full !py-4"
            >
              <WhatsAppIcon size={20} />
              {product.stockStatus === 'out_of_stock' ? 'Ask when it’s back in stock' : 'Ask about this product'}
            </a>
          </div>

          <ul className="glass-tint mt-8 grid gap-3 rounded-[1.5rem] p-5 text-sm">
            <li className="flex items-center gap-3">
              <ShieldCheckIcon size={20} className="shrink-0 text-plum-600" />
              100% authentic, sourced from trusted suppliers
            </li>
            <li className="flex items-center gap-3">
              <TruckIcon size={20} className="shrink-0 text-plum-600" />
              Delivery anywhere in Ghana, fee confirmed on WhatsApp
            </li>
            <li className="flex items-center gap-3">
              <StoreIcon size={20} className="shrink-0 text-plum-600" />
              Free pickup at the {settings.location}
            </li>
          </ul>

          {sections.length > 0 && (
            <div className="glass-soft mt-8 divide-y divide-white/80 rounded-[1.5rem] px-5">
              {sections.map((s, i) => (
                <details key={s.title} className="group py-1" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold text-plum-900 [&::-webkit-details-marker]:hidden">
                    {s.title}
                    <span className="text-xl font-light text-plum-500 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="whitespace-pre-line pb-5 leading-relaxed text-ink/80">{s.body}</p>
                </details>
              ))}
            </div>
          )}
        </Reveal>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <Reveal as="h2" className="font-display text-3xl font-semibold text-plum-950">
            You may also like
          </Reveal>
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  )
}
