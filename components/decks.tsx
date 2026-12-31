'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import { local, type Locale, type Project, type SiteCopy, type Testimonial } from '@/lib/portfolio'
import { Artwork } from './artwork'

export function ProjectDeck({ projects, locale, copy }: { projects: Project[]; locale: Locale; copy: SiteCopy }) {
  const [{ active, previous }, select] = useState({ active: 0, previous: -1 })
  const [turned, setTurned] = useState(false)
  const deckId = useId()
  const project = projects[active] ?? projects[0]
  if (!project) return null

  return <div className="work-grid" data-switched={previous !== -1}>
    <div className="project-index" role="group" aria-label={copy.pickProject}>
      {projects.map((item, index) => <button type="button" key={item._id} aria-pressed={item === project} onClick={() => {
        if (index !== active) select({ active: index, previous: active })
        setTurned(false)
      }}>{item.name}</button>)}
    </div>
    <div className={`project-deck${turned ? ' is-turned' : ''}`} id={deckId} aria-live="polite">
      {projects.map((item, index) => {
        const depth = (index - projects.indexOf(project) + projects.length) % projects.length
        const current = depth === 0
        // Keep the departing card mounted even when it moves outside the three-card stack.
        const leaving = index === previous && !current
        return <div className="deck-card" key={item._id} data-depth={depth >= 3 ? 'off' : depth}
          data-leaving={leaving} aria-hidden={!current} hidden={depth >= 3 && !leaving}>
          <div className="faces">
            <div className="project-front" aria-hidden={!current || turned}>
              {item.image?.src ? <Artwork image={item.image} locale={locale} label={item.name}
                className={item.image.height > item.image.width ? 'tall-shot' : undefined}
                sizes="(max-width: 600px) 90vw, (max-width: 880px) 580px, (max-width: 1200px) 50vw, 640px" /> : <p>{item.name}</p>}
            </div>
            <div className="case-back" aria-hidden={!current || !turned}>
              <strong>{copy.myRole}</strong><p>{local(item.contribution, locale)}</p>
            </div>
          </div>
        </div>
      })}
    </div>
    <div className="project-info" aria-live="polite">
      <div className="project-text" key={project._id}>
        <h3>{project.name}</h3>
        <p className="project-role">{local(project.role, locale)}</p>
        <p className="project-summary">{local(project.summary, locale)}</p>
      </div>
      <div className="project-actions" key={`actions-${project._id}`}>
        <button type="button" className="case-toggle" aria-expanded={turned} aria-controls={deckId} onClick={() => setTurned(value => !value)}>
          {turned ? copy.returnImage : copy.contribution}
        </button>
        <Link className="link-plain" href={`/${locale}/projects/${project.slug}`}>{copy.caseStudy}</Link>
        {project.link && <a className="link-plain" href={project.link} target="_blank" rel="noopener noreferrer">{local(project.linkLabel, locale) || copy.offsite}</a>}
      </div>
    </div>
  </div>
}

export function QuoteDeck({ quotes, locale, copy }: { quotes: Testimonial[]; locale: Locale; copy: SiteCopy }) {
  const [active, setActive] = useState(0)
  const deckId = useId()
  if (!quotes.length) return null
  const displayed = active % quotes.length
  return <div className="quote-gallery">
    <div className="quote-stack" id={deckId} aria-live="polite">
      {quotes.map((quote, index) => {
        const rank = (index - displayed + quotes.length) % quotes.length
        return <figure key={quote._id} className="quote-card" data-rank={rank} aria-hidden={rank !== 0} hidden={rank >= 3}>
          <blockquote>“{local(quote.quote, locale)}”</blockquote>
          <figcaption><strong>{quote.author}</strong><span>{local(quote.role, locale)}</span></figcaption>
        </figure>
      })}
    </div>
    {quotes.length > 1 && <div className="quote-controls">
      <button type="button" aria-controls={deckId} onClick={() => setActive(value => (value + quotes.length - 1) % quotes.length)}>{copy.prev}</button>
      <p className="quote-position">{displayed + 1} / {quotes.length}</p>
      <button type="button" aria-controls={deckId} onClick={() => setActive(value => (value + 1) % quotes.length)}>{copy.next}</button>
    </div>}
  </div>
}
