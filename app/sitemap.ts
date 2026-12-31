import type { MetadataRoute } from 'next'
import { getPortfolio } from '@/lib/content'
import { locales } from '@/lib/portfolio'
import { siteUrl } from '@/lib/seo'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getPortfolio()
  return ['', ...projects.map(project => `/projects/${project.slug}`)].flatMap(path => {
    const languages = { id: new URL(`/id${path}`, siteUrl).href, en: new URL(`/en${path}`, siteUrl).href }
    return locales.map(locale => ({ url: languages[locale], alternates: { languages } }))
  })
}
