import Database from 'better-sqlite3'
import { app } from 'electron'
import * as path from 'path'
import * as fs from 'fs'

let db: Database.Database | null = null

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
