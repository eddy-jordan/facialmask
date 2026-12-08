import { formatPrice } from '@/lib/format'

export function Price({
  price,
  compareAt,
  className = '',
  size = 'md',
}: {
  price: number
  compareAt?: number | null
  className?: string
  size?: 'md' | 'lg'
}) {
  const onSale = typeof compareAt === 'number' && compareAt > price
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`font-semibold text-plum-900 ${size === 'lg' ? 'text-2xl' : 'text-base'}`}>
        {formatPrice(price)}
      </span>
      {onSale && (
        <>
          <s className={`text-muted ${size === 'lg' ? 'text-base' : 'text-sm'}`}>
            <span className="sr-only">Was </span>
            {formatPrice(compareAt)}
          </s>
          <span className="rounded-full bg-blush-100 px-2 py-0.5 text-xs font-semibold text-[#b0305a]">
            -{Math.round(((compareAt - price) / compareAt) * 100)}%
          </span>
        </>
      )}
    </span>
  )
}
