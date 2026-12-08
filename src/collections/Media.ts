import type { CollectionConfig } from 'payload'

import { cloudinaryTransform } from '../lib/cloudinary'

/** Photo formats every browser can show (Cloudinary converts on delivery). */
export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

/**
 * Product photos. In production they are stored on Cloudinary (see
 * src/storage/cloudinary), which resizes them and serves WebP/AVIF on the fly,
 * so Payload keeps just the original and generates no sizes of its own.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Describe the photo, e.g. "CeraVe Hydrating Cleanser 236ml bottle".' },
    },
  ],
  upload: {
    mimeTypes: PHOTO_MIME_TYPES,
    adminThumbnail: ({ doc }) =>
      typeof doc.url === 'string' ? cloudinaryTransform(doc.url, 'c_fill,w_240,h_240,f_auto,q_auto') : null,
  },
}
