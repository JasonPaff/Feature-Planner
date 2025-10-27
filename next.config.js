/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // Static export for Electron
  images: {
    unoptimized: true
  },
  transpilePackages: ['ai'],
  // Disable ESLint during builds (we'll run it separately)
  eslint: {
    ignoreDuringBuilds: false
  },
  // Disable TypeScript checks during builds (we'll run it separately)
  typescript: {
    ignoreBuildErrors: false
  }
}

module.exports = nextConfig
