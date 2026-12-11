/**
 * Fills an empty database with the two categories and the store settings, so
 * the site shows its Skincare and Supplements sections straight away. It adds
 * NO products: every product needs a real photo, which only the owner has.
 * Run with: npm run seed
 *
 * Safe to re-run: it does nothing if categories already exist.
 */
import config from '../payload.config'
import { getPayload } from 'payload'

async function seed() {
  const payload = await getPayload({ config })

  const existing = await payload.count({ collection: 'categories' })
  if (existing.totalDocs > 0) {
    payload.logger.info(`Database already has ${existing.totalDocs} categories, skipping seed.`)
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
  await payload.create({
    collection: 'categories',
    data: { name: 'Skincare', slug: 'skincare', tagline: 'Cleansers, serums, moisturisers & SPF', order: 1 },
  })
  await payload.create({
    collection: 'categories',
    data: {
      name: 'Supplements',
      slug: 'supplements',
      tagline: 'For skin, hair, nails & everyday wellness',
      order: 2,
    },
  })
  payload.logger.info('Done. Open /admin to create the first admin user, then add products.')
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
