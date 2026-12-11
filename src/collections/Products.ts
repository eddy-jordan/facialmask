import type { CollectionConfig } from 'payload'

import { formatSlug } from '../hooks/formatSlug'
import { cloudinaryLinkField } from '../fields/cloudinaryLink'
import { revalidateSite } from '../hooks/revalidateSite'

export const SKIN_TYPES = [
  { label: 'All skin types', value: 'all' },
  { label: 'Oily', value: 'oily' },
  { label: 'Dry', value: 'dry' },
  { label: 'Combination', value: 'combination' },
  { label: 'Sensitive', value: 'sensitive' },
  { label: 'Normal', value: 'normal' },
]

export const CONCERNS = [
  { label: 'Acne & breakouts', value: 'acne' },
  { label: 'Dark spots & hyperpigmentation', value: 'dark-spots' },
  { label: 'Hydration', value: 'hydration' },
  { label: 'Brightening', value: 'brightening' },
  { label: 'Anti-aging', value: 'anti-aging' },
  { label: 'Sun protection', value: 'sun-protection' },
  { label: 'Body care', value: 'body-care' },
  { label: 'Hair, skin & nails', value: 'hair-skin-nails' },
  { label: 'Immunity & wellness', value: 'wellness' },
]

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'stockStatus', 'active'],
    group: 'Shop',
    listSearchableFields: ['name', 'brand'],
  },
  access: {
    // Visitors only ever see products marked "Show on website".
    read: ({ req: { user } }) => (user ? true : { active: { equals: true } }),
  },
  hooks: {
    afterChange: [() => revalidateSite()],
    afterDelete: [() => revalidateSite()],
  },
  fields: [
    // The essentials come first: name, category, price and a photo. Everything
    // else is optional and tucked into "More details" below.
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '60%' } },
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'categories',
          required: true,
          admin: { width: '40%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          label: 'Price (GH₵)',
          type: 'number',
          required: true,
          min: 0,
          admin: { width: '33%', step: 0.5 },
        },
        {
          name: 'compareAtPrice',
          label: 'Old price (GH₵)',
          type: 'number',
          min: 0,
          admin: {
            width: '33%',
            step: 0.5,
            description: 'Optional. If higher than the price, the product shows as on sale.',
          },
        },
        {
          name: 'size',
          type: 'text',
          admin: { width: '33%', description: 'e.g. 236ml, 50g, 60 capsules' },
        },
      ],
    },
    {
      name: 'imageLinks',
      label: 'Photo links (paste from Cloudinary)',
      type: 'array',
      labels: { singular: 'Photo link', plural: 'Photo links' },
      // One empty box is ready to paste into on every new product.
      defaultValue: [{ url: '' }],
      admin: {
        description:
          'Paste a link from Cloudinary: open the photo there, click "Copy URL" and paste it below. Need more than one photo? Press "Add Photo link". The first photo is the main one. Every product needs at least one photo (a link here, or an upload underneath).',
        initCollapsed: false,
      },
      fields: [
        cloudinaryLinkField({ required: false }),
        {
          name: 'alt',
          label: 'Description',
          type: 'text',
          admin: { description: 'Optional. What the photo shows; the product name is used if empty.' },
        },
      ],
    },
    {
      name: 'images',
      label: 'Or upload photos instead',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: {
        description:
          'Optional if you pasted a link above. Upload from your phone or computer; these show before any pasted links.',
      },
      // A product with no photo would show an empty tile, so ask for one.
      validate: (value: unknown, { data }: { data?: unknown }) => {
        const hasUpload = Array.isArray(value) && value.length > 0
        const links = (data as { imageLinks?: { url?: string }[] } | undefined)?.imageLinks
        const hasLink = Array.isArray(links) && links.some((l) => l?.url?.trim())
        return hasUpload || hasLink || 'Add at least one photo: upload one here, or paste a Cloudinary link above.'
      },
    },
    {
      name: 'shortDescription',
      type: 'textarea',
      admin: { description: 'Optional. One or two sentences shown near the price.' },
    },
    {
      type: 'collapsible',
      label: 'More details (optional)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'brand', type: 'text', admin: { description: 'Shown above the product name, e.g. "Mooyam".' } },
        { name: 'description', label: 'Full description', type: 'textarea', admin: { rows: 6 } },
        { name: 'howToUse', label: 'How to use', type: 'textarea', admin: { rows: 4 } },
        { name: 'ingredients', type: 'textarea', admin: { rows: 4 } },
        {
          name: 'skinTypes',
          type: 'select',
          hasMany: true,
          options: SKIN_TYPES,
          admin: { description: 'Leave empty for supplements.' },
        },
        { name: 'concerns', type: 'select', hasMany: true, options: CONCERNS },
      ],
    },

    // Sidebar
    {
      name: 'active',
      label: 'Show on website',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Used in the web address. Leave empty to generate it from the name.',
      },
      hooks: { beforeValidate: [formatSlug('name')] },
    },
    {
      name: 'stockStatus',
      type: 'select',
      required: true,
      defaultValue: 'in_stock',
      options: [
        { label: 'In stock', value: 'in_stock' },
        { label: 'Few left', value: 'low_stock' },
        { label: 'Out of stock', value: 'out_of_stock' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show on the homepage.' },
    },
  ],
}
