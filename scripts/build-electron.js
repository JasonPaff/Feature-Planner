const { build } = require('electron-builder')
const { build: esbuild } = require('esbuild')
const path = require('path')
const fs = require('fs')

async function buildElectron() {
  console.log('Building Electron main process...')
  await esbuild({
    entryPoints: [
      path.join(__dirname, '../electron/main/main.ts'),
      path.join(__dirname, '../electron/main/preload.ts'),
    ],
    bundle: true,
    platform: 'node',
    target: 'node18',
    outdir: path.join(__dirname, '../dist/electron'),
    external: ['electron', 'better-sqlite3'],
    minify: true,
  })

  // Copy migrations folder to dist
  console.log('Copying migrations...')
  const migrationsSource = path.join(__dirname, '../migrations')
  const migrationsTarget = path.join(__dirname, '../dist/migrations')

  if (!fs.existsSync(migrationsTarget)) {
    fs.mkdirSync(migrationsTarget, { recursive: true })
  }

  fs.readdirSync(migrationsSource).forEach(file => {
    if (file.endsWith('.sql')) {
      fs.copyFileSync(
        path.join(migrationsSource, file),
        path.join(migrationsTarget, file)
      )
    }
  })
}

async function packageElectron() {
  console.log('Packaging Electron app...')
  await build({
    config: {
      appId: 'com.featureplanning.assistant',
      productName: 'Feature Planning Assistant',
      directories: {
        output: 'dist/packaged',
        buildResources: 'public',
      },
      files: ['dist/electron/**/*', 'dist/migrations/**/*', 'out/**/*'],
      mac: {
        category: 'public.app-category.developer-tools',
        target: ['dmg', 'zip'],
      },
      win: {
        target: ['nsis', 'portable'],
      },
      linux: {
        target: ['AppImage', 'deb'],
      },
    },
  })
}

async function main() {
  await buildElectron()
  await packageElectron()
  console.log('Build complete!')
}

main().catch((err) => {
  console.error('Build failed:', err)
  process.exit(1)
})
