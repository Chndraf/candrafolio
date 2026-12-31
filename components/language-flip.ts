import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import type { Locale } from '@/lib/portfolio'

gsap.registerPlugin(SplitText)

const key = 'portfolio-language-change'
type Change = {
  locale: Locale
  section?: string
  entry?: string
  expanded?: string
  offset?: number
  y: number
  time: number
}

function visibleText(root: HTMLElement) {
  // Animate whole text blocks, never the individual letters of long paragraphs.
  const blocks = root.querySelectorAll(
    '.toolbar nav, .intro-copy, .cv-action, .availability, .award-row strong, .process h3, .process p, .project-text, .project-actions, .career-intro p, ' +
    '.career-group h3, .route-date, .route-meta, .track details[open] p, .skill-panel dl, .credential-list button, ' +
    '.sheet-label, .testimonial-intro > p, .write-quote, .quote-card[data-rank="0"] blockquote, .contact p, .case-heading p, .case-section p'
  )
  return Array.from(blocks).filter(block => {
    const rect = block.getBoundingClientRect()
    return rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0
  })
}

export function prepareLanguageFlip(locale: Locale) {
  const root = document.getElementById('candra-portfolio-revision')
  if (!root) return
  const atTop = (element: Element) => {
    const rect = element.getBoundingClientRect()
    return rect.top <= 100 && rect.bottom > 100
  }
  const section = Array.from(root.querySelectorAll('section[id], footer[id]')).find(atTop)
  const entry = Array.from(root.querySelectorAll<HTMLElement>('[data-experience]')).find(atTop)
  const expanded = root.querySelector<HTMLElement>('.track details[open]')?.parentElement
  const change: Change = {
    locale, section: section?.id, entry: entry?.dataset.experience, expanded: expanded?.dataset.experience,
    offset: (entry ?? section)?.getBoundingClientRect().top, y: window.scrollY, time: Date.now(),
  }
  try {
    sessionStorage.setItem(key, JSON.stringify(change))
    sessionStorage.setItem('candra-cover-seen', '1')
  } catch { return }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (const block of visibleText(root)) {
    // Keep the original text readable if navigation is slow or interrupted.
    block.animate([
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: .45, transform: 'translateY(-4px)', offset: .12 },
      { opacity: .45, transform: 'translateY(-4px)', offset: .85 },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 1300 })
  }
}

export function startLanguageFlip(root: HTMLElement) {
  let change: Change
  try {
    change = JSON.parse(sessionStorage.getItem(key) || 'null')
  } catch { return }
  if (!change || Date.now() - change.time > 30000 || change.locale !== document.documentElement.lang) return

  const timeline = root.querySelector<HTMLElement>('.career-timeline')
  if (timeline) timeline.dataset.restoring = ''
  const entries = Array.from(root.querySelectorAll<HTMLElement>('[data-experience]'))
  for (const entry of entries) {
    const details = entry.querySelector('details')
    if (details) details.open = entry.dataset.experience === change.expanded
  }
  const anchor = entries.find(entry => entry.dataset.experience === change.entry)
    ?? (change.section && document.getElementById(change.section))
  const animations: Animation[] = []
  let split: SplitText | undefined
  let tween: gsap.core.Tween | undefined
  const frame = requestAnimationFrame(() => {
    sessionStorage.removeItem(key)
    const top = anchor ? window.scrollY + anchor.getBoundingClientRect().top - (change.offset ?? 0) : change.y
    window.scrollTo({ top, behavior: 'instant' })
    if (timeline) delete timeline.dataset.restoring
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const labels = root.querySelectorAll('.hero .primary-action > span:first-child, h2, .case-page > .link-plain')
    const target = Array.from(labels).find(label => {
      const rect = label.getBoundingClientRect()
      return rect.top >= 64 && rect.bottom <= window.innerHeight && (label.textContent?.length ?? 0) <= 32
    }) ?? root.querySelector('.language [aria-current="page"]')

    visibleText(root).forEach((block, index) => {
      animations.push(block.animate([
        { opacity: .12, transform: 'translateY(9px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], {
        duration: 440, delay: Math.min(index * 22, 110),
        easing: 'cubic-bezier(.22, .72, .22, 1)', fill: 'backwards',
      }))
    })
    if (!target) return
    split = SplitText.create(target, {
      type: 'words,chars', tag: 'span', charsClass: 'flip-letter', wordsClass: 'flip-word',
    })
    tween = gsap.from(split.chars, {
      rotationX: -62, transformPerspective: 380, opacity: .18,
      duration: .38, stagger: { amount: .16 }, ease: 'power2.out',
      onComplete: () => { split?.revert(); split = undefined },
    })
  })

  return () => {
    cancelAnimationFrame(frame)
    if (timeline) delete timeline.dataset.restoring
    animations.forEach(animation => animation.cancel())
    tween?.kill()
    split?.revert()
  }
}
