# The Facialmask Store

Online store for **The Facialmask Store**: authentic skincare and supplements,
Weija Westhills Mall area, Accra. Nationwide delivery and in-store pickup.

- WhatsApp: 0592958316
- TikTok: [@thefacialmask_store](https://www.tiktok.com/@thefacialmask_store)

## Stack

| Layer      | Choice                                                         |
| ---------- | -------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router), TypeScript                            |
| CMS/admin  | Payload CMS 3, running inside the same Next.js app at `/admin` |
| Styling    | Tailwind CSS v4, brand palette in `src/app/(frontend)/globals.css` |
| Database   | SQLite file locally, Postgres on Neon in production            |
| Images     | Local `./media` folder in dev, Cloudflare R2 in production     |
| Hosting    | Netlify (free plan; commercial use allowed)                    |

## How ordering works

There is no online payment. Customers:

1. add products to a cart (stored in their browser, no account needed),
2. fill in name, phone and **delivery** (region / city / address) or **pickup**,
3. press **Order on WhatsApp**.

The server re-checks every price and stock status from the database, saves the
order in the admin under **Orders** with status *New*, and opens WhatsApp with
the full order written out (order number, items, subtotal, delivery details),
addressed to the store number from **Store settings**. The owner confirms the
delivery fee and payment (Mobile Money / cash on pickup) in the chat, then
updates the order status in the admin.

## Local development

Requires Node.js **22.23.5+** or **24.22.3+** (Payload's requirement; older 22.x
installs with warnings and currently works, but upgrade before going live).

```sh
npm install
cp .env.example .env      # then set PAYLOAD_SECRET (see the comment in the file)
npm run seed              # categories, store settings and 15 placeholder products
npm run dev               # http://localhost:3000, admin at /admin
```

On first visit to `/admin` you are asked to create the first admin user.

Other scripts:

```sh
npm run build             # production build (also type-checks)
npm run generate:types    # regenerate src/payload-types.ts after changing collections
npm run generate:importmap
```

## Managing the store (for the owner)

Everything is edited at `/admin`:

- **Products**: name, brand, price, old price (shows a sale badge), size, photos
  (first photo is the main one), descriptions, skin types, concerns, stock
  status (*In stock / Few left / Out of stock*), *Featured* (homepage) and
  *Show on website*.
- **Categories**: Skincare and Supplements to start; add more and they appear in
  the menu automatically.
- **Orders**: every checkout, with status, customer details and items.
- **Store settings**: announcement bar, WhatsApp number orders go to, TikTok /
  Instagram handles, location, opening hours, delivery / pickup / payment text.

The 15 seeded products are **placeholders** (their details say so). Delete or
replace them with the real catalogue before launch.

## Deploying to Netlify

Production runs on three free services:

| Service | Role | Free allowance (check current pricing) |
| ------- | ---- | -------------------------------------- |
| Netlify | Hosting, serverless functions, CDN | 300 credits / month |
| Neon | Postgres database | Free plan |
| Cloudflare R2 | Product photos | 10 GB storage, free downloads |

### Netlify's credit budget (important)

On the free plan everything draws from 300 credits a month, and **when they
run out the site is paused until the next month**. Current rates: a
production deploy costs 15 credits, bandwidth 20 per GB, serverless compute
10 per GB-hour, and 10,000 requests 2. To stay well inside it, the site:

- caches pages on the CDN (re-rendered every 10 minutes, or immediately when
  the owner saves something), so most visits never run a function;
- serves photos from R2, not Netlify, so they use no Netlify bandwidth;
- skips Netlify's image optimiser (Payload already resizes to WebP).

**Batch your changes**: every push to `main` is a production deploy (15
credits). Preview deploys of other branches are free. Watch usage under
Netlify → Billing.

### 1. Database (Neon), done

Neon project `facialmask`. Connection strings live in the gitignored
`.env.neon.local` (`NEON_POOLED_URL` for the site, `NEON_DIRECT_URL` for
migrations), with `sslmode=verify-full`. Migrations in `src/migrations` are
applied automatically by each Netlify build. To change the schema (any
collection or global edit), create a new migration against the direct
connection and commit it:

```sh
export DATABASE_URL="$(sed -n 's/^NEON_DIRECT_URL=//p' .env.neon.local)"
npx payload migrate:create <name>
npx payload migrate
```

Postgres never uses dev-mode schema push (`push: false` in
`payload.config.ts`), so migrations are the only way the live schema changes.

### 2. Photo storage (Cloudflare R2)

1. In the Cloudflare dashboard → R2, create a bucket, e.g. `facialmask-media`.
2. Bucket → Settings → **Public access**: enable the `r2.dev` URL (fine for
   testing; Cloudflare rate-limits it). For launch, connect a **custom
   domain** such as `media.<store-domain>` (the domain must use Cloudflare
   DNS) and use that instead.
3. Bucket → Settings → **CORS policy**, so the admin can upload directly:
   ```json
   [
     {
       "AllowedOrigins": ["https://<your-site>.netlify.app", "https://<store-domain>"],
       "AllowedMethods": ["PUT", "GET"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
4. R2 → **Manage API tokens** → create a token with *Object Read & Write* on
   that bucket. Note the Access Key ID, Secret Access Key and the S3 endpoint
   (`https://<ACCOUNT_ID>.r2.cloudflarestorage.com`).

### 3. Netlify site

1. Add new project → Import from GitHub → `eddy-jordan/facialmask`. Build
   settings come from `netlify.toml` (Node 24; migrations, import map, build).
2. Environment variables (Site configuration → Environment variables):

   | Variable | Value |
   | -------- | ----- |
   | `PAYLOAD_SECRET` | New long random string (not the local one) |
   | `DATABASE_URL` | Neon **pooled** string (`NEON_POOLED_URL`) |
   | `MIGRATION_DATABASE_URL` | Neon **direct** string (`NEON_DIRECT_URL`) |
   | `NEXT_PUBLIC_SITE_URL` | `https://<your-site>.netlify.app`, later the real domain |
   | `S3_BUCKET` | R2 bucket name |
   | `S3_ENDPOINT` | `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` |
   | `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | From the R2 API token |
   | `S3_PUBLIC_URL` | The bucket's public URL (r2.dev or custom domain), no trailing slash |

3. Deploy. Then open `/admin` on the live site, create the owner's account
   and add the real products and photos there.

Changing `S3_PUBLIC_URL` later (r2.dev → custom domain) only needs a
redeploy for new uploads; photos uploaded before the switch keep their old
address in the database.

## Project layout

```
src/
  app/(frontend)/       storefront pages (home, shop, product, cart, checkout, contact)
  app/(payload)/        Payload admin + API routes (generated, don't edit)
  collections/          Products, Categories, Orders, Media, Users
  globals/              Store settings
  components/           Header, Footer, ProductCard, cart drawer, etc.
  lib/                  queries, price/phone formatting, product helpers
  seed/                 placeholder data (npm run seed)
  payload.config.ts     CMS config: DB adapter is picked from DATABASE_URL
```
