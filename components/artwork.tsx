'use client'

import Image, { type ImageLoaderProps } from 'next/image'
import { local, type Locale, type Media } from '@/lib/portfolio'

function sanityLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src)
  url.searchParams.set('w', String(width))
  url.searchParams.set('fit', 'max')
  url.searchParams.set('auto', 'format')
  url.searchParams.set('q', String(quality ?? 82))
  return url.toString()
}

export function Artwork({ image, locale, label, priority = false, className, sizes }: {
  image: Media
  locale: Locale
  label: string
  priority?: boolean
  className?: string
  sizes: string
}) {
  return <Image
    src={image.src}
    loader={image.src.startsWith('https://cdn.sanity.io/images/') ? sanityLoader : undefined}
    width={image.width || 1200}
    height={image.height || 800}
    alt={local(image.alt, locale) || label}
    sizes={sizes}
    preload={priority}
    className={className}
  />
}
