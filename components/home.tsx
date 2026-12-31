import { ArrowUpRight } from './arrow-up-right'
import { Awards, Process, SkillIcon } from './highlights'
import { TestimonialForm } from './testimonial-form'
import { CopyEmail } from './copy-email'
import { CredentialFolder } from './credential-folder'
import { Cover } from './cover'
import { Artwork } from './artwork'
import { ProjectDeck, QuoteDeck } from './decks'
import { Header } from './header'
import { PortfolioMotion } from './motion'
import { local, monthLabel, siteCopy, siteName, type Locale, type Portfolio, type SiteCopy } from '@/lib/portfolio'
import { siteUrl } from '@/lib/seo'
import { projectId } from '@/sanity/env'

export function portfolioAnchors(data: Portfolio, copy: SiteCopy): Array<[string, string]> {
  const anchors: Array<[string, string]> = []
  if (data.projects.length) anchors.push(['projects', copy.projects])
  if (data.projects.some(p => p.award?.id || p.award?.en)) anchors.push(['awards', copy.awards])
  if (data.experiences.length) anchors.push(['experience', copy.experience])
  if (data.skillGroups.length) anchors.push(['skills', copy.skills])
  anchors.push(['process', copy.process])
  if (data.credentials.length) anchors.push(['credentials', copy.credentials])
  anchors.push(['testimonials', copy.testimonials])
  if (data.profile?.email || data.profile?.github || data.profile?.linkedin || data.profile?.behance || data.profile?.whatsapp) anchors.push(['contact', copy.contact])
  return anchors
}

