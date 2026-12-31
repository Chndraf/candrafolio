'use client'

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

const storageKey = 'candra-cover-seen'

export function Cover({ enabled, title, subtitle, skip, children }: {
  enabled: boolean; title: string; subtitle: string; skip: string; children: ReactNode
}) {
  const cover = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'initial' | 'playing' | 'done'>(enabled ? 'initial' : 'done')

  const finish = useCallback(() => {
    setPhase('done')
    try { sessionStorage.setItem(storageKey, '1') } catch { /* Storage is optional. */ }
  }, [])

  useLayoutEffect(() => {
    if (!enabled) return
    let seen = false
    try { seen = sessionStorage.getItem(storageKey) === '1' } catch { /* Storage is optional. */ }
    if (seen || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done')
      return
    }

    // CSS starts at first paint, even if hydration is late.
    const animation = cover.current?.getAnimations()[0]
    if (!animation || animation.playState === 'finished') {
      finish()
      return
    }
    setPhase('playing')
    animation.addEventListener('finish', finish)
    animation.addEventListener('cancel', finish)
    return () => {
      animation.removeEventListener('finish', finish)
      animation.removeEventListener('cancel', finish)
    }
  }, [enabled, finish])

  return <>
    <noscript><style>{'.opening-cover { display: none !important; }'}</style></noscript>
    {phase !== 'done' && <div className="opening-cover" ref={cover}>
      <p className="cover-title">{title}</p>
      {subtitle && <p className="cover-role">{subtitle}</p>}
      <button type="button" className="skip-cover" onClick={finish}>{skip} →</button>
    </div>}
    <main className="portfolio-content" inert={phase === 'playing'}>{children}</main>
  </>
}
