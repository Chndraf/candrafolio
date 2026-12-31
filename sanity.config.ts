'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dataset, projectId } from './sanity/env'
import { types } from './sanity/schema'

export const studioConfig = projectId ? defineConfig({
  name: 'portfolio', title: 'Portofolio Candra', basePath: '/studio', projectId, dataset,
  schema: { types, templates: templates => templates.filter(item => !['profile', 'siteCopy'].includes(item.schemaType)) },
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
      S.documentTypeListItem('experience').title('Pengalaman'),
      S.documentTypeListItem('skillGroup').title('Kelompok keahlian'),
      S.documentTypeListItem('credential').title('Sertifikasi & pelatihan'),
      S.documentTypeListItem('testimonial').title('Testimoni'),
    ]),
  })],
}) : null

// The Sanity CLI loads the default export when validating the embedded Studio.
export default studioConfig
