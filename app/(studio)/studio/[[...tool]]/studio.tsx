'use client'

import { NextStudio } from 'next-sanity/studio'
import { studioConfig } from '@/sanity.config'

export function Studio() {
  if (!studioConfig) {
    return <main style={{ fontFamily: 'system-ui', maxWidth: '44rem', margin: '5rem auto', padding: '0 1.25rem' }}>
      <h1>Hubungkan Sanity Studio</h1>
      <p>Isi <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> dan <code>NEXT_PUBLIC_SANITY_DATASET</code> untuk membuka dashboard.</p>
      <a href="/id">Kembali ke portofolio</a>
    </main>
  }
  return <NextStudio config={studioConfig} />
}
