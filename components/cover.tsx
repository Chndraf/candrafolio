'use client'

import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'

const storageKey = 'candra-cover-seen'

export function Cover({ enabled, title, subtitle, children }: {
  enabled: boolean; title: string; subtitle: string; children: ReactNode
}) {
  const [phase, setPhase] = useState<'waiting' | 'fading' | 'done'>(enabled ? 'waiting' : 'done')
  const [enhanced, setEnhanced] = useState(false)

  useLayoutEffect(() => {
    if (!enabled) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = false
    try { seen = sessionStorage.getItem(storageKey) === '1' } catch { /* Storage is optional. */ }
    if (reduced || seen || location.hash) { setPhase('done'); return }

    setEnhanced(true)
    const blurInMs = 1200
    const holdMs = 5500
    const timer = window.setTimeout(() => setPhase('fading'), blurInMs + holdMs)
    return () => window.clearTimeout(timer)
  }, [enabled])

  useEffect(() => {
    if (phase !== 'fading') return
    const timer = window.setTimeout(() => {
      setPhase('done')
      try { sessionStorage.setItem(storageKey, '1') } catch { /* Storage is optional. */ }
    }, 1300)
    return () => window.clearTimeout(timer)
  }, [phase])

  return <>
    <noscript><style>{'.opening-cover { display: none !important; }'}</style></noscript>
    {phase !== 'done' && <div className={`opening-cover${phase === 'fading' ? ' is-leaving' : ''}`}>
      <p className="cover-title">{title}</p>
      {subtitle && <p className="cover-role">{subtitle}</p>}
    </div>}
    <main className="portfolio-content" inert={enhanced && phase !== 'done'}>{children}</main>
  </>
}
