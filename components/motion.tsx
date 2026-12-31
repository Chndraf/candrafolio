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

      for (const card of root.querySelectorAll<HTMLElement>('.primary-action, .portrait, .skill-panel, .credential-list li, .quote-card')) {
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
        for (const layer of intro.querySelectorAll<HTMLElement>('[data-parallax]')) {
          gsap.to(layer, {
            y: Number(layer.dataset.parallax), ease: 'none',
            scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true },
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

      for (const step of root.querySelectorAll('.track li:not(:last-child)')) {
        gsap.fromTo(step, { '--trace-ratio': 0 }, {
          '--trace-ratio': 1, ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 83%', end: 'bottom 72%', scrub: true },
        })
      }

      const reveals = root.querySelectorAll(
        '.hero > *, .work > *, .career-intro, .track li, .tools > h2, .skill-panel, ' +
        '.credentials > h2, .credential-list li, .testimonials > *, .contact > *, .case-section'
      )
      for (const item of reveals) {
        gsap.from(item, {
          opacity: 0, y: 32, duration: .72, ease: 'power3.out',
          scrollTrigger: {
            trigger: item, start: 'top 97%', end: 'bottom top',
            toggleActions: 'restart reset restart reset',
          },
        })
      }

      const track = root.querySelector('.track')
      const observer = new ResizeObserver(() => ScrollTrigger.refresh())
      if (track) observer.observe(track)
      return () => {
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
