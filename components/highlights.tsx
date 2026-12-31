import { Artwork } from './artwork'
import { ArrowUpRight } from './arrow-up-right'
import Link from 'next/link'
import { local, type Project, type Locale, type SiteCopy } from '@/lib/portfolio'

function Laurel() {
  return <svg className="laurel" aria-hidden="true" viewBox="0 0 80 72" fill="currentColor">
    {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? 'translate(80 0) scale(-1 1)' : undefined}>
      <path d="M39 64C10 57 6 27 24 10" stroke="currentColor" strokeWidth="1.2" fill="none" />
      {Array.from({length: 6}, (_, i) => <g key={i} transform={`rotate(${i * 21 - 51} 41 35)`}>
        <path d="M14 37Q6 33 7 24Q13 28 14 37M14 37Q14 29 21 26Q21 33 14 37" />
      </g>)}
      <path d="M20 15Q20 7 30 4Q28 12 20 15" />
    </g>)}
    <path d="m40 19 3.7 10.7H55l-9.1 6.6 3.5 10.6-9.4-6.5-9.4 6.5 3.5-10.6-9.1-6.6h11.3Z"/>
  </svg>
}

export function Awards({ projects, locale, copy }: { projects: Project[]; locale: Locale; copy: SiteCopy }) {
  const winners = projects.filter(project => local(project.award, locale))
  if (!winners.length) return null
  return <section id="awards" className="awards" aria-labelledby="awards-title">
    <h2 className="section-title" id="awards-title">{copy.awardsTitle}</h2>
    <ul>{winners.map(project => <li key={project._id}>
      <Link href={`/${locale}/projects/${project.slug}`} className="award-row">
        <Laurel />
        <strong>{local(project.award, locale)}</strong>
        <span className="award-project">{project.name}</span>
        <span className="award-preview" aria-hidden="true">
          {project.image?.src && <Artwork image={project.image} locale={locale} label={project.name}
            sizes="(max-width: 760px) 26vw, 240px" />}
        </span>
        {project.awardYear ? <time>{project.awardYear}</time> : <span />}
        <ArrowUpRight className="award-arrow" />
      </Link>
    </li>)}</ul>
  </section>
}

const steps = {
  id: [
    ['Pahami', 'Mulai dari siapa yang memakai produk dan tugas yang ingin mereka selesaikan.'],
    ['Rancang', 'Susun alur pengguna, lalu coba interaksinya lewat prototipe Figma.'],
    ['Bangun', 'Ubah desain menjadi komponen responsif dan hubungkan dengan API.'],
    ['Uji & perbaiki', 'Cek di berbagai ukuran layar dan perbaiki bagian yang membuat pengguna ragu.'],
  ],
  en: [
    ['Understand', 'Start with the people using the product and the tasks they want to complete.'],
    ['Design', 'Map the user flow and try out interactions in a Figma prototype.'],
    ['Build', 'Turn the design into responsive components and connect them to APIs.'],
    ['Test & refine', 'Test across screen sizes and refine the steps where people hesitate.'],
  ],
}

export function Process({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  return <section className="process" id="process" aria-labelledby="process-title">
    <h2 className="section-title" id="process-title">{copy.processTitle}</h2>
    <ol>{steps[locale].map(([title, description], i) => <li key={title}>
      <span aria-hidden="true">0{i+1}</span><h3>{title}</h3><p>{description}</p>
    </li>)}</ol>
  </section>
}

const symbols: Record<string, string> = {
  'skills-frontend': 'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18',
  'skills-design': 'm3 3 15 4 3 9-5 5-9-3zM3 3l8 8m4 7 3-3M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  'skills-backend': 'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
  'skills-tools': 'M6 8v8m0-8a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5m0 13a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5m12-13a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5v1c0 6-12 2-12 7',
}

export function SkillIcon({ group }: { group: string }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[group] ?? symbols['skills-frontend']} /></svg>
}
