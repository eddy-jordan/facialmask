import type { Metadata, Viewport } from 'next'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'

import { CartDrawer } from '@/components/cart/CartDrawer'
import { CartProvider } from '@/components/cart/CartProvider'
import { Footer } from '@/components/Footer'
import { Header, type NavLink } from '@/components/Header'
import { ScrollMotion } from '@/components/ScrollMotion'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { EFFECTS_SCRIPT } from '@/lib/effectsScript'
import { whatsappLink } from '@/lib/format'
import { getCategories, getSettings } from '@/lib/queries'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'

import './globals.css'

// Content comes from the CMS and changes whenever the owner edits it, so pages
// render per request instead of being frozen at build time.
export const dynamic = 'force-dynamic'

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' })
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
  themeColor: '#5a1f80',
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
    // suppressHydrationWarning: the inline effects script marks <html> with
    // data-js before React hydrates.
    <html lang="en-GH" className={`${fraunces.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EFFECTS_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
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
