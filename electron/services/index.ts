import Database from 'better-sqlite3'
import { app } from 'electron'
import * as path from 'path'
import * as fs from 'fs'
import { ProjectService } from './project.service'
import { FeaturePlanService } from './feature-plan.service'
import { FileSystemService } from './file-system.service'
import { ApiKeyService } from './api-key.service'

let db: Database.Database | null = null
let projectService: ProjectService | null = null
let featurePlanService: FeaturePlanService | null = null
let fileSystemService: FileSystemService | null = null
let apiKeyService: ApiKeyService | null = null

function runMigrations(database: Database.Database) {
  try {
    // Check if the projects table exists
    const tables = database.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='projects'"
    ).all()

    if (tables.length === 0) {
      console.log('Running database migrations...')

      // Get the migrations directory path - need to handle both dev and production
      let migrationsPath: string
      if (process.env.NODE_ENV === 'development') {
        // In development, migrations are in the project root
        migrationsPath = path.join(process.cwd(), 'migrations', '0000_foamy_toad_men.sql')
      } else {
        // In production, migrations should be bundled with the app
        migrationsPath = path.join(__dirname, '..', '..', 'migrations', '0000_foamy_toad_men.sql')
      }

      // Read and execute the migration file
      if (fs.existsSync(migrationsPath)) {
        const migrationSQL = fs.readFileSync(migrationsPath, 'utf-8')

        // Split by statement-breakpoint and execute each statement
        const statements = migrationSQL
          .split('--> statement-breakpoint')
          .map(s => s.trim())
          .filter(s => s.length > 0)

        for (const statement of statements) {
          database.exec(statement)
        }

        console.log('Database migrations completed successfully')
      } else {
        console.error('Migration file not found at:', migrationsPath)
      }
    }
  } catch (error) {
    console.error('Error running migrations:', error)
    throw error
  }
}

export function initializeServices() {
  if (!db) {
    // Ensure data directory exists
    const userDataPath = app.getPath('userData')
    const dataDir = path.join(userDataPath, 'data')

    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }

    const dbPath = path.join(dataDir, 'app.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')

    // Run migrations to ensure database schema is up to date
    runMigrations(db)

    // Initialize services
    projectService = new ProjectService(db)
    featurePlanService = new FeaturePlanService(db)
    fileSystemService = new FileSystemService()
    apiKeyService = new ApiKeyService(db)

    console.log('Services initialized. Database path:', dbPath)
    console.log('Database initialized at:', dbPath)
  }

  return {
    db,
    projectService: projectService!,
    featurePlanService: featurePlanService!,
    fileSystemService: fileSystemService!,
    apiKeyService: apiKeyService!,
  }
}

export function getProjectService(): ProjectService {
  if (!projectService) {
    initializeServices()
  }
  return projectService!
}

export function getFeaturePlanService(): FeaturePlanService {
  if (!featurePlanService) {
    initializeServices()
  }
  return featurePlanService!
}

export function getFileSystemService(): FileSystemService {
  if (!fileSystemService) {
    fileSystemService = new FileSystemService()
  }
  return fileSystemService
}

export function getApiKeyService(): ApiKeyService {
  if (!apiKeyService) {
    initializeServices()
  }
  return apiKeyService!
}

export function closeServices() {
  if (db) {
    db.close()
    db = null
    projectService = null
    featurePlanService = null
    fileSystemService = null
    apiKeyService = null
  }
}
