import type { GlobalConfig } from 'payload'

import { cloudinaryLinkField } from '../fields/cloudinaryLink'
import { revalidateSite } from '../hooks/revalidateSite'

export const StoreSettings: GlobalConfig = {
  slug: 'store-settings',
  label: 'Store settings',
  admin: { group: 'Settings' },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [() => revalidateSite()],
  },
  fields: [
    {
      name: 'announcement',
      type: 'text',
      defaultValue: '100% authentic products · Nationwide delivery · Pickup at Weija Westhills Mall',
      admin: { description: 'Thin banner at the top of every page. Leave empty to hide it.' },
    },
    {
      name: 'heroImages',
      label: 'Home page pictures',
      type: 'array',
      labels: { singular: 'Picture', plural: 'Pictures' },
      maxRows: 3,
      admin: {
        description:
          'The three floating cards beside the main headline on the home page. Open a photo in Cloudinary, click "Copy URL" and paste it here. Picture 1 is the large card on the left, 2 the top right, 3 the bottom. Any card left empty keeps its default photo. Tall or square photos work best.',
        initCollapsed: false,
      },
      fields: [
        cloudinaryLinkField(),
        {
          name: 'alt',
          label: 'Description',
          type: 'text',
          admin: { description: 'Optional. What the photo shows.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'whatsappNumber',
          type: 'text',
          required: true,
          defaultValue: '0592958316',
          admin: {
            width: '50%',
            description: 'Orders are sent to this number. Local format is fine, e.g. 0592958316.',
          },
        },
        {
          name: 'tiktokHandle',
          type: 'text',
          defaultValue: 'thefacialmask_store',
          admin: { width: '50%', description: 'Without the @.' },
        },
      ],
    },
    {
      name: 'instagramHandle',
      type: 'text',
      admin: { description: 'Optional. Without the @.' },
    },
    {
      name: 'location',
      type: 'text',
      defaultValue: 'Weija Westhills Mall area, Accra',
    },
    {
      name: 'openingHours',
      type: 'text',
      defaultValue: 'Mon to Sat, 9am to 7pm',
    },
    {
      name: 'deliveryInfo',
      type: 'textarea',
      defaultValue:
        'We deliver nationwide. Accra orders usually arrive within 24 hours; other regions are sent by trusted courier or bus service in 1 to 3 days. The delivery fee depends on your location and is confirmed on WhatsApp before you pay.',
    },
    {
      name: 'pickupInfo',
      type: 'textarea',
      defaultValue:
        'Prefer to collect? Choose pickup at checkout and we will message you on WhatsApp when your order is ready at the Weija Westhills Mall area.',
    },
    {
      name: 'paymentInfo',
      type: 'textarea',
      defaultValue:
        'Payment is arranged on WhatsApp once your order is confirmed: Mobile Money (MTN, Telecel, AirtelTigo) or cash on pickup.',
    },
  ],
}
