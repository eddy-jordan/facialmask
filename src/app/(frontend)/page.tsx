import Link from 'next/link'

import {
  ArrowRightIcon,
  ChatIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparkleIcon,
  StoreIcon,
  TikTokIcon,
  TruckIcon,
} from '@/components/Icons'
import { ProductGrid } from '@/components/ProductCard'
import { ProductVisual } from '@/components/ProductVisual'
import { Reveal, revealDelay } from '@/components/Reveal'
import { CONCERNS } from '@/collections/Products'
import { tiktokLink } from '@/lib/format'
import { getCategories, getProducts, getSettings } from '@/lib/queries'
import { HERO_IMAGES } from '@/lib/site'
import type { Media } from '@/payload-types'

const TRUST = [
  { icon: ShieldCheckIcon, title: '100% authentic', text: 'Sourced from trusted suppliers, never fakes.' },
  { icon: TruckIcon, title: 'Nationwide delivery', text: 'Accra in about 24 hours, all 16 regions.' },
  { icon: StoreIcon, title: 'Free pickup', text: 'Collect at the Weija Westhills Mall area.' },
  { icon: ChatIcon, title: 'Order on WhatsApp', text: 'Real help choosing what suits your skin.' },
]

const MARQUEE = [
  '100% authentic',
  'Skincare',
  'Nationwide delivery',
  'Supplements',
  'Free pickup at Weija Westhills',
  'Order on WhatsApp',
  'Pay with Mobile Money',
]

// The hero cards are never wider than about 200px.
const HERO_CARD_SIZES = '(min-width: 768px) 220px, 40vw'

const STEPS = [
  { n: '1', title: 'Fill your cart', text: 'Browse skincare and supplements and add what you need.' },
  {
    n: '2',
    title: 'Send it on WhatsApp',
    text: 'Checkout opens WhatsApp with your order already written. Just press send.',
  },
  {
    n: '3',
    title: 'Pay & receive',
    text: 'We confirm the delivery fee, you pay by Mobile Money, and your order is on its way.',
  },
]

