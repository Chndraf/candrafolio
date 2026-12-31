'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { apiVersion, dataset, projectId } from './sanity/env'
import { types } from './sanity/schema'
import { experienceCategories } from './lib/portfolio'

export const studioConfig = projectId ? defineConfig({
  name: 'portfolio', title: 'Portofolio Candra', basePath: '/studio', projectId, dataset,
  schema: {
    types,
    templates: templates => [
      ...templates.filter(item => !['profile', 'siteCopy'].includes(item.schemaType)),
      {
        id: 'experience-by-category', title: 'Pengalaman', schemaType: 'experience',
        parameters: [{ name: 'category', type: 'string' }],
        value: ({ category }: { category?: string }) => ({ category }),
      },
    ],
  },
  document: {
    actions: (actions, context) => ['profile', 'siteCopy'].includes(context.schemaType)
      ? actions.filter(action => action.action !== 'delete' && action.action !== 'duplicate')
      : actions,
  },
  plugins: [structureTool({
    structure: S => S.list().title('Konten portofolio').items([
      S.listItem().title('Profil & foto').id('profile').child(S.document().schemaType('profile').documentId('profile')),
      S.listItem().title('Teks website').id('siteCopy').child(S.document().schemaType('siteCopy').documentId('siteCopy')),
      S.divider(),
      S.documentTypeListItem('project').title('Proyek'),
      S.listItem().id('experience').title('Pengalaman').child(
        S.list().id('experience-categories').title('Pengalaman').items([
          ...experienceCategories.map(({ value, id }) => S.listItem().id(value).title(id).child(
            S.documentTypeList('experience').title(id)
              .filter('_type == "experience" && category == $category')
              .apiVersion(apiVersion)
              .params({ category: value })
              .defaultOrdering([{ field: 'start', direction: 'desc' }])
              .initialValueTemplates([S.initialValueTemplateItem('experience-by-category', { category: value })])
          )),
          S.divider(),
          S.listItem().id('uncategorized').title('Belum dikategorikan').child(
            S.documentTypeList('experience').title('Belum dikategorikan')
              .filter('_type == "experience" && (!defined(category) || !(category in $categories))')
              .apiVersion(apiVersion)
              .params({ categories: experienceCategories.map(({ value }) => value) })
              .defaultOrdering([{ field: 'start', direction: 'desc' }])
              .initialValueTemplates([])
          ),
        ])
      ),
      S.documentTypeListItem('skillGroup').title('Kelompok keahlian'),
      S.documentTypeListItem('credential').title('Sertifikasi & pelatihan'),
      S.divider(),
      S.listItem().title('Testimoni masuk').id('incoming-testimonials')
        .child(S.documentTypeList('testimonial')
          .title('Menunggu tinjauan')
          .filter('_type == "testimonial" && defined(submittedIn) && (_id in path("drafts.**") || _originalId in path("drafts.**"))')
          .apiVersion(apiVersion)
          .defaultOrdering([{ field: '_createdAt', direction: 'desc' }])
          .initialValueTemplates([])),
      S.documentTypeListItem('testimonial').title('Semua testimoni'),
    ]),
  })],
}) : null

// The Sanity CLI loads the default export when validating the embedded Studio.
export default studioConfig
