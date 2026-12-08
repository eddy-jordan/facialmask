import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Payload already resizes every upload to WebP (640px card + 1600px full)
    // and R2 serves them from Cloudflare's network with free egress. Running
    // them through the host's image optimiser again would only spend
    // bandwidth credits on Netlify's free plan.
    unoptimized: true,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
