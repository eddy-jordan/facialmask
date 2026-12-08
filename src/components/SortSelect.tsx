'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

export function SortSelect({ value }: { value: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      Sort
      <select
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString())
          if (e.target.value === 'featured') next.delete('sort')
          else next.set('sort', e.target.value)
          const qs = next.toString()
          router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        }}
        className="rounded-full border border-white/90 bg-white/70 py-2 pl-3.5 pr-8 font-medium text-ink shadow-[0_0_0_1px_rgba(199,160,232,0.4)] outline-none focus:bg-white"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
