import Image from 'next/image'

/**
 * A real photo. If a photo is missing (every product needs one, the admin
 * enforces it) a plain soft tile is shown instead of any generated artwork.
 */
export function ProductVisual({
  src,
  alt,
  sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw',
  priority = false,
}: {
  src?: string | null
  alt: string
  sizes?: string
  priority?: boolean
}) {
  if (src) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
  }

  return <div role="img" aria-label={alt} className="absolute inset-0 bg-gradient-to-br from-plum-50 to-plum-100" />
}
