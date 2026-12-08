import type { CSSProperties, ElementType, ReactNode } from 'react'

type Variant = 'up' | 'left' | 'right' | 'zoom'

/**
 * Fades its content in when it scrolls into view (see components/ScrollMotion.tsx).
 * Use it as a wrapper around anything with its own hover transitions, so the
 * reveal transition never overrides them.
 */
export function Reveal({
  as: Tag = 'div',
  variant = 'up',
  delay = 0,
  className,
  children,
}: {
  as?: ElementType
  variant?: Variant
  delay?: number
  className?: string
  children: ReactNode
}) {
  return (
    <Tag
      data-reveal={variant === 'up' ? '' : variant}
      className={className}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  )
}

/** Inline style for a staggered delay on elements that carry data-reveal directly. */
export const revealDelay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties
