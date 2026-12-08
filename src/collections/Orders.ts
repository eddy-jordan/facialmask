import type { CollectionConfig } from 'payload'

export const GHANA_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Central',
  'Eastern',
  'Western',
  'Western North',
  'Volta',
  'Oti',
  'Northern',
  'Savannah',
  'North East',
  'Upper East',
  'Upper West',
  'Bono',
  'Bono East',
  'Ahafo',
] as const

export const ORDER_STATUSES = [
  { label: 'New (awaiting WhatsApp chat)', value: 'new' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Paid', value: 'paid' },
  { label: 'Dispatched', value: 'dispatched' },
  { label: 'Ready for pickup', value: 'ready_for_pickup' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

/**
 * Orders are created by the checkout form (server-side, via the local API),
 * then finished in a WhatsApp chat with the customer. Visitors can never read
 * or write orders directly; only signed-in admins can.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'customerName', 'fulfilment', 'subtotal', 'status', 'createdAt'],
    group: 'Shop',
  },
  defaultSort: '-createdAt',
  access: {
    create: ({ req: { user } }) => Boolean(user),
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'orderNumber',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          options: ORDER_STATUSES,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'customerName', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'customerPhone', type: 'text', required: true, admin: { width: '50%' } },
      ],
    },
    {
      name: 'fulfilment',
      type: 'radio',
      required: true,
      defaultValue: 'delivery',
      options: [
        { label: 'Delivery', value: 'delivery' },
        { label: 'Pickup at the store', value: 'pickup' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'delivery',
      type: 'group',
      admin: { condition: (data) => data?.fulfilment === 'delivery' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'region',
              type: 'select',
              options: GHANA_REGIONS.map((r) => ({ label: r, value: r })),
              admin: { width: '50%' },
            },
            { name: 'city', label: 'City / town', type: 'text', admin: { width: '50%' } },
          ],
        },
        { name: 'address', label: 'Address / landmark', type: 'textarea', admin: { rows: 2 } },
      ],
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'product',
              type: 'relationship',
              relationTo: 'products',
              admin: { width: '40%' },
            },
            { name: 'name', type: 'text', required: true, admin: { width: '30%' } },
            {
              name: 'unitPrice',
              label: 'Unit price (GH₵)',
              type: 'number',
              required: true,
              admin: { width: '15%' },
            },
            { name: 'quantity', type: 'number', required: true, min: 1, admin: { width: '15%' } },
          ],
        },
      ],
    },
    {
      name: 'subtotal',
      label: 'Subtotal (GH₵)',
      type: 'number',
      required: true,
      admin: { description: 'Items only. Delivery fee is agreed on WhatsApp.' },
    },
    {
      name: 'deliveryFee',
      label: 'Delivery fee (GH₵)',
      type: 'number',
      admin: { description: 'Fill in once agreed with the customer.' },
    },
    { name: 'customerNote', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: { description: 'Private notes, never shown to the customer.' },
    },
  ],
}
