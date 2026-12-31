import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SanityClient } from '@sanity/client'
import { parseSubmission } from '../lib/testimonial'

const sample = { author: '  Visitor  ', role: 'Project partner', quote: 'We worked\ntogether.', locale: 'en', consent: true }

test('only accepts complete, consented feedback and strips control characters', () => {
  assert.deepEqual(parseSubmission(sample), {
    author: 'Visitor', role: sample.role, quote: 'We worked together.', locale: 'en',
  })
  for (const fields of [
    { consent: 'true' }, { consent: false }, { website: 'spam' }, { author: '\u200b ' },
    { role: {} }, { quote: 'too short' }, { quote: 'a'.repeat(361) }, { locale: 'fr' },
  ]) assert.equal(parseSubmission({ ...sample, ...fields }), null)
})

test('the endpoint can only create private, non-overwriting Sanity drafts', async t => {
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'localtest'
  process.env.SANITY_TESTIMONIAL_TOKEN = ''
  const { POST } = await import('../app/api/testimonials/route')
  const send = (data: object = sample, headers: Record<string, string> = {}) =>
    POST(new Request('http://0.0.0.0:3000/api/testimonials', {
      method: 'POST', body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json', host: 'localhost:3000', origin: 'http://localhost:3000', ...headers },
    }))

  assert.equal((await send()).status, 503)
  process.env.SANITY_TESTIMONIAL_TOKEN = 'test-only'
  let published = false
  t.mock.method(SanityClient.prototype, 'getDocument', async () => published ? { _type: 'testimonial' } : undefined)
  const writes: Record<string, unknown>[] = []
  const create = t.mock.method(SanityClient.prototype, 'createIfNotExists', async (doc: Record<string, unknown>) => {
    writes.push(doc)
  })
  assert.equal((await send(sample, { origin: 'https://other.example' })).status, 403)
  assert.equal((await send(sample, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await send({ ...sample, consent: false })).status, 400)
  assert.equal((await send({ ...sample, quote: 'x'.repeat(9000) })).status, 400)
  assert.equal(writes.length, 0)

  const response = await send({ ...sample, _id: 'profile', _type: 'profile', order: 1 })
  assert.equal(response.status, 202)
  assert.deepEqual(await response.json(), { status: 'pending' })
  assert.match(String(writes[0]._id), /^drafts\.visitor-[a-f0-9]{64}$/)
  assert.deepEqual(writes[0], {
    _id: writes[0]._id, _type: 'testimonial', author: 'Visitor', submittedIn: 'en', order: 100,
    role: { _type: 'bilingualText', en: sample.role, id: sample.role },
    quote: { _type: 'bilingualParagraph', en: 'We worked together.', id: 'We worked together.' },
  })
  await send()
  assert.equal(writes[1]._id, writes[0]._id)
  published = true
  await send()
  assert.equal(writes.length, 2)
  published = false
  create.mock.mockImplementationOnce(async () => { throw new Error('write failed') })
  assert.equal((await send()).status, 503)
  assert.equal((await send()).status, 429)
})
