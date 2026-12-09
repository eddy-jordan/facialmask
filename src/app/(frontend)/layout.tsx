import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Fraunces, Parisienne, Plus_Jakarta_Sans } from 'next/font/google'

import { BackgroundSlideshow } from '@/components/BackgroundSlideshow'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { CartProvider } from '@/components/cart/CartProvider'
import { Footer } from '@/components/Footer'
import { Header, type NavLink } from '@/components/Header'
import { ScrollMotion } from '@/components/ScrollMotion'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { whatsappLink } from '@/lib/format'
import { getCategories, getSettings } from '@/lib/queries'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'

import './globals.css'

// Pages are cached and re-rendered at most every 10 minutes, and immediately
// whenever the owner saves a product, category or store setting in the admin
// (see hooks/revalidateSite.ts). Most visits are then served straight from the
// CDN cache: faster for customers on mobile data, and far fewer serverless
// function runs on the host's free plan. Pages that read the URL's query
// string (shop search and filters) still render per request automatically.
export const revalidate = 600

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' })
// Home page hero headline: Bodoni Moda (sharp fashion-magazine serif) with
// Parisienne script for the highlighted word (see .font-hero / .font-script).
const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  variable: '--font-bodoni',
  style: ['normal', 'italic'],
  display: 'swap',
})
const parisienne = Parisienne({ weight: '400', subsets: ['latin'], variable: '--font-parisienne', display: 'swap' })
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Authentic Skincare & Supplements in Accra`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_GH',
    description: SITE_DESCRIPTION,
  },
}

export const viewport: Viewport = {
  themeColor: '#3a1757',
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()])

  const links: NavLink[] = [
    { href: '/shop', label: 'Shop all' },
    ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
    { href: '/contact', label: 'Visit us' },
  ]

  const waHref = whatsappLink(settings.whatsappNumber, "Hello The Facialmask Store! I'd like to ask about a product.")

  return (
    // No custom <head> children: React matches non-metadata tags in <head>
    // one by one during hydration, and Netlify inserts a newline there that
    // breaks that match (React #418, whole page re-rendered). Metadata comes
    // from the `metadata` / `viewport` exports instead. suppressHydrationWarning:
    // ScrollMotion adds data-hydrated, and browser extensions often add
    // attributes to <html>.
    <html lang="en-GH" className={`${fraunces.variable} ${bodoni.variable} ${parisienne.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <BackgroundSlideshow />
        <ScrollMotion />
        <CartProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift"
          >
            Skip to content
          </a>
          <Header links={links} announcement={settings.announcement} whatsappHref={waHref} />
          {/* overflow-x-clip: slide-in animations never cause sideways scrolling,
              and unlike overflow-hidden it keeps sticky elements working. */}
          <main id="main" className="flex-1 overflow-x-clip">
            {children}
          </main>
          <Footer settings={settings} links={links} />
          <CartDrawer />
          <WhatsAppFloat href={waHref} />
        </CartProvider>
      </body>
    </html>
  )
}
