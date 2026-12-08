/**
 * Cloudinary storage for Payload uploads.
 *
 * Payload ships no official Cloudinary adapter, so this one is built on
 * Payload's own cloud-storage plugin (the same base its S3 / Azure / GCS
 * adapters use) and talks to Cloudinary's REST upload API directly:
 *
 * - Admin uploads go straight from the browser to Cloudinary with a
 *   short-lived signature issued by `/api/cloudinary-sign-upload`, followed by
 *   Payload's signed upload receipt, exactly like the official S3 adapter.
 * - Uploads made on the server (API / scripts) and deletes use signed REST calls.
 * - The site serves photos straight from Cloudinary's CDN; the storefront asks
 *   for resized versions through the next/image loader (src/lib/imageLoader.ts).
 *
 * Storage keys are Payload's usual `<prefix>/<objectKey>/<filename>`. The
 * Cloudinary public id is that key under FOLDER, minus the file extension.
 */
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import type { Adapter, CollectionOptions } from '@payloadcms/plugin-cloud-storage/types'
import {
  buildStoragePathData,
  getStorageFilePath,
  initClientUploads,
  resolveSignedURLKey,
} from '@payloadcms/plugin-cloud-storage/utilities'
import { createHash } from 'crypto'
import { readFile } from 'fs/promises'
import type { CollectionConfig, Config, PayloadHandler } from 'payload'
import { APIError, Forbidden } from 'payload'
import { assertClientUploadAccess, assertClientUploadAllowed, assertClientUploadFileSize } from 'payload/internal'

export type CloudinaryStorageOptions = {
  /** Upload collections whose files are stored on Cloudinary. */
  collections: string[]
  cloudName: string
  apiKey: string
  apiSecret: string
  /** Off locally: without credentials, files are kept in ./media instead. */
  enabled: boolean
  /** Cloudinary folder all files are stored under. */
  folder: string
  /** Mime types the admin may upload (checked before anything is sent). */
  allowedMimeTypes: string[]
  /** Largest file accepted, in bytes (Cloudinary's free plan stops at 10 MB per image). */
  maxFileSize: number
  /**
   * Applied by Cloudinary before storing, e.g. `c_limit,w_2000,h_2000` so a
   * 4000px phone photo is stored at a sensible size and uses less storage.
   */
  incomingTransformation?: string
}

const CLIENT_HANDLER = '/storage/cloudinary/ClientUploadHandler#CloudinaryClientUploadHandler'
const SIGN_ENDPOINT = '/cloudinary-sign-upload'

/** Cloudinary API signature: sorted `key=value` pairs joined with `&`, then the secret, SHA-1. */
function sign(params: Record<string, string>, apiSecret: string): string {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(payload + apiSecret).digest('hex')
}

function signedFields(options: CloudinaryStorageOptions, params: Record<string, string>) {
  const withTimestamp = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) }
  return {
    ...withTimestamp,
    api_key: options.apiKey,
    signature: sign(withTimestamp, options.apiSecret),
  }
}

function toPublicId(options: CloudinaryStorageOptions, storageKey: string): string {
  return `${options.folder}/${storageKey}`.replace(/\/+/g, '/').replace(/\.[^./]+$/, '')
}

function deliveryUrl(options: CloudinaryStorageOptions, publicId: string): string {
  const path = publicId.split('/').map(encodeURIComponent).join('/')
  return `https://res.cloudinary.com/${options.cloudName}/image/upload/${path}`
}

function apiUrl(options: CloudinaryStorageOptions, action: 'destroy' | 'upload'): string {
  return `https://api.cloudinary.com/v1_1/${options.cloudName}/image/${action}`
}

async function callApi(
  options: CloudinaryStorageOptions,
  action: 'destroy' | 'upload',
  params: Record<string, string>,
  file?: Blob,
): Promise<Record<string, unknown>> {
  const form = new FormData()
  for (const [key, value] of Object.entries(signedFields(options, params))) {
    form.append(key, value)
  }
  if (file) form.append('file', file)

  const response = await fetch(apiUrl(options, action), { body: form, method: 'POST' })
  const body = (await response.json().catch(() => ({}))) as { error?: { message?: string } }
  if (!response.ok) {
    throw new Error(`Cloudinary ${action} failed (${response.status}): ${body.error?.message ?? 'unknown error'}`)
  }
  return body as Record<string, unknown>
}

function uploadParams(options: CloudinaryStorageOptions, publicId: string): Record<string, string> {
  return {
    public_id: publicId,
    ...(options.incomingTransformation ? { transformation: options.incomingTransformation } : {}),
  }
}

