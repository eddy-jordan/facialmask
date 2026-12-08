'use client'

import { useState } from 'react'

import { BagIcon, CheckIcon } from '../Icons'
import { type CartItem, useCart } from './CartProvider'
import { QuantityStepper } from './QuantityStepper'

export function AddToCartButton({
  item,
  disabled = false,
  variant = 'card',
}: {
  item: Omit<CartItem, 'quantity'>
  disabled?: boolean
  variant?: 'card' | 'full'
}) {
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const add = () => {
    addItem(item, variant === 'full' ? qty : 1)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  if (variant === 'card') {
    return (
      <button
        type="button"
        onClick={add}
        disabled={disabled}
        className="btn btn-outline w-full !py-2.5 text-sm"
        aria-label={disabled ? `${item.name} is out of stock` : `Add ${item.name} to cart`}
      >
        {disabled ? (
          'Out of stock'
        ) : added ? (
          <>
            <CheckIcon size={16} /> Added
          </>
        ) : (
          <>
            <BagIcon size={16} /> Add to cart
          </>
        )}
      </button>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!disabled && <QuantityStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} label={item.name} />}
      <button type="button" onClick={add} disabled={disabled} className="btn btn-primary flex-1 !py-4">
        {disabled ? (
          'Out of stock'
        ) : added ? (
          <>
            <CheckIcon size={18} /> Added to cart
          </>
        ) : (
          <>
            <BagIcon size={18} /> Add to cart
          </>
        )}
      </button>
    </div>
  )
}
