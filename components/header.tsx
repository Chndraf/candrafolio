'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ScrollRuler } from './scroll-ruler'
import { prepareLanguageFlip } from './language-flip'
import type { Locale, SiteCopy } from '@/lib/portfolio'

export function Header({ locale, name, copy, anchors, subpath = '' }: {
  locale: Locale; name: string; copy: SiteCopy; anchors: Array<[string, string]>; subpath?: string
}) {
  const fromHome = subpath === ''
  const header = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)
  useEffect(() => {
    const update = () => {
      setShowTop(window.scrollY > 420)
      const progress = Math.min(1, Math.max(0, window.scrollY / 240))
      header.current?.style.setProperty('--shade', String(progress))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])
  return <>
    <div id="top" tabIndex={-1} />
    <header className="toolbar" ref={header} role="banner" onKeyDown={event => {
      if (open && event.key === 'Escape') {
        header.current?.querySelector<HTMLButtonElement>('.nav-toggle')?.focus()
        setOpen(false)
      }
    }} onClick={event => {
      if ((event.target as Element).closest('a')) setOpen(false)
    }}>
    <a className="brand" href={fromHome ? '#top' : `/${locale}`}>{name}</a>
    <button className="nav-toggle" aria-controls="nav" aria-expanded={open}
      onClick={() => setOpen(!open)}>Menu</button>
    <nav id="nav" aria-label={copy.nav} data-open={open}>
      {anchors.map(([id, label]) => <a key={id} href={`${fromHome ? '' : `/${locale}`}#${id}`}>{label}</a>)}
    </nav>
    <div className="language" role="group" aria-label={copy.lang}>
      {(['en', 'id'] as const).map(lang => <Link key={lang} href={`/${lang}${subpath}`} hrefLang={lang} lang={lang}
        prefetch scroll={false} onNavigate={() => {
          if (lang !== locale) prepareLanguageFlip(lang)
        }}
        aria-current={lang === locale ? 'page' : undefined} aria-label={lang === 'id' ? 'Bahasa Indonesia' : 'English'}>
        {lang.toUpperCase()}
      </Link>)}
    </div>
  </header>
  <ScrollRuler locale={locale} />
  <a className="back-top" href="#top" hidden={!showTop} aria-label={locale === 'id' ? 'Kembali ke atas' : 'Back to top'}>↑</a>
  </>
}
