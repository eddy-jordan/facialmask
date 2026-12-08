import type { CollectionConfig } from 'payload'

import { formatSlug } from '../hooks/formatSlug'
import { revalidateSite } from '../hooks/revalidateSite'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order'],
    group: 'Shop',
  },
  defaultSort: 'order',
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [() => revalidateSite()],
    afterDelete: [() => revalidateSite()],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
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
      name: 'tagline',
      type: 'text',
      admin: { description: 'Short line shown on the homepage, e.g. "Cleansers, serums & SPF".' },
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers show first.' },
    },
  ],
}
