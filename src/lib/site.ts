export const SITE_NAME = 'The Facialmask Store'
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)
export const SITE_DESCRIPTION =
  '100% authentic skincare and supplements in Accra, Ghana. Shop cleansers, serums, sunscreens and wellness supplements with nationwide delivery or pickup at Weija Westhills Mall.'

/**
 * Cloudinary public ids of the site-wide background photos, shown in this
 * order. The crossfade timing lives in globals.css (`--bg-interval`) and is
 * written for exactly three photos.
 */
export const BACKGROUND_IMAGES = [
  'thefacialmask-store/site/background-1',
  'thefacialmask-store/site/background-2',
  'thefacialmask-store/site/background-3',
] as const

/**
 * Photos in the three floating cards beside the home page headline, in card
 * order (large left card, top right, bottom). They live in Cloudinary. The
 * owner can replace any of them in the admin under Store settings > Home page
 * pictures; a card left empty there shows the one below.
 */
export const HERO_IMAGES = [
  'https://res.cloudinary.com/devj5p0w/image/upload/thefacialmask-store/site/hero-1',
  'https://res.cloudinary.com/devj5p0w/image/upload/thefacialmask-store/site/hero-2',
  'https://res.cloudinary.com/devj5p0w/image/upload/thefacialmask-store/site/hero-3',
] as const
