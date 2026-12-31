import { notFound } from 'next/navigation'
import { Home } from '@/components/home'
import { getPortfolio } from '@/lib/content'
import { isLocale } from '@/lib/portfolio'
import { homeMetadata } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export const revalidate = 60

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return homeMetadata(locale)
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <Home data={await getPortfolio()} locale={locale} />
}
