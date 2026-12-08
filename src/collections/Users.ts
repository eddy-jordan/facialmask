import type { CollectionConfig } from 'payload'

/** Store staff who can sign in to /admin. Customers do not need accounts. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin user', plural: 'Admin users' },
  admin: {
    useAsTitle: 'email',
    group: 'Settings',
  },
  auth: true,
  fields: [{ name: 'name', type: 'text' }],
}
