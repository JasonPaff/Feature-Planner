import Database from 'better-sqlite3'
import { app } from 'electron'
import * as path from 'path'
import * as fs from 'fs'

let db: Database.Database | null = null

function runMigrations(database: Database.Database) {
  try {
    // Get all migration files in order
    const migrationsDir = path.join(__dirname, '../../migrations')
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort() // Ensure migrations run in order

    console.log(`Found ${migrationFiles.length} migration(s):`, migrationFiles)

    for (const migrationFile of migrationFiles) {
      const migrationPath = path.join(migrationsDir, migrationFile)
      const migrationSQL = fs.readFileSync(migrationPath, 'utf-8')

      // Split by statement separator and execute each statement
      const statements = migrationSQL
        .split('--> statement-breakpoint')
        .map(s => s.trim())
        .filter(s => s.length > 0)

      for (const statement of statements) {
        try {
          database.exec(statement)
        } catch (error: any) {
          // Ignore "table already exists" and "duplicate column" errors
          if (!error.message?.includes('already exists') &&
              !error.message?.includes('duplicate column')) {
            console.error(`Migration ${migrationFile} statement error:`, error)
          }
        }
      }

      console.log(`Applied migration: ${migrationFile}`)
    }

    console.log('Database migrations completed')
  } catch (error) {
    console.error('Failed to run migrations:', error)
  }
}

export function getDbService() {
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

    console.log('Database initialized at:', dbPath)

    // Run migrations to ensure schema is up to date
    runMigrations(db)
  }

  return {
    query: (sql: string, params?: unknown[]) => {
      if (!db) throw new Error('Database not initialized')
      const stmt = db.prepare(sql)
      return params ? stmt.all(...params) : stmt.all()
    },

    execute: (sql: string, params?: unknown[]) => {
      if (!db) throw new Error('Database not initialized')
      const stmt = db.prepare(sql)
      return params ? stmt.run(...params) : stmt.run()
    },

    getDatabase: () => {
      if (!db) throw new Error('Database not initialized')
      return db
    },

    close: () => {
      if (db) {
        db.close()
        db = null
      }
    },
  }
}

export function closeDb() {
  if (db) {
    db.close()
    db = null
  }
}
