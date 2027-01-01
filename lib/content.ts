import { createClient } from '@sanity/client'
import { cache } from 'react'
import { apiVersion, dataset, projectId } from '@/sanity/env'
import type { Portfolio } from './portfolio'
import { samplePortfolio } from './sample'

const client = projectId ? createClient({
  projectId, dataset, apiVersion, useCdn: false, perspective: 'published',
  token: process.env.SANITY_READ_TOKEN || undefined,
}) : null

const imageFields = `alt, "src":asset->url, "width":asset->metadata.dimensions.width, "height":asset->metadata.dimensions.height`
const visibleOnSite = 'coalesce(hideOnSite, false) == false'
const portfolioQuery = `{
  "profile": *[_id == "profile" && _type == "profile"][0]{
    _id, name, role, intro, location, email, github, linkedin, behance, whatsapp, availability, showCover, coverTitle, coverSubtitle, seoTitle, seoDescription,
    "photo": select(defined(photo.asset) => photo{${imageFields}}),
    "cv": {
      "id": select(cvId.asset->mimeType == "application/pdf" => cvId.asset->url),
      "en": select(cvEn.asset->mimeType == "application/pdf" => cvEn.asset->url)
    }
  },
  "siteCopy": *[_id == "siteCopy" && _type == "siteCopy"][0],
  "projects": *[_type == "project" && defined(slug.current) && ${visibleOnSite}] | order(coalesce(order,100) asc, _createdAt asc){
    _id, "slug":slug.current, name, role, summary, contribution, caseStudy, challenge, outcome, source,
    "award": select(hideAward != true => award),
    "awardYear": select(hideAward != true => awardYear),
    "gallery": gallery[defined(asset) && ${visibleOnSite}]{${imageFields}}, stack, link, linkLabel, order,
    "image": select(defined(image.asset) => image{${imageFields}})
  },
  "experiences": *[_type == "experience" && ${visibleOnSite}] | order(start desc, _createdAt asc){ _id, organization, role, category, start, end, description },
  "skillGroups": *[_type == "skillGroup" && ${visibleOnSite} && count(skills[${visibleOnSite}]) > 0]
    | order(coalesce(order,100) asc, _createdAt asc){ _id, title, "skills": skills[${visibleOnSite}]{ _key, name, description }, order },
  "credentials": *[_type == "credential" && ${visibleOnSite}] | order(date desc, _createdAt asc){
    _id, title, date, evidence, "image": select(defined(image.asset) => image{${imageFields}})
  },
  "testimonials": *[_type == "testimonial" && ${visibleOnSite} && !(_id in path("drafts.**"))] | order(_createdAt desc, coalesce(order,100) asc, _id asc){ _id, author, role, quote, order }
}`

export const getPortfolio = cache(async (): Promise<Portfolio> => {
  if (!client) return samplePortfolio
  return client.fetch<Portfolio>(portfolioQuery, {}, { next: { revalidate: 60, tags: ['portfolio'] } })
})
