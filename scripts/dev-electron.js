const { spawn } = require('child_process')
const { build } = require('esbuild')
const path = require('path')

async function buildElectron() {
  await build({
    entryPoints: [
      path.join(__dirname, '../electron/main/main.ts'),
      path.join(__dirname, '../electron/main/preload.ts'),
    ],
    bundle: true,
    platform: 'node',
    target: 'node18',
    outdir: path.join(__dirname, '../dist/electron'),
    external: ['electron', 'better-sqlite3'],
    sourcemap: true,
  })
}

async function startDev() {
  console.log('Building Electron main process...')
  await buildElectron()

  console.log('Starting Electron...')
  const electron = spawn(
    require('electron'),
    [path.join(__dirname, '../dist/electron/main.js')],
    {
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: 'development' },
    }
  )

  electron.on('close', () => {
    process.exit()
  })
}

startDev().catch((err) => {
  console.error('Error starting Electron:', err)
  process.exit(1)
})
