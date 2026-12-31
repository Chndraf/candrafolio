import type { NextConfig } from 'next'

const config: NextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/**' }] },
  async redirects() {
    return [{ source: '/', destination: '/id', permanent: false }]
  },
}

export default config
