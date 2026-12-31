import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import type { Locale } from '@/lib/portfolio'

gsap.registerPlugin(SplitText)

const key = 'portfolio-language-change'
type Change = { locale: Locale; section?: string; offset?: number; y: number; time: number }

export function prepareLanguageFlip(locale: Locale) {
  const section = Array.from(document.querySelectorAll('section[id], footer[id]')).find(element => {
    const rect = element.getBoundingClientRect()
    return rect.top <= 100 && rect.bottom > 100
  })
  const change: Change = {
    locale, section: section?.id, offset: section?.getBoundingClientRect().top,
    y: window.scrollY, time: Date.now(),
  }
  try {
    sessionStorage.setItem(key, JSON.stringify(change))
    sessionStorage.setItem('candra-cover-seen', '1')
  } catch { /* Navigation still works without session storage. */ }
}

export function startLanguageFlip(root: HTMLElement) {
  let change: Change
  try {
    change = JSON.parse(sessionStorage.getItem(key) || 'null')
  } catch { return }
  if (!change || Date.now() - change.time > 30000 || change.locale !== document.documentElement.lang) return
  const section = change.section && document.getElementById(change.section)
  const frame = requestAnimationFrame(() => {
    sessionStorage.removeItem(key)
    const top = section ? window.scrollY + section.getBoundingClientRect().top - (change.offset ?? 0) : change.y
    window.scrollTo({ top, behavior: 'instant' })
  })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => cancelAnimationFrame(frame)

  const running = new Map<Element, () => void>()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const element = entry.target
      if (element.closest('[hidden], [aria-hidden="true"]')) continue
      observer.unobserve(element)
      const split = SplitText.create(element, {
        type: 'words,chars', tag: 'span', charsClass: 'flip-letter', wordsClass: 'flip-word',
        ignore: '[aria-hidden="true"]',
      })
      const finish = () => {
        split.revert()
        running.delete(element)
      }
      const tween = gsap.from(split.chars, {
        rotationX: -95, transformPerspective: 320, opacity: 0,
        duration: .38, stagger: { amount: .32 }, ease: 'power2.out', onComplete: finish,
      })
      running.set(element, () => {
        tween.kill()
        finish()
      })
    }
  })
  const targets = root.querySelectorAll(
    'a:not(:has(img)), button, .identity > span:first-child, .identity em, h1:not(.identity), ' +
    'h2, h3, p, dt, dd, time, .route-meta, strong, blockquote, figcaption:not(:has(strong)), ' +
    'figcaption > span, .credential-image, .case-stack li'
  )
  targets.forEach(element => observer.observe(element))

  // Restore React-owned text before controls change the active project or quote.
  const restore = () => running.forEach(stop => stop())
  root.addEventListener('click', restore, true)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    root.removeEventListener('click', restore, true)
    restore()
  }
}
