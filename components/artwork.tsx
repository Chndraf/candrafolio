import Image from 'next/image'
import { local, type Locale, type Media } from '@/lib/portfolio'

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
    width={image.width || 1200}
    height={image.height || 800}
    alt={local(image.alt, locale) || label}
    sizes={sizes}
    preload={priority}
    className={className}
  />
}
