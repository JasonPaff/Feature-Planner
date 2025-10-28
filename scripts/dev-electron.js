const { spawn } = require('child_process')
const { build } = require('esbuild')
const path = require('path')
const fs = require('fs')
const waitOn = require('wait-on')

async function buildElectron() {
  await build({
    entryPoints: [
      path.join(__dirname, '../electron/main/main.ts'),
      path.join(__dirname, '../electron/main/preload.ts'),
    ],
    bundle: true,
    platform: 'node',
    target: 'node22',
    outdir: path.join(__dirname, '../dist/electron'),
    external: ['electron', 'better-sqlite3'],
    sourcemap: true,
  })

  // Copy migrations folder to dist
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

async function startDev() {
  // Start Next.js dev server
  console.log('Starting Next.js dev server...')
  const nextDev = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env },
  })

  // Wait for Next.js to be ready
  console.log('Waiting for Next.js to be ready...')
  await waitOn({
    resources: ['http://localhost:3000'],
    timeout: 60000,
  })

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
    nextDev.kill()
    process.exit()
  })

  process.on('SIGINT', () => {
    nextDev.kill()
    electron.kill()
    process.exit()
  })
}

startDev().catch((err) => {
  console.error('Error starting Electron:', err)
  process.exit(1)
})
