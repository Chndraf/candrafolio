import { ArrowUpRight } from '@/components/arrow-up-right'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Artwork } from '@/components/artwork'
import { Header } from '@/components/header'
import { PortfolioMotion } from '@/components/motion'
import { Contact, portfolioAnchors } from '@/components/home'
import { getPortfolio } from '@/lib/content'
import { isLocale, local, siteCopy, siteName } from '@/lib/portfolio'
import { pageAlternates, siteUrl } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }
export const revalidate = 60

export function generateStaticParams() {
  return []
}

async function findProject(params: Props['params']) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const data = await getPortfolio()
  const project = data.projects.find(item => item.slug === slug)
  if (!project) notFound()
  return { locale, data, project }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data, project } = await findProject(params)
  const title = `${project.name} | ${data.profile?.name || siteName}`
  const description = local(project.summary, locale)
  const path = `/projects/${project.slug}`
  return {
    metadataBase: siteUrl, title, description, alternates: pageAlternates(locale, path),
    openGraph: { title, description, url: `/${locale}${path}`, images: project.image?.src ? [project.image.src] : undefined },
    ...(process.env.VERCEL_ENV === 'preview' ? { robots: { index: false, follow: false } } : {}),
  }
}

export default async function ProjectPage({ params }: Props) {
  const { locale, data, project } = await findProject(params)
  const copy = siteCopy(data, locale)
  return <div id="candra-portfolio-revision">
    <Header locale={locale} name={data.profile?.name || siteName} copy={copy}
      anchors={portfolioAnchors(data, copy)} subpath={`/projects/${project.slug}`} />
    <main className="case-page">
      <Link className="link-plain" href={`/${locale}#projects`}>{copy.backToWork}</Link>
      <header className="case-heading">
        <p className="role">{local(project.role, locale)}</p>
        <h1 className="section-title">{project.name}</h1>
        <p>{local(project.summary, locale)}</p>
      </header>
      {project.image?.src && <figure className={`case-illustration${project.image.height > project.image.width ? ' case-tall' : ''}`}>
        <Artwork image={project.image} locale={locale} label={project.name} sizes="(max-width: 960px) 90vw, 960px" priority />
      </figure>}
      <div className="case-story">
        {[[copy.challenge, local(project.challenge, locale)], [copy.myRole, local(project.contribution, locale)],
          [copy.approach, local(project.caseStudy, locale)], [copy.outcome, local(project.outcome, locale)]]
          .map(([heading, body], i) => body && <section className="case-section" key={i}>
            <h2>{heading}</h2><p>{body}</p>
          </section>)}
      </div>
      {!!project.gallery?.length && <section className="case-gallery">
        <h2>{copy.gallery}</h2>
        <div>{project.gallery.map(image => <a key={image.src} href={image.src} target="_blank" rel="noopener noreferrer">
          <Artwork image={image} locale={locale} label={project.name} sizes="(max-width: 720px) 90vw, 530px" />
        </a>)}</div>
      </section>}
      {(project.stack?.length ?? 0) > 0 && <section className="case-section">
        <h2>{copy.stack}</h2><ul className="case-stack">{project.stack?.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
      </section>}
      <div className="case-actions">
      {project.link && <a className="primary-action" href={project.link} target="_blank" rel="noopener noreferrer">{local(project.linkLabel, locale) || copy.offsite}</a>}
      {project.source && <a className="link-plain" href={project.source} target="_blank" rel="noopener noreferrer">{copy.source} <ArrowUpRight /></a>}
      </div>
    </main>
    <Contact profile={data.profile} copy={copy} />
    <PortfolioMotion />
  </div>
}
