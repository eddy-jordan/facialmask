'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useCart } from './cart/CartProvider'
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, WhatsAppIcon } from './Icons'
import { Logo } from './Logo'

export type NavLink = { href: string; label: string }

export function Header({
  links,
  announcement,
  whatsappHref,
}: {
  links: NavLink[]
  announcement?: string | null
  whatsappHref: string
}) {
  const { count, ready, setDrawerOpen } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const pathname = usePathname()

  useEffect(() => setMenuOpen(false), [pathname])

  // Slide the header away while scrolling down (more room for products on
  // phones) and bring it back as soon as the visitor scrolls up.
  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 160)
        lastY = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {announcement && (
        <div className="bg-gradient-to-r from-plum-900 via-plum-700 to-plum-900 px-4 py-2 text-center text-xs font-medium tracking-wide text-plum-100 sm:text-[0.8rem]">
          {announcement}
        </div>
      )}
      <header
        className={`sticky top-0 z-40 px-3 pt-3 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] md:px-5 ${
          hidden && !menuOpen ? '-translate-y-[130%]' : 'translate-y-0'
        }`}
      >
        <div
          className={`glass mx-auto max-w-7xl overflow-hidden rounded-[1.4rem] transition-shadow duration-300 md:rounded-full ${
            scrolled ? 'shadow-[0_16px_40px_-18px_rgba(125,26,76,0.45)]' : ''
          }`}
        >
        <div className="flex h-14 items-center gap-3 px-3 md:h-16 md:px-5">
          <button
            type="button"
            className="-ml-2 rounded-full p-2 text-plum-900 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>

          <Logo />

          <nav className="ml-8 hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((l) => {
              const active = l.href === pathname
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-full px-3.5 py-2 text-[0.92rem] font-medium transition ${
                    active
                      ? 'bg-white/80 text-plum-800 shadow-[inset_0_1px_0_white,0_0_0_1px_rgba(244,163,196,0.5)]'
                      : 'text-ink/80 hover:bg-white/60 hover:text-plum-800'
                  }`}
                >
                  {l.label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <form action="/shop" className="relative hidden lg:block" role="search">
              <label htmlFor="header-search" className="sr-only">
                Search products
              </label>
              <SearchIcon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Search products"
                className="h-10 w-56 rounded-full border border-white/90 bg-white/60 pl-10 pr-4 text-sm shadow-[inset_0_1px_2px_rgba(125,26,76,0.06),0_0_0_1px_rgba(244,163,196,0.4)] outline-none transition focus:w-64 focus:bg-white/90"
              />
            </form>
            <Link
              href="/shop"
              className="rounded-full p-2.5 text-plum-900 hover:bg-white/70 lg:hidden"
              aria-label="Search products"
            >
              <SearchIcon size={21} />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full p-2.5 text-[#1fa855] hover:bg-white/70 sm:inline-flex"
              aria-label="Chat with us on WhatsApp"
            >
              <WhatsAppIcon size={21} />
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative rounded-full p-2.5 text-plum-900 hover:bg-white/70"
              aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
            >
              <BagIcon size={22} />
              {ready && count > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-gradient-to-br from-plum-500 to-plum-700 px-1 text-[0.65rem] font-bold text-white shadow-[0_2px_6px_rgba(163,32,95,0.5)]">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          inert={!menuOpen}
          className={`overflow-hidden border-t transition-[max-height] duration-300 md:hidden ${
            menuOpen ? 'max-h-[28rem] border-white/70' : 'max-h-0 border-transparent'
          }`}
        >
          <div className="px-3 py-4">
            <form action="/shop" role="search" className="relative mb-3">
              <label htmlFor="mobile-search" className="sr-only">
                Search products
              </label>
              <SearchIcon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input id="mobile-search" name="q" type="search" placeholder="Search products" className="field !rounded-full pl-11" />
            </form>
            <nav className="flex flex-col" aria-label="Mobile">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-xl px-3 py-3 text-lg font-medium text-plum-900 hover:bg-white/70"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
        </div>
      </header>
    </>
  )
}
