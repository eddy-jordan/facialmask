import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Photos are resized by Cloudinary (see src/lib/imageLoader.ts), not by
    // the host's image optimiser, which would spend Netlify credits.
    loader: 'custom',
    loaderFile: './src/lib/imageLoader.ts',
    // A short list of widths keeps the number of Cloudinary versions per
    // photo (each counts toward the free plan's transformations) small.
    deviceSizes: [640, 828, 1080, 1600],
    imageSizes: [96, 160, 256, 384],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
