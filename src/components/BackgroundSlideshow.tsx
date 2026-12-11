import { BACKGROUND_IMAGES } from '@/lib/site'

const CLOUDINARY_BASE = 'https://res.cloudinary.com/devj5p0w/image/upload'

/**
 * Phones get the portrait original as-is (the photos are 736×1308 phone
 * wallpapers). Wider screens get a landscape crop, lightly blurred by
 * Cloudinary: it hides the enlargement and reads as soft bokeh behind the
 * glass panels. Both are resized and converted (WebP/AVIF) by Cloudinary.
 */
const phoneUrl = (id: string) => `${CLOUDINARY_BASE}/f_auto,q_auto,c_limit,w_736/${id}`
const wideUrl = (id: string) =>
  `${CLOUDINARY_BASE}/f_auto,q_auto,c_fill,ar_16:9,g_center,w_1600,e_blur:100/${id}`

/**
 * Full-screen photo backdrop behind every storefront page, crossfading
 * between the images. Pure CSS (see `.bg-slideshow` in globals.css), so it
 * costs no JavaScript; with "reduce motion" switched on it shows the first
 * photo only. A light pink veil on top keeps the dark text readable on every photo.
 */
export function BackgroundSlideshow() {
  return (
    <div className="bg-slideshow" aria-hidden="true">
      {BACKGROUND_IMAGES.map((id, i) => (
        <picture key={id} className="bg-slide" style={{ '--i': i } as React.CSSProperties}>
          <source media="(min-width: 768px)" srcSet={wideUrl(id)} />
          <img src={phoneUrl(id)} alt="" decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} />
        </picture>
      ))}
      <div className="bg-veil" />
    </div>
  )
}
