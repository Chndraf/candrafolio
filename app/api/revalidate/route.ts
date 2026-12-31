import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'
import { parseBody } from 'next-sanity/webhook'

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) return Response.json({ error: 'Webhook is not configured' }, { status: 503 })
  const { isValidSignature } = await parseBody(request, secret)
  if (!isValidSignature) return Response.json({ error: 'Invalid signature' }, { status: 401 })
  revalidateTag('portfolio', { expire: 0 })
  return Response.json({ revalidated: true })
}