export function Contact({ profile, copy }: { profile: Portfolio['profile']; copy: SiteCopy }) {
  if (!profile) return null
  return <footer className="contact" id="contact" role="contentinfo">
    <div><h2 className="section-title">{copy.collaborate}</h2><p>{copy.contactIntro}</p>
      {profile.email && <div className="contact-address"><a href={`mailto:${profile.email}`}>{profile.email}</a>
        <CopyEmail email={profile.email} label={copy.copyEmail} success={copy.copied} /></div>}
    </div>
    <div className="contact-links">
      {profile.email && <a className="primary-action" href={`mailto:${profile.email}`}>{copy.email}</a>}
      {profile.github && <a className="link-plain" href={profile.github} target="_blank" rel="noopener noreferrer">{copy.repo}</a>}
      {profile.linkedin && <a className="link-plain" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight /></a>}
      {profile.behance && <a className="link-plain" href={profile.behance} target="_blank" rel="noopener noreferrer">Behance <ArrowUpRight /></a>}
      {profile.whatsapp && <a className="link-plain" href={profile.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight /></a>}
    </div>
    <div className="signature">
      <a href="#top" aria-label={profile.name}><span className="cf-mark" aria-hidden="true" />{profile.name}</a>
      <span>© {new Date().getFullYear()}</span>
      <a href="#top">{copy.top} ↑</a>
    </div>
  </footer>
}

export function Home({ data, locale }: { data: Portfolio; locale: Locale }) {
  const { profile, projects, experiences, skillGroups, credentials, testimonials } = data
  const canSubmit = Boolean(projectId && process.env.SANITY_TESTIMONIAL_TOKEN?.trim())
  const copy = siteCopy(data, locale)
  const name = profile?.name || siteName
  const [first, ...rest] = name.trim().split(/\s+/)
  const role = local(profile?.role, locale)
  const intro = local(profile?.intro, locale)
  const person = {
    '@context': 'https://schema.org', '@type': 'ProfilePage',
    mainEntity: { '@type': 'Person', name, jobTitle: role, description: intro, url: new URL(`/${locale}`, siteUrl).href,
      image: profile?.photo?.src ? new URL(profile.photo.src, siteUrl).href : undefined,
      sameAs: [profile?.github, profile?.linkedin, profile?.behance].filter(Boolean),
    },
  }

  return <div id="candra-portfolio-revision">
    <Cover enabled={profile?.showCover ?? Boolean(profile)} skip={copy.skip} title={local(profile?.coverTitle, locale) || name}
      subtitle={local(profile?.coverSubtitle, locale) || role}>
      <Header locale={locale} name={name} copy={copy} anchors={portfolioAnchors(data, copy)} />
      <div className="intro">
        <div className="intro-art" aria-hidden="true">
          <span className="orbit-grid" data-parallax="56" />
          <span className="orbit-frames" data-parallax="-112" />
          <span className="orbit-disc" data-parallax="96" />
        </div>
        <section className={`hero${profile?.photo?.src ? '' : ' hero-without-photo'}`} aria-labelledby="portfolio-name">
          <div className="hero-copy" data-parallax="-72" data-mobile-parallax="-32">
            {role && <p className="role">{role}</p>}
            <h1 className="identity" id="portfolio-name"><span>{first}</span>{rest.length > 0 && <> <span><em>{rest.join(' ')}</em></span></>}</h1>
            {intro && <p className="intro-copy">{intro}</p>}
            <div className="hero-actions">
              {projects.length > 0 && <a className="primary-action" href="#projects"><span>{copy.viewWork}</span><span aria-hidden="true">↓</span></a>}
              <a className="cv-action" download href={`/CV-Candra-Febriyanto-${locale.toUpperCase()}.pdf`}>
                {copy.download}
                <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
                </svg>
              </a>
            </div>
            {profile?.availability && <p className="availability">{local(profile.availability, locale)}</p>}
          </div>
          {profile?.photo?.src && <figure className="portrait" data-parallax="52" data-mobile-parallax="20">
            <div className="portrait-stage">
              <div className="portrait-card">
                <Artwork image={profile.photo} locale={locale} label={name} sizes="(max-width: 540px) 90vw, (max-width: 1100px) 40vw, 560px" priority />
              </div>
            </div>
            {profile.location && <figcaption>{profile.location}</figcaption>}
          </figure>}
        </section>
      </div>

      {projects.length > 0 && <section className="work" id="projects" aria-labelledby="work-title">
        <h2 className="work-title" id="work-title">{copy.work}</h2>
        <ProjectDeck projects={projects} locale={locale} copy={copy} />
      </section>}

      <Awards projects={projects} locale={locale} copy={copy} />

      {experiences.length > 0 && <section className="workshop" id="experience" aria-labelledby="experience-title">
        <div className="career">
          <div className="career-intro"><h2 className="section-title" id="experience-title">{copy.route}</h2><p>{copy.routeIntro}</p></div>
          <ol className="track">
            {experiences.map((item, index) => <li key={item._id} data-experience={item._id}>
              {index < experiences.length - 1 && <svg className="route-segment" viewBox="0 0 100 100"
                preserveAspectRatio="none" aria-hidden="true">
                <path d="M15 0 C15 49 85 51 85 100" vectorEffect="non-scaling-stroke" />
                <path className="route-ink" d="M15 0 C15 49 85 51 85 100" vectorEffect="non-scaling-stroke" />
              </svg>}
              <details name="career-route" open={index === 0}>
                <summary>
                  <span className="route-stop" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <span className="route-date">
                    <time dateTime={item.start}>{monthLabel(item.start, locale)}</time> – {item.end
                      ? <time dateTime={item.end}>{monthLabel(item.end, locale)}</time> : copy.present}
                  </span>
                  <strong>{item.organization}</strong>
                  <span className="route-meta">{local(item.role, locale)}</span>
                </summary>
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
            <h3><SkillIcon group={group._id} />{local(group.title, locale)}</h3>
            <dl>{group.skills?.map(skill => <div key={skill._key}><dt>{skill.name}</dt><dd>{local(skill.description, locale)}</dd></div>)}</dl>
          </article>)}
        </div>
      </section>}

      <Process locale={locale} copy={copy} />

      {credentials.length > 0 && <section className="credentials" id="credentials" aria-labelledby="credentials-title">
        <h2 className="section-title" id="credentials-title">{copy.training}</h2>
        <CredentialFolder credentials={credentials} locale={locale} copy={copy} />
      </section>}

      <section className="testimonials" id="testimonials" aria-labelledby="testimonials-title">
        <div className="testimonial-intro">
          <h2 className="section-title" id="testimonials-title">{copy.testimonials}</h2>
          <TestimonialForm locale={locale} fallbackEmail={canSubmit ? undefined : profile?.email} />
        </div>
        <QuoteDeck quotes={testimonials} locale={locale} copy={copy} />
      </section>

      <Contact profile={profile} copy={copy} />
    </Cover>
    <PortfolioMotion />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
  </div>
}
