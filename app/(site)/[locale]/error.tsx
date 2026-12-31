'use client'

import { useParams } from 'next/navigation'

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const english = useParams().locale === 'en'
  return <main className="site-error" lang={english ? 'en' : 'id'}>
    <h1>{english ? 'The portfolio could not load' : 'Portofolio belum bisa dimuat'}</h1>
    <button type="button" onClick={reset}>{english ? 'Try again' : 'Coba lagi'}</button>
  </main>
}
