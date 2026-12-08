import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { StoreSettings } from './globals/StoreSettings'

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

// Cloudflare R2 (S3-compatible) photo storage, switched on by its env vars.
const r2PublicUrl = (process.env.S3_PUBLIC_URL || '').replace(/\/$/, '')
const r2Enabled = Boolean(process.env.S3_BUCKET && process.env.S3_ENDPOINT && r2PublicUrl)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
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
    // Product photos live in Cloudflare R2 in production (the host's
    // filesystem is read-only); locally, without S3_* variables, they are
    // stored in ./media.
    s3Storage({
      enabled: r2Enabled,
      // Keep the media table identical whether or not R2 is switched on, so
      // local dev, migrations and production all share one schema.
      alwaysInsertFields: true,
      // Upload straight from the admin's browser to R2. Photos never pass
      // through a serverless function, so its ~6 MB request limit can't
      // reject large phone photos. Needs a CORS rule on the bucket (README).
      clientUploads: true,
      collections: {
        media: {
          // Serve images straight from R2's public URL rather than through
          // Payload: faster, and it uses none of the host's bandwidth quota.
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            `${r2PublicUrl}/${prefix ? `${prefix}/` : ''}${filename}`,
        },
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: 'auto',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
