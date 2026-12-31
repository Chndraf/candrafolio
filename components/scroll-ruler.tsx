'use client'

import { useEffect, useRef, useState } from 'react'
import type { Locale } from '@/lib/portfolio'

const ticks = Array.from({ length: 9 }, (_, index) => index)
const scrollLimit = () => document.documentElement.scrollHeight - document.documentElement.clientHeight

export function ScrollRuler({ locale }: { locale: Locale }) {
  const slider = useRef<HTMLInputElement>(null)
  const [active, setActive] = useState(-1)
  const [scrolling, setScrolling] = useState(false)

  useEffect(() => {
    const input = slider.current!
    let hideTimer: number | undefined
    let restingY = window.scrollY

    function sync() {
      const limit = scrollLimit()
      const progress = limit > 0 ? Math.max(0, Math.min(1, window.scrollY / limit)) : 0
      input.valueAsNumber = progress * 100
      setActive(limit > 0 ? Math.round(progress * (ticks.length - 1)) : -1)
    }

    function onScroll() {
      sync()
      // Mobile browsers can nudge the page a few pixels on initial anchor navigation.
      if (hideTimer === undefined) {
        if (Math.abs(window.scrollY - restingY) < 5) return
        setScrolling(true)
      }
      window.clearTimeout(hideTimer)
      hideTimer = window.setTimeout(() => {
        restingY = window.scrollY
        hideTimer = undefined
        setScrolling(false)
      }, 400)
    }

    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(document.body)
    window.addEventListener('resize', sync)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(hideTimer)
      observer.disconnect()
      window.removeEventListener('resize', sync)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return <div className="scroll-ruler" hidden={active < 0} data-scrolling={scrolling}>
    {ticks.map(index => <span key={index} aria-hidden="true" data-distance={Math.abs(index - active)} />)}
    <input ref={slider} type="range" min={0} max={100} step="any" defaultValue={0}
      aria-label={locale === 'id' ? 'Posisi gulir halaman' : 'Page scroll position'}
      aria-orientation="vertical"
      onChange={event => window.scrollTo({
        top: event.currentTarget.valueAsNumber / 100 * scrollLimit(), behavior: 'instant',
      })} />
  </div>
}
