import type { NextConfig } from 'next'

export default {
  // Note: For Electron apps with dynamic routes and data, we don't use static export
  // Instead, Next.js runs as a server within Electron
  images: {
    unoptimized: true,
  },
  transpilePackages: ['ai'],
  typescript: {
    ignoreBuildErrors: false,
  },
} satisfies NextConfig