export default async function HomePage() {
  // Featured products first, topped up with the newest ones so the grid is
  // always a full two rows of four.
  const [settings, categories, products] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ sort: 'featured', limit: 8 }),
  ])

  // Photos for the three floating hero cards: the owner's own (Store settings
  // > Home page pictures) where set, otherwise the defaults in lib/site.ts.
  const heroPics = HERO_IMAGES.map((fallback, i) => settings.heroImages?.[i]?.url || fallback)

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Soft glows over the background photo, kept faint so the photo shows. */}
        <div data-parallax="0.25" aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40">
          <div className="drift h-[36rem] w-[36rem] rounded-full bg-plum-300/20 blur-3xl" />
        </div>
        <div data-parallax="-0.12" aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-32">
          <div className="drift h-[28rem] w-[28rem] rounded-full bg-blush-300/15 blur-3xl" style={{ '--d': '-6s' } as React.CSSProperties} />
        </div>
        <div className="container-page relative grid items-center gap-12 py-14 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div className="on-photo">
            <p className="eyebrow rise">Skincare & supplements · Accra</p>
            <h1 style={{ '--d': '100ms' } as React.CSSProperties} className="rise mt-4 font-hero text-[2.7rem] font-semibold leading-[1.04] tracking-tight text-plum-950 sm:text-6xl lg:text-7xl">
              Glow with <em className="text-shimmer font-script px-1.5 text-[1.4em] font-normal not-italic drop-shadow-[0_2px_10px_rgba(29,10,43,0.55)]">authentic</em> skincare.
            </h1>
            <p style={{ '--d': '220ms' } as React.CSSProperties} className="rise mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Genuine products for every skin type, plus supplements for skin, hair and wellness.
              Delivered anywhere in Ghana, or pick up at Weija Westhills Mall.
            </p>
            <div style={{ '--d': '340ms' } as React.CSSProperties} className="rise mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary !px-7 !py-4">
                Shop now <ArrowRightIcon size={18} />
              </Link>
              <Link href="/contact" className="btn btn-outline !px-7 !py-4">
                Visit the store
              </Link>
            </div>
            <div style={{ '--d': '460ms' } as React.CSSProperties} className="rise mt-8 flex items-center gap-3 text-sm text-muted">
              <span className="glass flex h-9 w-9 items-center justify-center rounded-full text-gold-500">
                <ShieldCheckIcon size={18} />
              </span>
              Every product is guaranteed authentic
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden="true" data-parallax="-0.06">
            <div className="rise absolute inset-0" style={{ '--d': '200ms' } as React.CSSProperties}>
            <div className="absolute inset-[6%] rounded-full bg-gradient-to-br from-plum-400 via-plum-600 to-plum-900" />
            <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.5),transparent_50%)]" />
            <div className="spin-slow absolute inset-[13%] rounded-full border-2 border-dashed border-white/30" />
            <SparkleIcon size={22} className="float absolute right-[12%] top-[46%] text-white/80" />
            <SparkleIcon size={14} className="float absolute left-[46%] top-[10%] text-plum-300" style={{ '--d': '-2s' } as React.CSSProperties} />
            <div className="float glass absolute left-[2%] top-[16%] h-[48%] w-[42%] -rotate-6 rounded-[1.75rem] p-1.5">
              <div className="relative h-full overflow-hidden rounded-[1.35rem]">
                <ProductVisual src={heroPics[0]} alt="" kind="skincare" sizes={HERO_CARD_SIZES} priority />
              </div>
            </div>
            <div className="float glass absolute right-[3%] top-[6%] h-[42%] w-[38%] rotate-6 rounded-[1.75rem] p-1.5" style={{ '--d': '-2s' } as React.CSSProperties}>
              <div className="relative h-full overflow-hidden rounded-[1.35rem]">
                <ProductVisual src={heroPics[1]} alt="" kind="supplement" sizes={HERO_CARD_SIZES} priority />
              </div>
            </div>
            <div className="float glass absolute bottom-[4%] left-[29%] h-[46%] w-[42%] rotate-3 rounded-[1.75rem] p-1.5" style={{ '--d': '-4s' } as React.CSSProperties}>
              <div className="relative h-full overflow-hidden rounded-[1.35rem]">
                <ProductVisual src={heroPics[2]} alt="" kind="skincare" sizes={HERO_CARD_SIZES} priority />
              </div>
            </div>
            <div className="float glass absolute bottom-[16%] right-[0%] flex items-center gap-2.5 rounded-2xl px-4 py-3" style={{ '--d': '-1s' } as React.CSSProperties}>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-plum-500 to-plum-700 text-white">
                <StoreIcon size={16} />
              </span>
              <span>
                <span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-muted">Pickup</span>
                <span className="block font-display text-sm font-semibold text-plum-900">Weija Westhills</span>
              </span>
            </div>
            <div className="float glass absolute left-[0%] top-[2%] flex items-center gap-2 rounded-full px-3.5 py-2" style={{ '--d': '-3s' } as React.CSSProperties}>
              <ShieldCheckIcon size={16} className="text-gold-500" />
              <span className="text-xs font-semibold text-plum-900">100% authentic</span>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Moving ribbon */}
      <section aria-label="Why shop with us" className="overflow-hidden py-6">
        <div className="marquee -mx-4 -rotate-[1.5deg] border-y border-white/20 bg-gradient-to-r from-plum-950/80 via-plum-700/70 to-plum-950/80 py-3.5 shadow-[0_18px_40px_-20px_rgba(29,10,43,0.8)]">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
                {MARQUEE.map((t) => (
                  <li key={t} className="flex items-center gap-6 pr-6 font-display text-lg font-medium whitespace-nowrap text-white sm:text-xl">
                    {t}
                    <SparkleIcon size={16} className="text-plum-200" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="container-page mt-6">
        <ul className="glass grid grid-cols-1 gap-6 rounded-[2rem] px-6 py-7 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }, i) => (
            <li key={title} data-reveal="" style={revealDelay(i * 110)} className="flex gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-plum-500 to-plum-700 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_16px_-8px_rgba(90,31,128,0.7)]">
                <Icon size={21} />
              </span>
              <div>
                <p className="font-semibold text-plum-900">{title}</p>
                <p className="mt-0.5 text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container-page mt-20">
          <Reveal className="on-photo">
            <p className="eyebrow">Shop by category</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-plum-950 sm:text-4xl">
              What are you looking for?
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {categories.map((c, i) => {
              const img = c.image && typeof c.image === 'object' ? (c.image as Media) : null
              const isSupplement = /supplement|vitamin|wellness/.test(c.slug ?? '')
              return (
                <Reveal key={c.id} variant={i % 2 === 0 ? 'left' : 'right'} delay={i * 120}>
                <Link
                  href={`/shop/${c.slug}`}
                  className={`group relative flex h-full min-h-56 overflow-hidden rounded-[2rem] p-7 text-white shadow-[0_24px_48px_-24px_rgba(66,23,95,0.6)] transition hover:-translate-y-1 sm:min-h-72 ${
                    i % 2 === 0
                      ? 'bg-gradient-to-br from-plum-600 via-plum-800 to-plum-950'
                      : 'bg-gradient-to-br from-plum-500 via-plum-700 to-plum-900'
                  }`}
                >
                  <div aria-hidden="true" className="absolute -left-10 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
                  <div className="glass-dark absolute -bottom-6 -right-4 h-[85%] w-[52%] rotate-6 rounded-[1.75rem] p-1.5 transition duration-500 group-hover:rotate-3 group-hover:scale-105">
                    <div className="relative h-full overflow-hidden rounded-[1.35rem]">
                    <ProductVisual
                      src={img?.url}
                      alt={img?.alt || ''}
                      kind={isSupplement ? 'supplement' : 'skincare'}
                      sizes="(min-width: 640px) 25vw, 50vw"
                    />
                    </div>
                  </div>
                  <div className="relative z-10 flex max-w-[55%] flex-col">
                    <h3 className="font-display text-3xl font-semibold">{c.name}</h3>
                    {c.tagline && <p className="mt-2 text-sm text-white/95">{c.tagline}</p>}
                    <span className="glass-dark mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-plum-950/30 px-4 py-2 text-sm font-semibold">
                      Shop {c.name.toLowerCase()}
                      <ArrowRightIcon size={16} className="transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
                </Reveal>
              )
            })}
          </div>
        </section>
      )}

      {/* Featured */}
      {products.length > 0 && (
        <section className="container-page mt-20">
          <Reveal className="on-photo flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Customer favourites</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-plum-950 sm:text-4xl">
                Bestsellers
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden items-center gap-1.5 text-sm font-semibold text-plum-700 hover:text-white sm:inline-flex"
            >
              View all <ArrowRightIcon size={16} />
            </Link>
          </Reveal>
          <div className="mt-8">
            <ProductGrid products={products} />
          </div>
          <Link href="/shop" className="btn btn-outline mt-8 w-full sm:hidden">
            View all products
          </Link>
        </section>
      )}

      {/* Concerns */}
      <section className="container-page mt-20">
        <div data-reveal="zoom" className="glass rounded-[2rem] px-6 py-12 text-center sm:px-12">
          <p className="eyebrow">Shop by concern</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-plum-950 sm:text-4xl">
            What does your skin need?
          </h2>
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2.5">
            {CONCERNS.map((c) => (
              <Link
                key={c.value}
                href={`/shop?concern=${c.value}`}
                className="chip px-4 py-2.5 text-sm font-medium"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How ordering works */}
      <section className="container-page mt-20">
        <Reveal className="on-photo text-center">
          <p className="eyebrow">Easy ordering</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-plum-950 sm:text-4xl">
            How it works
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.n} data-reveal="" style={revealDelay(i * 140)} className="glass-soft relative overflow-hidden rounded-[1.75rem] p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-plum-500 to-plum-700 font-display text-lg font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_16px_-8px_rgba(90,31,128,0.7)]">
                {s.n}
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-plum-900">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* TikTok + visit */}
      <section className="container-page mt-20 grid gap-5 lg:grid-cols-2">
        {settings.tiktokHandle && (
          <div data-reveal="left" className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-plum-800 via-plum-950 to-[#160721] p-8 text-white shadow-[0_24px_48px_-24px_rgba(66,23,95,0.6)] sm:p-10">
            <div
              aria-hidden="true"
              className="drift absolute -right-16 -top-16 h-64 w-64 rounded-full bg-plum-600/50 blur-3xl"
            />
            <TikTokIcon size={36} className="relative" />
            <h2 className="relative mt-6 font-display text-3xl font-semibold">Watch us on TikTok</h2>
            <p className="relative mt-3 max-w-sm text-plum-100/85">
              Product reviews, routines, new arrivals and restock alerts. Follow{' '}
              <strong className="text-white">@{settings.tiktokHandle}</strong>.
            </p>
            <a
              href={tiktokLink(settings.tiktokHandle)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn glass-dark relative mt-8 text-white hover:bg-white/20"
            >
              Follow on TikTok
            </a>
          </div>
        )}
        <div data-reveal="right" className="glass rounded-[2rem] p-8 sm:p-10">
          <MapPinIcon size={34} className="text-plum-600" />
          <h2 className="mt-6 font-display text-3xl font-semibold text-plum-950">Visit or pick up</h2>
          <p className="mt-3 max-w-sm text-muted">
            Find us at the <strong className="text-ink">{settings.location}</strong>.
            {settings.openingHours ? ` Open ${settings.openingHours}.` : ''}
          </p>
          <Link href="/contact" className="btn btn-outline mt-8">
            Directions & delivery info
          </Link>
        </div>
      </section>
    </>
  )
}
