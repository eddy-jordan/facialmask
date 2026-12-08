import Image from 'next/image'

/**
 * Product photo, or a branded illustration when the owner has not uploaded
 * one yet: a bottle for skincare, a capsule jar for supplements.
 */
export function ProductVisual({
  src,
  alt,
  kind,
  sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw',
  priority = false,
  label,
}: {
  src?: string | null
  alt: string
  kind: 'skincare' | 'supplement'
  sizes?: string
  priority?: boolean
  label?: string
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#ffffff_0%,#f0e6fa_45%,#e9d8f6_75%,#f6dbe6_100%)]"
    >
      <svg viewBox="0 0 120 160" className="h-[62%] w-auto drop-shadow-[0_14px_18px_rgba(66,23,95,0.18)]">
        {kind === 'skincare' ? (
          <g>
            <rect x="48" y="10" width="24" height="14" rx="3" fill="#5a1f80" />
            <rect x="52" y="24" width="16" height="10" fill="#7129a0" />
            <rect x="30" y="34" width="60" height="112" rx="16" fill="#fff" />
            <rect x="30" y="34" width="60" height="112" rx="16" fill="url(#g1)" opacity="0.5" />
            <rect x="40" y="70" width="40" height="40" rx="6" fill="#f0e6fa" />
            <path d="M60 78c4 5 8 9 8 13a8 8 0 0 1-16 0c0-4 4-8 8-13Z" fill="#a96ad6" />
          </g>
        ) : (
          <g>
            <rect x="36" y="18" width="48" height="20" rx="5" fill="#5a1f80" />
            <rect x="28" y="38" width="64" height="108" rx="14" fill="#fff" />
            <rect x="28" y="38" width="64" height="108" rx="14" fill="url(#g1)" opacity="0.5" />
            <rect x="38" y="72" width="44" height="40" rx="6" fill="#f0e6fa" />
            <g transform="rotate(-35 60 92)">
              <rect x="46" y="86" width="28" height="12" rx="6" fill="#a96ad6" />
              <rect x="60" y="86" width="14" height="12" rx="6" fill="#f2c6d6" />
            </g>
          </g>
        )}
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#e0cbf4" />
            <stop offset="0.5" stopColor="#fff" />
            <stop offset="1" stopColor="#e0cbf4" />
          </linearGradient>
        </defs>
      </svg>
      {label && (
        <span className="absolute bottom-3 left-3 right-3 truncate text-center text-[0.7rem] font-semibold tracking-wide text-plum-700/70">
          {label}
        </span>
      )}
    </div>
  )
}
