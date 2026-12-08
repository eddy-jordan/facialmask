import type { CollectionConfig } from 'payload'

import { formatSlug } from '../hooks/formatSlug'
import { isCloudinaryUrl } from '../lib/cloudinary'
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
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { width: '60%' } },
        { name: 'brand', type: 'text', admin: { width: '40%' } },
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
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'The first image is the main photo.' },
    },
    {
      name: 'imageLinks',
      label: 'Image links (from Cloudinary)',
      type: 'array',
      labels: { singular: 'Image link', plural: 'Image links' },
      admin: {
        description:
          'Photos already in your Cloudinary account: open the photo in Cloudinary, click "Copy URL" and paste it here. Shown after any uploaded images above (if there are none, the first link is the main photo).',
        initCollapsed: false,
      },
      fields: [
        {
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
        },
        {
          name: 'alt',
          label: 'Description',
          type: 'text',
          admin: { description: 'Optional. What the photo shows; the product name is used if empty.' },
        },
      ],
    },
    {
      name: 'shortDescription',
      type: 'textarea',
      admin: { description: 'One or two sentences shown near the price.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [{ name: 'description', type: 'textarea', admin: { rows: 6 } }],
        },
        {
          label: 'How to use',
          fields: [{ name: 'howToUse', type: 'textarea', admin: { rows: 5 } }],
        },
        {
          label: 'Ingredients',
          fields: [{ name: 'ingredients', type: 'textarea', admin: { rows: 5 } }],
        },
      ],
    },
    {
      name: 'skinTypes',
      type: 'select',
      hasMany: true,
      options: SKIN_TYPES,
      admin: { description: 'Leave empty for supplements.' },
    },
    { name: 'concerns', type: 'select', hasMany: true, options: CONCERNS },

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
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { position: 'sidebar' },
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
