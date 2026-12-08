/**
 * Fills an empty database with the two categories, store settings and a set
 * of PLACEHOLDER products so the site can be previewed before the owner adds
 * the real catalogue. Run with: npm run seed
 *
 * Safe to re-run: it does nothing if products already exist.
 */
import config from '../payload.config'
import { getPayload } from 'payload'

type Seed = {
  name: string
  category: 'skincare' | 'supplements'
  price: number
  compareAtPrice?: number
  size: string
  shortDescription: string
  skinTypes?: ('all' | 'oily' | 'dry' | 'combination' | 'sensitive' | 'normal')[]
  concerns: (
    | 'acne'
    | 'dark-spots'
    | 'hydration'
    | 'brightening'
    | 'anti-aging'
    | 'sun-protection'
    | 'body-care'
    | 'hair-skin-nails'
    | 'wellness'
  )[]
  featured?: boolean
  stockStatus?: 'in_stock' | 'low_stock' | 'out_of_stock'
  howToUse?: string
}

const PLACEHOLDER_NOTE =
  'Sample product for previewing the website. Replace it with the real product name, photos, price and details in the admin panel.'

const PRODUCTS: Seed[] = [
  {
    name: 'Gentle Hydrating Cleanser',
    category: 'skincare',
    price: 185,
    size: '236ml',
    shortDescription: 'A soft, non-foaming cleanser that removes dirt and makeup without stripping moisture.',
    skinTypes: ['dry', 'normal', 'sensitive'],
    concerns: ['hydration'],
    featured: true,
    howToUse: 'Massage onto damp skin morning and night, then rinse with lukewarm water.',
  },
  {
    name: 'Foaming Acne Control Cleanser',
    category: 'skincare',
    price: 160,
    size: '200ml',
    shortDescription: 'Clears excess oil and helps prevent breakouts with a fresh, foaming lather.',
    skinTypes: ['oily', 'combination'],
    concerns: ['acne'],
  },
  {
    name: 'Niacinamide 10% + Zinc Serum',
    category: 'skincare',
    price: 145,
    compareAtPrice: 170,
    size: '30ml',
    shortDescription: 'Targets blemishes, visible pores and uneven tone in a lightweight serum.',
    skinTypes: ['oily', 'combination', 'normal'],
    concerns: ['acne', 'dark-spots'],
    featured: true,
    howToUse: 'Apply a few drops to the face morning and evening before moisturiser.',
  },
  {
    name: 'Vitamin C Brightening Serum',
    category: 'skincare',
    price: 220,
    size: '30ml',
    shortDescription: 'Brightens dull skin and fades the look of dark spots for a radiant glow.',
    skinTypes: ['all'],
    concerns: ['brightening', 'dark-spots'],
    featured: true,
  },
  {
    name: 'Hyaluronic Acid Hydrating Serum',
    category: 'skincare',
    price: 150,
    size: '30ml',
    shortDescription: 'Floods skin with lasting hydration for a plump, smooth feel.',
    skinTypes: ['all'],
    concerns: ['hydration', 'anti-aging'],
  },
  {
    name: 'Daily Moisturising Lotion',
    category: 'skincare',
    price: 210,
    size: '355ml',
    shortDescription: 'Lightweight, fast-absorbing moisture for face and body, every day.',
    skinTypes: ['all'],
    concerns: ['hydration', 'body-care'],
  },
  {
    name: 'Invisible Fluid Sunscreen SPF 50',
    category: 'skincare',
    price: 230,
    size: '50ml',
    shortDescription: 'High protection with no white cast on melanin-rich skin.',
    skinTypes: ['all'],
    concerns: ['sun-protection', 'dark-spots'],
    featured: true,
    stockStatus: 'low_stock',
    howToUse: 'Apply generously as the last step of your morning routine. Reapply every 2 hours in the sun.',
  },
  {
    name: 'Dark Spot Correcting Cream',
    category: 'skincare',
    price: 260,
    size: '50g',
    shortDescription: 'Evens skin tone and visibly reduces hyperpigmentation over time.',
    skinTypes: ['all'],
    concerns: ['dark-spots', 'brightening'],
  },
  {
    name: 'Glow Sheet Mask Set (5 pack)',
    category: 'skincare',
    price: 95,
    size: '5 masks',
    shortDescription: 'Five hydrating sheet masks for an instant, dewy glow.',
    skinTypes: ['all'],
    concerns: ['hydration', 'brightening'],
    featured: true,
    howToUse: 'Apply to clean skin, relax for 15 to 20 minutes, then pat in the remaining essence.',
  },
  {
    name: 'Exfoliating Body Wash',
    category: 'skincare',
    price: 170,
    size: '300ml',
    shortDescription: 'Smooths rough, bumpy skin and helps with body breakouts.',
    skinTypes: ['all'],
    concerns: ['body-care', 'acne'],
    stockStatus: 'out_of_stock',
  },
  {
    name: 'Hair, Skin & Nails Gummies',
    category: 'supplements',
    price: 240,
    size: '60 gummies',
    shortDescription: 'Biotin and vitamins in a tasty daily gummy for stronger hair and nails.',
    concerns: ['hair-skin-nails'],
    featured: true,
    howToUse: 'Chew two gummies daily.',
  },
  {
    name: 'Collagen Peptides Powder',
    category: 'supplements',
    price: 380,
    compareAtPrice: 420,
    size: '300g',
    shortDescription: 'Unflavoured collagen that mixes into drinks to support skin elasticity.',
    concerns: ['hair-skin-nails', 'anti-aging'],
    featured: true,
  },
  {
    name: 'Vitamin C + Zinc Immune Support',
    category: 'supplements',
    price: 130,
    size: '60 tablets',
    shortDescription: 'Daily immune support with vitamin C and zinc.',
    concerns: ['wellness'],
  },
  {
    name: 'Omega-3 Fish Oil',
    category: 'supplements',
    price: 210,
    size: '90 softgels',
    shortDescription: 'Supports heart, brain and skin health.',
    concerns: ['wellness'],
  },
  {
    name: 'Glutathione Glow Capsules',
    category: 'supplements',
    price: 320,
    size: '60 capsules',
    shortDescription: 'Antioxidant support for a brighter, more even-looking complexion.',
    concerns: ['brightening', 'wellness'],
  },
]

