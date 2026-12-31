import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { isLocale, locales } from '@/lib/portfolio'
import '../../portfolio.css'
import '../../site.css'

export function generateStaticParams() {
  return locales.map(locale => ({ locale }))
}

export default async function LocaleLayout({ children, params }: {
  children: ReactNode; params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  // Browser extensions can attach attributes to these two elements before hydration.
  return <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
    <body suppressHydrationWarning>{children}</body>
  </html>
}
