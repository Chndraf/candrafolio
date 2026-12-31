import type { Metadata } from 'next'
import { getPortfolio } from './content'
import { local, messages, siteName, type Locale } from './portfolio'

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'))

export function pageAlternates(locale: Locale, path = ''): Metadata['alternates'] {
  return { canonical: `/${locale}${path}`, languages: { id: `/id${path}`, en: `/en${path}`, 'x-default': `/id${path}` } }
}

export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const { profile } = await getPortfolio()
  const name = profile?.name || siteName
  const role = local(profile?.role, locale)
  const title = local(profile?.seoTitle, locale) || (role ? `${name} | ${role}` : name)
  const description = local(profile?.seoDescription, locale) || local(profile?.intro, locale) || messages[locale].genericDescription
  const photo = profile?.photo?.src
  return {
    metadataBase: siteUrl, title, description, alternates: pageAlternates(locale),
    openGraph: { title, description, type: 'profile', url: `/${locale}`, locale: locale === 'id' ? 'id_ID' : 'en_US', images: photo ? [photo] : undefined },
    twitter: { card: 'summary_large_image', title, description, images: photo ? [photo] : undefined },
    ...(process.env.VERCEL_ENV === 'preview' ? { robots: { index: false, follow: false } } : {}),
  }
}
