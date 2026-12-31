import Image from 'next/image'
import { Cover } from './cover'
import { Artwork } from './artwork'
import { ProjectDeck, QuoteDeck } from './decks'
import { Header } from './header'
import { PortfolioMotion } from './motion'
import { local, monthLabel, siteCopy, siteName, type Locale, type Portfolio, type SiteCopy } from '@/lib/portfolio'
import { siteUrl } from '@/lib/seo'

export function portfolioAnchors(data: Portfolio, copy: SiteCopy): Array<[string, string]> {
  const anchors: Array<[string, string]> = []
  if (data.projects.length) anchors.push(['projects', copy.projects])
  if (data.experiences.length) anchors.push(['experience', copy.experience])
  if (data.skillGroups.length) anchors.push(['skills', copy.skills])
  if (data.credentials.length) anchors.push(['credentials', copy.credentials])
  if (data.testimonials.length) anchors.push(['testimonials', copy.testimonials])
  if (data.profile?.email || data.profile?.github) anchors.push(['contact', copy.contact])
  return anchors
}

export function Contact({ profile, copy }: { profile: Portfolio['profile']; copy: SiteCopy }) {
  if (!profile?.email && !profile?.github) return null
  return <footer className="contact" id="contact" role="contentinfo">
    <div><h2 className="section-title">{copy.collaborate}</h2><p>{copy.contactIntro}</p></div>
    <div className="contact-links">
      {profile.email && <a className="primary-action" href={`mailto:${profile.email}`}>{copy.email}</a>}
      {profile.github && <a className="link-plain" href={profile.github} target="_blank" rel="noopener noreferrer">{copy.repo}</a>}
    </div>
  </footer>
}

export function Home({ data, locale }: { data: Portfolio; locale: Locale }) {
  const { profile, projects, experiences, skillGroups, credentials, testimonials } = data
  const copy = siteCopy(data, locale)
  const name = profile?.name || siteName
  const [first, ...rest] = name.trim().split(/\s+/)
  const role = local(profile?.role, locale)
  const intro = local(profile?.intro, locale)
  const person = {
    '@context': 'https://schema.org', '@type': 'ProfilePage',
    mainEntity: { '@type': 'Person', name, jobTitle: role, description: intro, url: new URL(`/${locale}`, siteUrl).href,
      image: profile?.photo?.src ? new URL(profile.photo.src, siteUrl).href : undefined,
      sameAs: profile?.github ? [profile.github] : undefined,
    },
  }

  return <div id="candra-portfolio-revision">
    <Cover enabled={profile?.showCover ?? Boolean(profile)} title={local(profile?.coverTitle, locale) || name}
      subtitle={local(profile?.coverSubtitle, locale) || role}>
      <Header locale={locale} name={name} copy={copy} anchors={portfolioAnchors(data, copy)} />
      <div className="intro">
        <div className="intro-art" aria-hidden="true">
          <span className="orbit-grid" data-parallax="56" />
          <span className="orbit-frames" data-parallax="-112" />
          <span className="orbit-disc" data-parallax="96" />
        </div>
        <section className={`hero${profile?.photo?.src ? '' : ' hero-without-photo'}`} aria-labelledby="portfolio-name">
          <div>
            {role && <p className="role">{role}</p>}
            <h1 className="identity" id="portfolio-name"><span>{first}</span>{rest.length > 0 && <> <span><em>{rest.join(' ')}</em></span></>}</h1>
            {intro && <p className="intro-copy">{intro}</p>}
            {projects.length > 0 && <a className="primary-action" href="#projects">{copy.viewWork}<span aria-hidden="true">↓</span></a>}
          </div>
          {profile?.photo?.src && <figure className="portrait">
            <Artwork image={profile.photo} locale={locale} label={name} sizes="(max-width: 540px) 90vw, (max-width: 1100px) 40vw, 560px" priority />
            {profile.location && <figcaption>{profile.location}</figcaption>}
          </figure>}
        </section>
      </div>

      {projects.length > 0 && <section className="work" id="projects" aria-labelledby="work-title">
        <h2 className="work-title" id="work-title">{copy.work}</h2>
        <ProjectDeck projects={projects} locale={locale} copy={copy} />
      </section>}

      {experiences.length > 0 && <section className="workshop" id="experience" aria-labelledby="experience-title">
        <div className="career">
          <div className="career-intro"><h2 className="section-title" id="experience-title">{copy.route}</h2><p>{copy.routeIntro}</p></div>
          <ol className="track">
            {experiences.map((item, index) => <li key={item._id}>
              <details name="career-route" open={index === 0}>
                <summary><strong>{item.organization}</strong><span className="route-meta">
                  {local(item.role, locale)} · {monthLabel(item.start, locale)} – {item.end ? monthLabel(item.end, locale) : copy.present}
                </span></summary>
                <p>{local(item.description, locale)}</p>
              </details>
            </li>)}
          </ol>
        </div>
      </section>}

      {skillGroups.length > 0 && <section className="tools" id="skills" aria-labelledby="skills-title">
        <h2 className="section-title" id="skills-title">{copy.tools}</h2>
        <div className="tool-groups">
          {skillGroups.map(group => <article className="skill-panel" key={group._id}>
            <h3>{local(group.title, locale)}</h3>
            <dl>{group.skills?.map(skill => <div key={skill._key}><dt>{skill.name}</dt><dd>{local(skill.description, locale)}</dd></div>)}</dl>
          </article>)}
        </div>
      </section>}

      {credentials.length > 0 && <section className="credentials" id="credentials" aria-labelledby="credentials-title">
        <h2 className="section-title" id="credentials-title">{copy.training}</h2>
        <ul className="credential-list">
          {credentials.map(item => {
            const title = local(item.title, locale)
            return <li key={item._id}>
              {item.image?.src ? <a className="certificate-link" href={item.image.src} target="_blank" rel="noopener noreferrer" aria-label={`${copy.evidence} · ${title}`}>
                <Image src={item.image.src} alt={local(item.image.alt, locale) || title} width={item.image.width || 1200}
                  height={item.image.height || 800} sizes="(max-width: 540px) 90vw, (max-width: 880px) 45vw, 33vw" />
              </a> : <div className="credential-image">{copy.imagePending}</div>}
              <h3>{title}</h3>
              <time dateTime={item.date}>{monthLabel(item.date, locale)}</time>
              {item.evidence && <a className="link-plain" href={item.evidence} target="_blank" rel="noopener noreferrer">{copy.evidence}</a>}
            </li>
          })}
        </ul>
      </section>}

      {testimonials.length > 0 && <section className="testimonials" id="testimonials" aria-labelledby="testimonials-title">
        <h2 className="section-title" id="testimonials-title">{copy.testimonials}</h2>
        <QuoteDeck quotes={testimonials} locale={locale} copy={copy} />
      </section>}

      <Contact profile={profile} copy={copy} />
    </Cover>
    <PortfolioMotion />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
  </div>
}
