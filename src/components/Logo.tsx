import Link from 'next/link'

/** Brand mark: a plum disc with a droplet, standing in until the owner supplies a logo. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="tfms-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9679f" />
          <stop offset="1" stopColor="#a3205f" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="20" fill="url(#tfms-mark)" />
      <path
        d="M20 9.5c3.6 4.6 7 8.6 7 12.6a7 7 0 0 1-14 0c0-4 3.4-8 7-12.6Z"
        fill="#fff"
        opacity="0.95"
      />
      <path d="M17 22.5a3.2 3.2 0 0 0 3 3" stroke="#f4a3c4" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M30 8.5c.3 1.6 1 2.3 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5Z" fill="#f2c6d6" />
    </svg>
  )
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="The Facialmask Store, home">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[1.15rem] font-semibold tracking-tight ${
            inverted ? 'text-white' : 'text-plum-900'
          }`}
        >
          The Facialmask
        </span>
        <span
          className={`mt-0.5 text-[0.62rem] font-bold tracking-[0.32em] ${
            inverted ? 'text-plum-200' : 'text-plum-500'
          }`}
        >
          STORE
        </span>
      </span>
    </Link>
  )
}
