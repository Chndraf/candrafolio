import type { NextConfig } from 'next'

const config: NextConfig = {
  allowedDevOrigins: process.env.CODEX_PREVIEW_HOST ? [process.env.CODEX_PREVIEW_HOST] : [],
  images: { remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/**' }] },
  async redirects() {
    return [{ source: '/', destination: '/id', permanent: false }]
  },
}

export default config
