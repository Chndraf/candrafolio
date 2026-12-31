'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { startLanguageFlip } from './language-flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function PortfolioMotion() {
  useGSAP(() => {
    const root = document.getElementById('candra-portfolio-revision')
    if (!root) return
    const context = gsap.matchMedia()
    const stopFlip = startLanguageFlip(root)

    context.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const controller = new AbortController()
      const options = { signal: controller.signal }
      const cursor = root.querySelector<HTMLElement>('.cursor-ring')!
      root.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return
        cursor.style.translate = `${event.clientX}px ${event.clientY}px`
        cursor.classList.toggle('active', Boolean((event.target as Element).closest('a, button, summary')))
        cursor.hidden = false
      }, options)
      const hide = () => { cursor.hidden = true }
      root.addEventListener('pointerleave', hide, options)
      window.addEventListener('blur', hide, options)

      for (const card of root.querySelectorAll<HTMLElement>('.primary-action, .portrait-stage, .skill-panel, .quote-card')) {
        card.addEventListener('pointermove', event => {
          if (event.pointerType !== 'mouse') return
          const rect = card.getBoundingClientRect()
          const x = event.clientX - rect.left
          const y = event.clientY - rect.top
          card.style.setProperty('--spot-x', x + 'px')
          card.style.setProperty('--spot-y', y + 'px')
          card.style.setProperty('--dx', String(x / rect.width - .5))
          card.style.setProperty('--dy', String(y / rect.height - .5))
        }, options)
      }
      return () => {
        controller.abort()
        hide()
      }
    })

    context.add('(prefers-reduced-motion: no-preference)', () => {
      const smooth = new Lenis({ autoRaf: true, lerp: .14, allowNestedScroll: true })
      smooth.on('scroll', ScrollTrigger.update)
      const intro = root.querySelector('.intro')
      if (intro) {
        const mobile = matchMedia('(max-width: 540px)')
        for (const layer of intro.querySelectorAll<HTMLElement>('[data-parallax]')) {
          const { parallax, mobileParallax = parallax } = layer.dataset
          gsap.fromTo(layer, { y: 0 }, {
            y: () => Number(mobile.matches ? mobileParallax : parallax),
            ease: 'none',
            scrollTrigger: {
              trigger: intro, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true,
            },
          })
        }
        const disc = intro.querySelector('.orbit-disc')
        if (disc) gsap.to(disc, {
          rotateY: 180, ease: 'none',
          scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom 18%', scrub: true },
        })
      }

      for (const deck of root.querySelectorAll('.project-deck, .quote-stack')) {
        gsap.fromTo(deck, { '--deck-spread': 0 }, {
          '--deck-spread': 1, ease: 'none',
          scrollTrigger: { trigger: deck, start: 'top 96%', end: 'top 56%', scrub: true },
        })
      }

      for (const row of root.querySelectorAll('.awards li')) {
        const rect = row.getBoundingClientRect()
        if (stopFlip && rect.bottom > 0 && rect.top < window.innerHeight) continue
        const emblem = row.querySelector('.laurel')
        const reveal = gsap.timeline({
          scrollTrigger: { trigger: row, start: 'top 94%', toggleActions: 'play none none reverse' },
          defaults: { ease: 'power3.out' },
        })
        reveal.from(row, { '--line-scale': 0, duration: .8 })
          .from(row.querySelectorAll('strong, .award-project, time, .award-arrow, .award-preview'),
            { opacity: 0, y: 16, duration: .52, stagger: .055 }, 0)
        if (emblem) reveal.from(emblem, { scale: .7, rotation: -14, opacity: 0, duration: .6 }, 0)
      }

      const process = root.querySelector('.process ol')
      if (process) gsap.fromTo(process, { '--progress': 0 }, {
        '--progress': 1, ease: 'none',
        scrollTrigger: { trigger: process, start: 'top 88%', end: 'bottom 65%', scrub: true },
      })

      for (const step of root.querySelectorAll('.route-segment')) {
        gsap.fromTo(step, { '--trace-ratio': 0 }, {
          '--trace-ratio': 1, ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 68%', end: 'bottom 68%', scrub: true },
        })
      }

      const reveals = root.querySelectorAll(
        '.hero, .work > *, .awards > h2, .tools > h2, .skill-panel, ' +
        '.credentials > h2, .credential-browser, .testimonials > *, .contact > *, .case-section'
      )
      // Keep visible content readable while the language label flips.
      const targets = stopFlip ? Array.from(reveals).filter(item => {
        const rect = item.getBoundingClientRect()
        return rect.bottom <= 0 || rect.top >= window.innerHeight
      }) : reveals
      for (const item of targets) {
        gsap.from(item, {
          opacity: 0, y: 32, duration: .72, ease: 'power3.out',
          scrollTrigger: {
            trigger: item, start: 'top 97%', end: 'bottom top',
            toggleActions: 'restart reset restart reset',
          },
        })
      }

      // Recalculate the curves when accordion heights settle, including swaps of equal total height.
      let refresh: number
      const observer = new ResizeObserver(() => {
        window.clearTimeout(refresh)
        refresh = window.setTimeout(() => ScrollTrigger.refresh(), 80)
      })
      root.querySelectorAll('.track li, .work-grid').forEach(step => observer.observe(step))
      return () => {
        window.clearTimeout(refresh)
        observer.disconnect()
        smooth.destroy()
      }
    })

    return () => {
      stopFlip?.()
      context.revert()
    }
  })
  return <span className="cursor-ring" hidden aria-hidden="true" />
}