async function seed() {
  const payload = await getPayload({ config })

  const existing = await payload.count({ collection: 'products' })
  if (existing.totalDocs > 0) {
    payload.logger.info(`Database already has ${existing.totalDocs} products, skipping seed.`)
    process.exit(0)
  }

  payload.logger.info('Seeding store settings…')
  await payload.updateGlobal({
    slug: 'store-settings',
    data: {
      announcement: '100% authentic products · Nationwide delivery · Pickup at Weija Westhills Mall',
      whatsappNumber: '0592958316',
      tiktokHandle: 'thefacialmask_store',
      location: 'Weija Westhills Mall area, Accra',
      openingHours: 'Mon to Sat, 9am to 7pm',
    },
  })

  payload.logger.info('Seeding categories…')
  const skincare = await payload.create({
    collection: 'categories',
    data: { name: 'Skincare', slug: 'skincare', tagline: 'Cleansers, serums, moisturisers & SPF', order: 1 },
  })
  const supplements = await payload.create({
    collection: 'categories',
    data: {
      name: 'Supplements',
      slug: 'supplements',
      tagline: 'For skin, hair, nails & everyday wellness',
      order: 2,
    },
  })
  const categoryId = { skincare: skincare.id, supplements: supplements.id }

  payload.logger.info(`Seeding ${PRODUCTS.length} placeholder products…`)
  for (const p of PRODUCTS) {
    await payload.create({
      collection: 'products',
      data: {
        name: p.name,
        category: categoryId[p.category],
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        size: p.size,
        shortDescription: p.shortDescription,
        description: PLACEHOLDER_NOTE,
        howToUse: p.howToUse,
        skinTypes: p.skinTypes,
        concerns: p.concerns,
        featured: p.featured ?? false,
        stockStatus: p.stockStatus ?? 'in_stock',
        active: true,
      },
    })
  }

  payload.logger.info('Done. Open /admin to create the first admin user.')
  process.exit(0)
}

// `payload run` exits as soon as this module finishes importing, so the work
// must be awaited at the top level.
try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
