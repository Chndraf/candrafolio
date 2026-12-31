'use client'

import { ArrowUpRight } from './arrow-up-right'
import { useId, useState } from 'react'
import { local, monthLabel, type Credential, type Locale, type SiteCopy } from '@/lib/portfolio'
import { Artwork } from './artwork'

function Rosette() {
  return <svg className="rosette" viewBox="0 0 80 80" fill="none" stroke="currentColor" aria-hidden="true">
    {Array.from({ length: 18 }, (_, i) =>
      <ellipse key={i} cx="40" cy="40" rx="37" ry="16" transform={`rotate(${i * 10} 40 40)`} />)}
  </svg>
}

export function CredentialFolder({ credentials, locale, copy }: {
  credentials: Credential[]; locale: Locale; copy: SiteCopy
}) {
  const [active, setActive] = useState(0)
  const previewId = useId()
  const count = credentials.length
  if (!count) return null
  const index = active % count
  const current = credentials[index]
  const title = local(current.title, locale)

  return <div className="credential-browser">
    <div className="credential-folder">
      <div className="folder-papers" aria-live="polite" aria-atomic="true" id={previewId}>
        {count > 2 && <div className="sheet sheet-back" />}
        {count > 1 && <div className="sheet sheet-middle" />}
        <div className="sheet sheet-front" key={current._id}>
          {current.image?.src
            ? <a className="certificate-link" href={current.image.src} target="_blank" rel="noopener noreferrer"
                aria-label={`${copy.evidence} · ${title}`}>
                <Artwork image={current.image} label={title} locale={locale} sizes="(max-width: 760px) 85vw, 400px" />
              </a>
            : <div className="sheet-label">
                <Rosette />
                <strong>{title}</strong>
                <time dateTime={current.date}>{monthLabel(current.date, locale)}</time>
              </div>}
        </div>
      </div>
      <div className="folder-pocket">
        <span className="folder-count">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
        {count > 1 && <div className="folder-controls">
          <button type="button" aria-label={copy.prev} aria-controls={previewId}
            onClick={() => setActive((index + count - 1) % count)}>←</button>
          <button type="button" aria-label={copy.next} aria-controls={previewId}
            onClick={() => setActive((index + 1) % count)}>→</button>
        </div>}
      </div>
    </div>
    <ul className="credential-list">
      {credentials.map((item, i) => <li key={item._id}>
        <button type="button" onClick={() => setActive(i)} aria-pressed={index === i} aria-controls={previewId}>
          <span>{local(item.title, locale)}</span>
          <time dateTime={item.date}>{monthLabel(item.date, locale)}</time>
        </button>
        {item.evidence && <a className="link-plain" href={item.evidence} target="_blank" rel="noopener noreferrer"
          title={copy.evidence} aria-label={`${copy.evidence} · ${local(item.title, locale)}`}><ArrowUpRight /></a>}
      </li>)}
    </ul>
  </div>
}
