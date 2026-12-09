import type { TextField } from 'payload'

import { isCloudinaryUrl } from '../lib/cloudinary'

/**
 * A text field for a Cloudinary image link, with a live preview in the admin
 * and a friendly error if the owner pastes anything else. Shared by the
 * product "Image links" and the home page pictures. A function, so each use
 * gets its own object (Payload edits field configs while loading them).
 */
export const cloudinaryLinkField = (): TextField => ({
  name: 'url',
  label: 'Cloudinary link',
  type: 'text',
  required: true,
  admin: {
    placeholder: 'https://res.cloudinary.com/…/image/upload/…',
    components: { Field: '/components/admin/CloudinaryLinkField#CloudinaryLinkField' },
  },
  hooks: {
    beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim() : value)],
  },
  validate: (value: string | null | undefined) => {
    const url = typeof value === 'string' ? value.trim() : ''
    if (!url) return 'Paste the photo link from Cloudinary.'
    if (!isCloudinaryUrl(url)) {
      return 'This must be a Cloudinary image link: it starts with https://res.cloudinary.com/ and contains /image/upload/. In Cloudinary, open the photo and click "Copy URL".'
    }
    return true
  },
})
