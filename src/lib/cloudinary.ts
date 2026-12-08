/**
 * Cloudinary delivery-URL helpers. Safe to use in server and client code.
 *
 * A stored photo's URL looks like
 *   https://res.cloudinary.com/<cloud>/image/upload/<public id>
 * and Cloudinary resizes / re-encodes on the fly when a transformation is
 * inserted after `/image/upload/`, e.g. `.../image/upload/f_auto,q_auto,w_640/<public id>`.
 * Each distinct transformation of a photo is generated once, then cached.
 */

const CLOUDINARY_HOST = 'https://res.cloudinary.com/'
const UPLOAD_SEGMENT = '/image/upload/'

export function isCloudinaryUrl(url: string): boolean {
  return url.startsWith(CLOUDINARY_HOST) && url.includes(UPLOAD_SEGMENT)
}

/** Returns the URL with a Cloudinary transformation applied; other URLs are returned unchanged. */
export function cloudinaryTransform(url: string, transformation: string): string {
  if (!isCloudinaryUrl(url)) return url
  return url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}${transformation}/`)
}
