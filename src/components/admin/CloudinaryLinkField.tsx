'use client'

import { TextField, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import { useEffect, useState } from 'react'

import { cloudinaryTransform, isCloudinaryUrl } from '@/lib/cloudinary'

/**
 * Admin input for a pasted Cloudinary photo link, with a live thumbnail so
 * the owner can see straight away that the link works.
 */
export const CloudinaryLinkField: TextFieldClientComponent = (props) => {
  const { value } = useField<string>({ path: props.path })
  const url = typeof value === 'string' ? value.trim() : ''
  const isLink = isCloudinaryUrl(url)
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [url])

  return (
    <div>
      <TextField {...props} />
      {isLink && (
        <div style={{ alignItems: 'center', display: 'flex', gap: '0.75rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
          {failed ? (
            <span style={{ color: 'var(--theme-error-500)', fontSize: '0.85rem' }}>
              This link doesn&apos;t load a photo. In Cloudinary, open the photo and use &quot;Copy URL&quot; again.
            </span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cloudinaryTransform(url, 'c_fill,w_160,h_160,f_auto,q_auto')}
              alt="Preview of the linked photo"
              width={80}
              height={80}
              onError={() => setFailed(true)}
              style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 8, objectFit: 'cover' }}
            />
          )}
        </div>
      )}
    </div>
  )
}
