import { createReadStream } from 'node:fs'
import { join } from 'node:path'
import { createClient } from '@sanity/client'
import { getCliClient } from 'sanity/cli'
import { messages, type Media } from '../lib/portfolio'
import { samplePortfolio } from '../lib/sample'
import { apiVersion, dataset, projectId } from '../sanity/env'

async function seed() {
  const token = process.env.SANITY_WRITE_TOKEN
  const useCliSession = process.env.SANITY_SEED_USE_CLI === '1'
  if (!useCliSession && (!projectId || !token)) throw new Error('Isi NEXT_PUBLIC_SANITY_PROJECT_ID dan SANITY_WRITE_TOKEN di .env.local sebelum seed.')

  const client = useCliSession
    ? getCliClient({ apiVersion, useCdn: false }).withConfig({ perspective: 'raw' })
    : createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' })
  const data = samplePortfolio
  const keys = Object.keys(messages.id) as (keyof typeof messages.id)[]
  const copy = Object.fromEntries(keys.map(key => [key, { id: messages.id[key], en: messages.en[key] }]))
  const ids = [
    'profile', 'siteCopy', ...[data.projects, data.experiences, data.credentials, data.skillGroups, data.testimonials]
      .flatMap(items => items.map(item => item._id)),
  ]
  const existing = new Set(await client.fetch<string[]>('*[_id in $ids]._id', {
    ids: ids.flatMap(id => [id, `drafts.${id}`]),
  }))
  const exists = (id: string) => existing.has(id) || existing.has(`drafts.${id}`)

  async function upload(image?: Media) {
    if (!image) return undefined
    const filename = image.src.split('/').pop()!
    const asset = await client.assets.upload('image', createReadStream(join(process.cwd(), 'public', 'media', filename)), { filename })
    return { _type: 'image', asset: { _type: 'reference', _ref: asset._id }, alt: image.alt }
  }

  const transaction = client.transaction()
  const profile = data.profile
  if (profile && !exists(profile._id)) {
    const { photo, ...fields } = profile
    transaction.createIfNotExists({ ...fields, _type: 'profile', photo: await upload(photo) })
  }
  if (!exists('siteCopy')) transaction.createIfNotExists({ ...copy, _id: 'siteCopy', _type: 'siteCopy' })

  for (const project of data.projects) {
    if (exists(project._id)) continue
    const { image, slug, gallery, ...fields } = project
    const photos = await Promise.all((gallery ?? []).map(async (item, index) => ({ ...await upload(item), _key: 'photo-' + index })))
    transaction.createIfNotExists({ ...fields, _type: 'project', slug: { _type: 'slug', current: slug }, gallery: photos, image: await upload(image) })
  }
  for (const item of data.experiences) if (!exists(item._id)) transaction.createIfNotExists({ ...item, _type: 'experience' })
  for (const group of data.skillGroups) if (!exists(group._id)) transaction.createIfNotExists({
    ...group, _type: 'skillGroup', skills: group.skills.map(skill => ({ ...skill, _type: 'skill' })),
  })
  for (const item of data.credentials) if (!exists(item._id)) transaction.createIfNotExists({ ...item, _type: 'credential', image: await upload(item.image) })

  const revouFile = process.env.SANITY_SEED_REVOU_IMAGE
  if (revouFile && !existing.has('drafts.credential-revou')) {
    const imagePresent = await client.fetch<boolean>('defined(*[_id == "credential-revou"][0].image.asset)')
    if (!imagePresent) {
      const asset = await client.assets.upload('image', createReadStream(revouFile), { filename: 'sertifikat-revou-candra.png' })
      transaction.patch('credential-revou', patch => patch.setIfMissing({ image: {
        _type: 'image', asset: { _type: 'reference', _ref: asset._id },
        alt: { id: 'Sertifikat RevoU Candra Febriyanto', en: 'Candra Febriyanto’s RevoU certificate' },
      } }))
    }
  }
  for (const item of data.testimonials) if (!exists(item._id)) transaction.createIfNotExists({ ...item, _type: 'testimonial' })

  if (!transaction.toJSON().length) {
    console.log('Konten awal sudah ada. Belum ada dokumen yang perlu ditambahkan.')
    return
  }
  await transaction.commit({ visibility: 'sync' })
  console.log('Konten awal sudah diterbitkan. Buka /studio untuk mengeditnya.')
}

seed().catch(error => {
  console.error(error instanceof Error ? error.message : 'Seed Sanity gagal.')
  process.exitCode = 1
})
