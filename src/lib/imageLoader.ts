import { cloudinaryTransform, isCloudinaryUrl } from './cloudinary'

/**
 * next/image loader (wired up in next.config.mjs). Product photos in
 * production live on Cloudinary, which resizes them and picks WebP/AVIF per
 * browser, so the page asks Cloudinary for each width in the srcset instead
 * of running the host's own image optimiser.
 *
 * Locally, photos are plain files served by Payload; they are returned as-is
 * (the `w` parameter is ignored by Payload and only keeps srcset entries unique).
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (isCloudinaryUrl(src)) {
    return cloudinaryTransform(src, `f_auto,q_auto,c_limit,w_${width}`)
  }
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`
}
