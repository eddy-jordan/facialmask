'use client'

import { useState } from 'react'

import { ProductVisual } from './ProductVisual'

export type GalleryImage = { url: string; alt: string }

export function ProductGallery({
  images,
  name,
  kind,
}: {
  images: GalleryImage[]
  name: string
  kind: 'skincare' | 'supplement'
}) {
  const [index, setIndex] = useState(0)
  const current = images[index]

  return (
    <div className="flex flex-col gap-3">
      <div className="glass rounded-[2rem] p-2">
      <div className="relative aspect-square overflow-hidden rounded-[1.6rem]">
        <ProductVisual
          src={current?.url}
          alt={current?.alt || name}
          kind={kind}
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                i === index ? 'border-plum-500 shadow-[0_6px_16px_-8px_rgba(90,31,128,0.7)]' : 'border-white/80 opacity-75 hover:opacity-100'
              }`}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-current={i === index}
            >
              <ProductVisual src={img.url} alt="" kind={kind} sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
