'use client'

import { useRef, useState, type FormEvent } from 'react'
import type { Locale } from '@/lib/portfolio'
import { limits, parseSubmission } from '@/lib/testimonial'

const messages = {
  id: {
    invite: 'Pernah bekerja sama dengan saya?',
    write: 'Tulis testimoni', intro: 'Candra akan meninjau testimonimu sebelum menerbitkannya.',
    email: 'Lanjut ke email', emailHint: 'Kirim lewat aplikasi email ke',
    emailReview: 'Candra akan meninjau isinya sebelum diterbitkan.',
    author: 'Nama', authorHint: 'Nama yang akan ditampilkan',
    role: 'Hubungan kerja', roleHint: 'Misalnya, rekan satu tim',
    quote: 'Testimoni', quoteHint: 'Apa yang paling berkesan dari kerja sama kita?',
    consent: 'Saya setuju nama, hubungan kerja, dan testimoni ini ditampilkan setelah disetujui Candra.',
    send: 'Kirim testimoni', sending: 'Mengirim…', close: 'Tutup', done: 'Selesai',
    thanks: 'Terima kasih!', received: 'Testimonimu sudah diterima. Candra akan meninjaunya sebelum tampil di website.',
    invalid: 'Lengkapi nama, hubungan kerja, dan testimoni minimal 10 karakter.',
    busy: 'Terlalu banyak kiriman. Coba lagi dalam satu menit.',
    failed: 'Testimoni belum terkirim. Tulisanmu masih ada, silakan coba lagi.',
  },
  en: {
    invite: 'Have we worked together?',
    write: 'Write a testimonial', intro: 'Candra will review your testimonial before publishing it.',
    email: 'Continue to email', emailHint: 'Send your testimonial via your email app to',
    emailReview: 'Candra will review it before publishing.',
    author: 'Name', authorHint: 'Your public name',
    role: 'Working relationship', roleHint: 'For example, teammate',
    quote: 'Testimonial', quoteHint: 'What stood out about working together?',
    consent: 'I agree to have my name, working relationship and testimonial published after Candra approves it.',
    send: 'Send testimonial', sending: 'Sending…', close: 'Close', done: 'Done',
    thanks: 'Thank you!', received: 'Your testimonial has been received. Candra will review it before it appears on the website.',
    invalid: 'Add your name, working relationship and at least 10 characters of feedback.',
    busy: 'Too many submissions. Please try again in a minute.',
    failed: 'Your testimonial could not be sent. Your text is still here, please try again.',
  },
}

export function TestimonialForm({ locale, fallbackEmail }: { locale: Locale; fallbackEmail?: string }) {
  const copy = messages[locale]
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [length, setLength] = useState(0)
  const [error, setError] = useState('')
  const sending = status === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const payload = { ...Object.fromEntries(fields), locale, consent: fields.has('consent') }
    const data = parseSubmission(payload)
    if (!data) {
      setError(copy.invalid)
      return
    }
    setError('')
    if (fallbackEmail) {
      const body = [data.author, data.role, '', data.quote, '', copy.consent].join('\r\n')
      window.location.href = `mailto:${fallbackEmail}?subject=${encodeURIComponent(copy.quote + ' — Candrafolio')}&body=${encodeURIComponent(body)}`
      return
    }
    setStatus('sending')
    try {
      const response = await fetch('/api/testimonials', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(20000),
      })
      if (response.status === 202 && (await response.json()).status === 'pending') {
        form.reset()
        setLength(0)
        setStatus('sent')
        return
      }
      setError(response.status === 429 ? copy.busy : response.status === 400 ? copy.invalid : copy.failed)
    } catch {
      setError(copy.failed)
    }
    setStatus('idle')
  }

  return <>
    <p>{copy.invite}</p>
    <button type="button" className="write-quote" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="m15 5 4 4M4 16 17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1Z" />
      </svg>
      {copy.write}
    </button>
    <dialog ref={dialog} data-lenis-prevent className="testimonial-dialog" aria-labelledby="write-title"
      onClose={() => { if (status === 'sent') setStatus('idle') }}>
      <button type="button" className="close-quote" aria-label={copy.close} onClick={() => dialog.current?.close()}>
        <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16" /></svg>
      </button>
      {status === 'sent' ? <div className="quote-success" role="status">
        <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" stroke="currentColor" fill="none">
          <circle cx="22" cy="22" r="21" /><path strokeWidth="2" d="m13 22 6 6 12-12" />
        </svg>
        <h3 id="write-title">{copy.thanks}</h3><p>{copy.received}</p>
        <button type="button" className="submit-quote" onClick={() => dialog.current?.close()}>{copy.done}</button>
      </div> : <form onSubmit={submit} aria-busy={sending}>
        <h3 id="write-title">{copy.write}</h3>
        <p>{fallbackEmail ? <>{copy.emailHint} <strong>{fallbackEmail}</strong>. {copy.emailReview}</> : copy.intro}</p>
        <fieldset disabled={sending}>
          <label>{copy.author}
            <input name="author" autoComplete="name" required maxLength={limits.author} placeholder={copy.authorHint} />
          </label>
          <label>{copy.role}
            <input name="role" required maxLength={limits.role} placeholder={copy.roleHint} />
          </label>
          <label className="quote-message">
            <span>{copy.quote}<small aria-hidden="true">{length} / {limits.quote}</small></span>
            <textarea name="quote" rows={4} required minLength={limits.minimum} maxLength={limits.quote}
              onChange={event => setLength(event.target.value.length)} placeholder={copy.quoteHint} />
          </label>
          <label hidden aria-hidden="true">Website<input tabIndex={-1} name="website" autoComplete="off" /></label>
          <label className="quote-consent">
            <input type="checkbox" name="consent" required />{copy.consent}
          </label>
        </fieldset>
        {error && <p className="quote-error" role="alert">{error}</p>}
        <button type="submit" className="submit-quote" disabled={sending}>
          {sending ? copy.sending : fallbackEmail ? copy.email : copy.send}
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.6">
            <path d="M2 10h15m-6-6 6 6-6 6" />
          </svg>
        </button>
      </form>}
    </dialog>
  </>
}
