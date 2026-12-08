import Link from 'next/link'

import { instagramLink, tiktokLink, whatsappLink } from '@/lib/format'
import type { StoreSetting } from '@/payload-types'

import { ClockIcon, InstagramIcon, MapPinIcon, TikTokIcon, WhatsAppIcon } from './Icons'
import { Logo } from './Logo'
import type { NavLink } from './Header'

export function Footer({ settings, links }: { settings: StoreSetting; links: NavLink[] }) {
  const year = new Date().getFullYear()
  return (
    <footer className="relative mt-24 overflow-hidden bg-gradient-to-br from-plum-900 via-plum-950 to-[#160721] text-plum-100">
      <div aria-hidden="true" className="drift pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full bg-plum-600/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-0 h-96 w-[28rem] rounded-full bg-[#d48bb0]/20 blur-3xl" />
      <div className="container-page relative grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div data-reveal="">
          <Logo inverted />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-plum-200/80">
            Authentic skincare and supplements, carefully sourced and delivered across Ghana.
          </p>
          <div className="mt-6 flex gap-2">
            <a
              href={whatsappLink(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-dark rounded-full p-2.5 transition hover:bg-white/20"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon />
            </a>
            {settings.tiktokHandle && (
              <a
                href={tiktokLink(settings.tiktokHandle)}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-dark rounded-full p-2.5 transition hover:bg-white/20"
                aria-label="TikTok"
              >
                <TikTokIcon />
              </a>
            )}
            {settings.instagramHandle && (
              <a
                href={instagramLink(settings.instagramHandle)}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-dark rounded-full p-2.5 transition hover:bg-white/20"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
            )}
          </div>
        </div>

        <div data-reveal="" style={{ '--reveal-delay': '100ms' } as React.CSSProperties}>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-plum-300">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-plum-100/85 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal="" style={{ '--reveal-delay': '200ms' } as React.CSSProperties}>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-plum-300">Help</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/contact#delivery" className="text-plum-100/85 hover:text-white">
                Delivery & pickup
              </Link>
            </li>
            <li>
              <Link href="/contact#faq" className="text-plum-100/85 hover:text-white">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/cart" className="text-plum-100/85 hover:text-white">
                Your cart
              </Link>
            </li>
          </ul>
        </div>

        <div data-reveal="" style={{ '--reveal-delay': '300ms' } as React.CSSProperties}>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-plum-300">Visit us</h2>
          <ul className="mt-4 space-y-3 text-sm text-plum-100/85">
            <li className="flex gap-2.5">
              <MapPinIcon size={18} className="mt-0.5 shrink-0 text-plum-300" />
              {settings.location}
            </li>
            {settings.openingHours && (
              <li className="flex gap-2.5">
                <ClockIcon size={18} className="mt-0.5 shrink-0 text-plum-300" />
                {settings.openingHours}
              </li>
            )}
            <li className="flex gap-2.5">
              <WhatsAppIcon size={18} className="mt-0.5 shrink-0 text-plum-300" />
              <a href={whatsappLink(settings.whatsappNumber)} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                {settings.whatsappNumber}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-plum-200/60 sm:flex-row sm:justify-between">
          <p>© {year} The Facialmask Store. All rights reserved.</p>
          <p>100% authentic products · Nationwide delivery</p>
        </div>
      </div>
    </footer>
  )
}
