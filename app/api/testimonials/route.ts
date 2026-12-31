import { createHash } from 'node:crypto'
import { createClient } from '@sanity/client'
import { parseSubmission } from '@/lib/testimonial'
import { apiVersion, dataset, projectId } from '@/sanity/env'

const maxBytes = 8192
const windowMs = 60_000
// A bounded, per-instance burst limit. Only trust the IP header set by Vercel.
const attempts = new Map<string, { count: number; until: number }>()

function limited(request: Request) {
  const now = Date.now()
  const ip = (process.env.VERCEL && request.headers.get('x-vercel-forwarded-for')) || 'local'
  const bucket = attempts.get(ip)
  if (bucket && bucket.until > now) return ++bucket.count > 4
  if (attempts.size >= 2000) {
    for (const [key, entry] of attempts) if (entry.until <= now) attempts.delete(key)
    if (attempts.size >= 2000) return true
  }
  attempts.set(ip, { count: 1, until: now + windowMs })
  return false
}

async function readSubmission(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const buffer = new Uint8Array(maxBytes)
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.length > maxBytes) {
      await reader.cancel()
      return null
    }
    buffer.set(value, size)
    size += value.length
  }
  return parseSubmission(JSON.parse(new TextDecoder().decode(buffer.subarray(0, size))))
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  // Next.js can use its internal bind address in request.url behind a proxy.
  const url = new URL(request.url)
  const host = request.headers.get('host') || url.host
  const allowed = [url.origin, `${url.protocol}//${host}`, process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')]
  if (process.env.CODEX_PREVIEW_HOST) allowed.push(`https://${process.env.CODEX_PREVIEW_HOST}`)
  if (origin && !allowed.includes(origin)) return new Response(null, { status: 403 })
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return new Response(null, { status: 415 })
  }
  if (Number(request.headers.get('content-length')) > maxBytes) return new Response(null, { status: 413 })
  const data = await readSubmission(request).catch(() => null)
  if (!data) return new Response(null, { status: 400 })
  const token = process.env.SANITY_TESTIMONIAL_TOKEN?.trim()
  if (!projectId || !token) return new Response(null, { status: 503 })
  if (limited(request)) return new Response(null, { status: 429, headers: { 'Retry-After': '60' } })

  const { author, role, quote, locale } = data
  const fingerprint = createHash('sha256').update(JSON.stringify([author, role, quote])).digest('hex')
  const id = 'visitor-' + fingerprint
  try {
    const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, timeout: 8000, maxRetries: 0 })
    // Never replace an approved testimonial or an editor's in-progress changes.
    if (!await client.getDocument(id)) {
      await client.createIfNotExists({
        _id: 'drafts.' + id, _type: 'testimonial', author, submittedIn: locale, order: 100,
        role: { _type: 'bilingualText', id: role, en: role },
        quote: { _type: 'bilingualParagraph', id: quote, en: quote },
      })
    }
    return Response.json({ status: 'pending' }, { status: 202 })
  } catch {
    return new Response(null, { status: 503 })
  }
}
