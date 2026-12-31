import { isLocale, type Locale } from './portfolio'

export const limits = { author: 60, role: 80, quote: 360, minimum: 10 }

export type Submission = {
  author: string
  role: string
  quote: string
  locale: Locale
}

export function parseSubmission(input: unknown): Submission | null {
  if (!input || typeof input !== 'object') return null
  const { author, role, quote, locale, consent, website } = input as Record<string, unknown>
  if (consent !== true || website || typeof locale !== 'string' || !isLocale(locale)) return null

  const clean = (value: unknown) => typeof value === 'string'
    ? value.normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\s]+/gu, ' ').trim()
    : ''
  const data = { author: clean(author), role: clean(role), quote: clean(quote), locale }
  if (!data.author || data.author.length > limits.author ||
      !data.role || data.role.length > limits.role ||
      data.quote.length < limits.minimum || data.quote.length > limits.quote) return null
  return data
}
