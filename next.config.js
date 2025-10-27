/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // Static export for Electron
  images: {
    unoptimized: true
  },
  transpilePackages: ['ai'],
  // TypeScript checks during builds
  typescript: {
    ignoreBuildErrors: false
  }
}

module.exports = nextConfig
