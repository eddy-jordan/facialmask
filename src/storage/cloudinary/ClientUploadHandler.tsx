'use client'

import { createClientUploadHandler } from '@payloadcms/plugin-cloud-storage/client'
import { formatAdminURL } from 'payload/shared'

type SignResponse = {
  clientUploadContext: { prefix?: string; signedReceipt: string }
  fields: Record<string, string>
  filename?: string
  uploadUrl: string
}

/**
 * Admin-side upload: the browser asks our server to sign the upload, then
 * sends the photo straight to Cloudinary. The photo never passes through a
 * serverless function, so its ~6 MB request limit can't reject large photos.
 */
export const CloudinaryClientUploadHandler = createClientUploadHandler({
  handler: async ({ apiRoute, collectionSlug, docPrefix, file, serverHandlerPath, serverURL, updateFilename }) => {
    const signResponse = await fetch(formatAdminURL({ apiRoute, path: serverHandlerPath, serverURL }), {
      body: JSON.stringify({
        collectionSlug,
        docPrefix,
        filename: file.name,
        filesize: file.size,
        mimeType: file.type,
      }),
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    })

    if (!signResponse.ok) {
      const body = (await signResponse.json().catch(() => null)) as { errors?: { message: string }[] } | null
      const message = body?.errors?.map((e) => e.message).join(', ')
      throw new Error(message || `Could not prepare the upload (error ${signResponse.status}).`)
    }

    const { clientUploadContext, fields, filename, uploadUrl } = (await signResponse.json()) as SignResponse

    if (filename && filename !== file.name) {
      updateFilename(filename)
    }

    const form = new FormData()
    for (const [key, value] of Object.entries(fields)) {
      form.append(key, value)
    }
    form.append('file', file)

    const upload = await fetch(uploadUrl, { body: form, method: 'POST' })
    if (!upload.ok) {
      const body = (await upload.json().catch(() => null)) as { error?: { message?: string } } | null
      throw new Error(`Photo upload to Cloudinary failed: ${body?.error?.message || `error ${upload.status}`}`)
    }

    return {
      prefix: clientUploadContext.prefix,
      signedReceipt: clientUploadContext.signedReceipt,
    }
  },
})
