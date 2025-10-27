import type { NextConfig } from 'next'

export default {
  output: 'export', // Static export for Electron
  images: {
    unoptimized: true,
  },
  transpilePackages: ['ai'],
  typescript: {
    ignoreBuildErrors: false,
  },
} satisfies NextConfig