const formatMB = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`

/** Issues the signature the admin's browser needs to upload one file straight to Cloudinary. */
function signUploadHandler(options: CloudinaryStorageOptions): PayloadHandler {
  return async (req) => {
    if (!req.json) {
      throw new APIError('Content-Type expected to be application/json', 400)
    }
    const { collectionSlug, docPrefix, filename, filesize, mimeType } = (await req.json()) as {
      collectionSlug: string
      docPrefix?: string
      filename: string
      filesize: number
      mimeType: string
    }

    // Same checks as Payload's official adapters: the user must be allowed to
    // create in this collection, and the file must be an allowed type and size.
    await assertClientUploadAccess({ collectionSlug, req })
    if (!req.user) throw new Forbidden(req.t)
    if (!options.collections.includes(collectionSlug)) {
      throw new APIError(`Collection ${collectionSlug} does not store files on Cloudinary.`, 400)
    }
    assertClientUploadAllowed({
      collection: (req.payload.collections as Record<string, { config: CollectionConfig } | undefined>)[collectionSlug]
        ?.config,
      filename,
      mimeType,
    })
    if (!options.allowedMimeTypes.includes(mimeType)) {
      throw new APIError(
        'Please upload a JPG, PNG, WebP or AVIF photo. (iPhone HEIC photos: set Settings → Camera → Formats → Most Compatible, or share the photo as JPG.)',
        400,
      )
    }
    assertClientUploadFileSize(filesize)
    if (filesize > options.maxFileSize) {
      throw new APIError(
        `Photos can be at most ${formatMB(options.maxFileSize)}; this one is ${formatMB(filesize)}. Please use a smaller photo.`,
        400,
      )
    }

    const { clientUploadContext, fileKey, sanitizedFilename } = await resolveSignedURLKey({
      collectionSlug,
      docPrefix,
      filename,
      req,
    })

    return Response.json({
      clientUploadContext,
      fields: signedFields(options, uploadParams(options, toPublicId(options, fileKey))),
      filename: sanitizedFilename,
      uploadUrl: apiUrl(options, 'upload'),
    })
  }
}

function createAdapter(options: CloudinaryStorageOptions): Adapter {
  return ({ collection }) => ({
    name: 'cloudinary',
    clientUploads: true,
    requiresClientUploadReceipt: true,

    generateURL: ({ filename, prefix }) => {
      const { storageFilePath } = buildStoragePathData({ docPrefix: prefix ?? '', filename })
      return deliveryUrl(options, toPublicId(options, storageFilePath))
    },

    handleUpload: async ({ data, file, storageFilePath }) => {
      const bytes = file.tempFilePath ? await readFile(file.tempFilePath) : file.buffer
      await callApi(
        options,
        'upload',
        uploadParams(options, toPublicId(options, storageFilePath)),
        new Blob([new Uint8Array(bytes)], { type: file.mimeType }),
      )
      return data
    },

    handleDelete: async ({ storageFilePath }) => {
      await callApi(options, 'destroy', {
        invalidate: 'true',
        public_id: toPublicId(options, storageFilePath),
      })
    },

    // Payload reads a browser-uploaded file back once (to record its
    // dimensions); photos are otherwise served straight from Cloudinary.
    staticHandler: async (req, { doc, params: { clientUploadContext, filename } }) => {
      const storageKey = await getStorageFilePath({ clientUploadContext, collection, doc, filename, req })
      const headers = new Headers()
      const range = req.headers.get('range')
      if (range) headers.set('range', range)

      const response = await fetch(deliveryUrl(options, toPublicId(options, storageKey)), { headers })
      if (!response.ok) {
        return new Response(null, { status: response.status === 404 ? 404 : 502 })
      }

      const outHeaders = new Headers()
      for (const name of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag']) {
        const value = response.headers.get(name)
        if (value) outHeaders.set(name, value)
      }
      return new Response(response.body, { headers: outHeaders, status: response.status })
    },
  })
}

export const cloudinaryStorage =
  (options: CloudinaryStorageOptions) =>
  (incomingConfig: Config): Config => {
    initClientUploads({
      clientHandler: CLIENT_HANDLER,
      collections: Object.fromEntries(options.collections.map((slug) => [slug, true])),
      config: incomingConfig,
      enabled: options.enabled,
      serverHandler: signUploadHandler(options),
      serverHandlerPath: SIGN_ENDPOINT,
    })

    const adapter = options.enabled ? createAdapter(options) : null
    const collections: Record<string, CollectionOptions> = Object.fromEntries(
      options.collections.map((slug) => [slug, { adapter, disablePayloadAccessControl: true }]),
    )

    if (!options.enabled) {
      // Still add the storage fields (prefix, _objectKey) so the database
      // schema is the same locally and in production.
      return cloudStoragePlugin({ alwaysInsertFields: true, collections, enabled: false })(incomingConfig)
    }

    const config: Config = {
      ...incomingConfig,
      collections: (incomingConfig.collections ?? []).map((collection) =>
        options.collections.includes(collection.slug)
          ? {
              ...collection,
              upload: {
                ...(typeof collection.upload === 'object' ? collection.upload : {}),
                disableLocalStorage: true,
              },
            }
          : collection,
      ),
    }

    return cloudStoragePlugin({ alwaysInsertFields: true, collections })(config)
  }
