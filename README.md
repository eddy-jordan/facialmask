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
| Database   | SQLite file locally, Postgres (Neon / Supabase) in production  |
| Images     | Local `./media` folder in dev, Vercel Blob in production       |
| Hosting    | Vercel                                                         |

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

## Deploying to Vercel

1. **Database** (done): Neon project `facialmask`, region AWS Europe
   (Frankfurt). Connection strings live in the gitignored `.env.neon.local`
   (`NEON_POOLED_URL` for the site, `NEON_DIRECT_URL` for migrations), with
   `sslmode=verify-full`.
2. **Migrations**: the initial migration is in `src/migrations` and has been
   applied to Neon. After changing any collection or global, create and apply
   a new one against the direct connection:
   ```sh
   export DATABASE_URL="$(sed -n 's/^NEON_DIRECT_URL=//p' .env.neon.local)"
   npx payload migrate:create <name>
   npx payload migrate
   ```
   then commit the new files. Postgres never uses dev-mode schema push
   (`push: false` in `payload.config.ts`), so migrations are the only way the
   live schema changes.
3. **Vercel project**: import the repo, then set environment variables:
   - `PAYLOAD_SECRET`: a long random string (not the local one)
   - `DATABASE_URL`: the Neon **pooled** connection string (`NEON_POOLED_URL`)
   - `NEXT_PUBLIC_SITE_URL`: the live URL, e.g. `https://thefacialmaskstore.com`
   - `BLOB_READ_WRITE_TOKEN`: create a Blob store under Vercel → Storage and
     connect it to the project (this sets the token automatically)
4. Set the **Build Command** to `npx payload migrate && npm run build`, and the
   Node.js version to 24.x in Project Settings.
5. After the first deploy, open `/admin` on the live site to create the owner's
   account, then add products.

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
