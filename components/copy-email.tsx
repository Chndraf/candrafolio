'use client'

import { useEffect, useState } from 'react'

export function CopyEmail({ email, label, success }: { email: string; label: string; success: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  useEffect(() => {
    if (status !== 'copied') return
    const timeout = window.setTimeout(() => setStatus('idle'), 2100)
    return () => window.clearTimeout(timeout)
  }, [status])

  if (status === 'manual') return <input type="text" className="email-address" readOnly aria-label={label}
    value={email} autoFocus onFocus={e => e.currentTarget.select()} onBlur={() => setStatus('idle')} />
  return <button className="copy-email" type="button" aria-live="polite" onClick={async () => {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('copied')
    } catch { setStatus('manual') }
  }}>
    <svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.5" aria-hidden="true">
      <rect x="7" y="7" width="10" height="11" rx="2" /><path d="M4 13H3V2h10v2" />
    </svg>
    {status === 'copied' ? success : label}
  </button>
}
