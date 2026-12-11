import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media, PHOTO_MIME_TYPES } from './collections/Media'
import { Orders } from './collections/Orders'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { StoreSettings } from './globals/StoreSettings'
import { cloudinaryStorage } from './storage/cloudinary'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Local development runs on a SQLite file; production points DATABASE_URL at
// Postgres (Neon). The adapter is picked from the URL scheme.
//
// Postgres is only ever the live database, so its schema is changed through
// migrations (src/migrations) and never by dev-mode "push": pushing would
// bypass the migration history and make the next `payload migrate` stop and
// ask questions, which fails an automated (Netlify) build.
const databaseUrl = process.env.DATABASE_URL || 'file:./tfms.db'
const db = databaseUrl.startsWith('postgres')
  ? postgresAdapter({ pool: { connectionString: databaseUrl }, push: false })
  : sqliteAdapter({ client: { url: databaseUrl } })

// Cloudinary photo storage, switched on by its env vars.
const cloudinary = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.CLOUDINARY_API_KEY || '',
  apiSecret: process.env.CLOUDINARY_API_SECRET || '',
}
const cloudinaryEnabled = Boolean(cloudinary.cloudName && cloudinary.apiKey && cloudinary.apiSecret)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      beforeDashboard: ['/components/admin/WelcomePanel#WelcomePanel'],
    },
    meta: {
      titleSuffix: ' · The Facialmask Store',
    },
  },
  collections: [Products, Categories, Orders, Media, Users],
  globals: [StoreSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db,
  sharp,
  plugins: [
    // Product photos live on Cloudinary in production (the host's filesystem
    // is read-only); locally, without CLOUDINARY_* variables, they are stored
    // in ./media.
    cloudinaryStorage({
      ...cloudinary,
      enabled: cloudinaryEnabled,
      collections: [Media.slug],
      folder: 'thefacialmask-store',
      allowedMimeTypes: PHOTO_MIME_TYPES,
      // Cloudinary's free plan accepts images up to 10 MB.
      maxFileSize: 10 * 1024 * 1024,
      // Store at most 2000px on the long side: plenty for zoomed product
      // photos, and a fraction of a full phone photo's storage.
      incomingTransformation: 'c_limit,w_2000,h_2000',
    }),
  ],
})
