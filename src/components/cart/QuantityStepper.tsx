'use client'

import { MinusIcon, PlusIcon } from '../Icons'
import { MAX_QTY } from './CartProvider'

export function QuantityStepper({
  value,
  onChange,
  label,
  compact = false,
}: {
  value: number
  onChange: (next: number) => void
  label: string
  compact?: boolean
}) {
  const btn = `flex items-center justify-center text-plum-700 transition hover:bg-white disabled:opacity-40 ${
    compact ? 'h-8 w-8' : 'h-11 w-11'
  }`
  return (
    <div
      className="inline-flex items-center overflow-hidden rounded-full border border-white/90 bg-white/70 shadow-[inset_0_1px_0_white,0_0_0_1px_rgba(244,163,196,0.45)]"
      role="group"
      aria-label={`Quantity for ${label}`}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        <MinusIcon size={compact ? 14 : 16} />
      </button>
      <span className={`min-w-8 text-center font-semibold tabular-nums ${compact ? 'text-sm' : ''}`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label="Increase quantity"
      >
        <PlusIcon size={compact ? 14 : 16} />
      </button>
    </div>
  )
}
