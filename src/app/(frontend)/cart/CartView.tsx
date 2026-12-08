'use client'

import Link from 'next/link'

import { useCart } from '@/components/cart/CartProvider'
import { QuantityStepper } from '@/components/cart/QuantityStepper'
import { TrashIcon } from '@/components/Icons'
import { ProductVisual } from '@/components/ProductVisual'
import { formatPrice } from '@/lib/format'

export function CartView() {
  const { items, subtotal, count, ready, setQuantity, removeItem } = useCart()

  return (
    <div className="on-photo container-page pt-10 md:pt-14">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-plum-950 sm:text-5xl">Your cart</h1>

      {!ready ? (
        <div className="glass mt-10 h-40 animate-pulse rounded-[2rem]" />
      ) : items.length === 0 ? (
        <div className="glass mt-10 rounded-[2rem] px-6 py-16 text-center">
          <p className="font-display text-2xl text-plum-900">Your cart is empty</p>
          <p className="mt-2 text-muted">Find something your skin will love.</p>
          <Link href="/shop" className="btn btn-primary mt-6">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="glass-soft flex gap-4 rounded-[1.5rem] p-3 sm:gap-6 sm:p-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-28 sm:w-28"
                >
                  <ProductVisual src={item.image} alt={item.name} kind={item.kind} sizes="112px" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {item.brand && (
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-plum-500">{item.brand}</p>
                  )}
                  <Link href={`/products/${item.slug}`} className="font-medium hover:text-plum-700">
                    {item.name}
                  </Link>
                  <p className="text-sm text-muted">
                    {item.size ? `${item.size} · ` : ''}
                    {formatPrice(item.price)} each
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                    <QuantityStepper
                      compact
                      value={item.quantity}
                      onChange={(n) => setQuantity(item.id, Math.max(1, n))}
                      label={item.name}
                    />
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-plum-900">{formatPrice(item.price * item.quantity)}</span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded-full p-1.5 text-muted hover:bg-blush-100 hover:text-[#b0305a]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="glass h-fit rounded-[2rem] p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-xl font-semibold text-plum-900">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items ({count})</dt>
                <dd className="font-medium">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="text-right text-muted">Confirmed on WhatsApp</dd>
              </div>
              <div className="flex justify-between border-t border-white/80 pt-3 text-base">
                <dt className="font-semibold">Subtotal</dt>
                <dd className="font-semibold text-plum-900">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <Link href="/checkout" className="btn btn-primary mt-6 w-full !py-4">
              Checkout
            </Link>
            <Link
              href="/shop"
              className="mt-3 block text-center text-sm font-medium text-plum-700 underline-offset-4 hover:underline"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
