'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import { formatPrice } from '@/lib/format'

import { CloseIcon, TrashIcon } from '../Icons'
import { ProductVisual } from '../ProductVisual'
import { useCart } from './CartProvider'
import { QuantityStepper } from './QuantityStepper'

export function CartDrawer() {
  const { items, subtotal, count, drawerOpen, setDrawerOpen, setQuantity, removeItem } = useCart()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawerOpen, setDrawerOpen])

  return (
    <div
      className={`fixed inset-0 z-50 ${drawerOpen ? '' : 'pointer-events-none'}`}
      aria-hidden={!drawerOpen}
    >
      <div
        className={`absolute inset-0 bg-plum-950/30 backdrop-blur-[3px] transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={() => setDrawerOpen(false)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
        inert={!drawerOpen}
        className={`glass absolute bottom-2 right-2 top-2 flex w-[calc(100%-1rem)] max-w-md flex-col overflow-hidden rounded-[1.75rem] !bg-white/80 shadow-2xl outline-none transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : 'translate-x-[110%]'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/80 px-5 py-4">
          <h2 className="font-display text-xl font-semibold text-plum-900">
            Your cart <span className="text-base font-normal text-muted">({count})</span>
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-full p-2 text-plum-800 hover:bg-white/80"
            aria-label="Close cart"
          >
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="font-display text-2xl text-plum-900">Your cart is empty</p>
            <p className="text-muted">Find something your skin will love.</p>
            <Link href="/shop" className="btn btn-primary" onClick={() => setDrawerOpen(false)}>
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {items.map((item) => (
                <li key={item.id} className="glass-soft flex gap-4 rounded-2xl p-3">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl"
                  >
                    <ProductVisual src={item.image} alt={item.name} kind={item.kind} sizes="80px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    {item.brand && <p className="text-xs font-semibold uppercase tracking-wide text-plum-500">{item.brand}</p>}
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="line-clamp-2 font-medium text-ink hover:text-plum-700"
                    >
                      {item.name}
                    </Link>
                    {item.size && <p className="text-xs text-muted">{item.size}</p>}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <QuantityStepper
                        compact
                        value={item.quantity}
                        onChange={(n) => setQuantity(item.id, Math.max(1, n))}
                        label={item.name}
                      />
                      <span className="font-semibold text-plum-900">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="self-start rounded-full p-1.5 text-muted hover:bg-blush-100 hover:text-[#b0305a]"
                    aria-label={`Remove ${item.name}`}
                  >
                    <TrashIcon size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-white/80 bg-gradient-to-b from-white/40 to-plum-100/50 px-5 py-5">
              <div className="flex items-center justify-between text-lg">
                <span className="font-medium">Subtotal</span>
                <span className="font-semibold text-plum-900">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">Delivery fee is confirmed on WhatsApp. Pickup is free.</p>
              <Link
                href="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="btn btn-primary mt-4 w-full !py-4"
              >
                Checkout
              </Link>
              <Link
                href="/cart"
                onClick={() => setDrawerOpen(false)}
                className="mt-3 block text-center text-sm font-medium text-plum-700 underline-offset-4 hover:underline"
              >
                View full cart
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
