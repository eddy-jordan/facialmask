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
| Images     | Local `./media` folder in dev, Cloudinary in production        |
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
npm run seed              # the two categories and the store settings (no products)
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

Everything is edited at `/admin`. The dashboard opens with big buttons for the
common jobs.

**Adding a product** (**+ Add a product** on the dashboard):

1. Type the **name**, pick the **category** and enter the **price**.
2. Add **at least one photo**: upload it from your phone or computer, or paste a
   Cloudinary link (open the photo in Cloudinary, "Copy URL", paste). The
   first photo is the main one. The form will not save without a photo, so the
   shop never shows an empty picture.
3. Press **Save**. That is all; brand, descriptions, skin types and concerns are
   optional and live under **More details**.

To add a similar product quickly, open an existing one and press **Duplicate**.
Use the sidebar to mark a product *Featured* (homepage), *Out of stock*, or hide
it with *Show on website*. Add an **old price** higher than the price to show a
sale badge.

- **Categories**: Skincare and Supplements to start; add more and they appear in
  the menu automatically. A category can have a photo (upload or Cloudinary
  link) for its card on the home page; without one the card shows text only.
- **Orders**: every checkout, with status, customer details and items.
- **Store settings**: announcement bar, WhatsApp number orders go to, TikTok /
  Instagram handles, location, opening hours, delivery / pickup / payment text,
  and the three **Home page pictures** beside the main headline.

The site never shows drawn or generated pictures: only real photos.

## Deploying to Netlify

Production runs on three free services:

| Service | Role | Free allowance (check current pricing) |
| ------- | ---- | -------------------------------------- |
| Netlify | Hosting, serverless functions, CDN | 300 credits / month |
| Neon | Postgres database | Free plan |
| Cloudinary | Product photos, resized on the fly | 25 credits per rolling 30 days, no card |

### Netlify's credit budget (important)

On the free plan everything draws from 300 credits a month, and **when they
run out the site is paused until the next month**. Current rates: a
production deploy costs 15 credits, bandwidth 20 per GB, serverless compute
10 per GB-hour, and 10,000 requests 2. To stay well inside it, the site:

- caches pages on the CDN (re-rendered every 10 minutes, or immediately when
  the owner saves something), so most visits never run a function;
- serves photos from Cloudinary, not Netlify, so they use no Netlify bandwidth;
- skips Netlify's image optimiser: Cloudinary resizes photos and picks
  WebP/AVIF per browser instead.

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

### 2. Photo storage (Cloudinary)

1. Sign up at cloudinary.com (free plan, no card). Note the **cloud name**
   on the dashboard.
2. Settings → **API Keys**: copy the **API key** and **API secret**.

That's all: no bucket, CORS rule or custom domain is needed. The adapter in
`src/storage/cloudinary` (Payload has no official Cloudinary adapter) uploads
from the admin's browser straight to Cloudinary using a short-lived signature
from the site, stores photos under the `thefacialmask-store/` folder at most
2000px on the long side, and deletes them from Cloudinary when they are
deleted in the admin. The storefront requests each photo at the width it is
shown (`src/lib/imageLoader.ts`).

Free-plan budget: 1 credit = 1 GB stored, 1 GB delivered or 1,000
transformations (each new photo width counts once, then it is cached). Usage
is on the Cloudinary dashboard; going over gets an email asking to upgrade.
Photos must be JPG, PNG, WebP or AVIF, up to 10 MB.

### 3. Netlify site

1. Add new project → Import from GitHub → `eddy-jordan/facialmask`. Build
   settings come from `netlify.toml` (Node 24; migrations, then build).
2. Environment variables (Site configuration → Environment variables):

   | Variable | Value |
   | -------- | ----- |
   | `PAYLOAD_SECRET` | New long random string (not the local one) |
   | `DATABASE_URL` | Neon **pooled** string (`NEON_POOLED_URL`) |
   | `MIGRATION_DATABASE_URL` | Neon **direct** string (`NEON_DIRECT_URL`) |
   | `NEXT_PUBLIC_SITE_URL` | `https://<your-site>.netlify.app`, later the real domain |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary → Settings → API Keys |

3. Deploy. Then open `/admin` on the live site, create the owner's account
   and add the real products and photos there.

## Project layout

```
src/
  app/(frontend)/       storefront pages (home, shop, product, cart, checkout, contact)
  app/(payload)/        Payload admin + API routes (generated, don't edit)
  collections/          Products, Categories, Orders, Media, Users
  globals/              Store settings
  components/           Header, Footer, ProductCard, cart drawer, etc.
  lib/                  queries, price/phone formatting, product helpers
  seed/                 starter categories and settings (npm run seed)
  storage/cloudinary/   Cloudinary storage adapter for product photos
  payload.config.ts     CMS config: DB adapter is picked from DATABASE_URL
```
