import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

let dbInstance: ReturnType<typeof drizzle> | null = null
let sqlite: Database.Database | null = null

export function getDatabase(dbPath: string = './data/app.db') {
  if (!dbInstance) {
    sqlite = new Database(dbPath)
    sqlite.pragma('journal_mode = WAL')
    dbInstance = drizzle(sqlite, { schema })
  }
  return dbInstance
}

export function closeDatabase() {
  if (sqlite) {
    sqlite.close()
    sqlite = null
    dbInstance = null
  }
}

// Export a default db instance for use in repositories
// Note: This should be initialized in the Electron main process
export const db = getDatabase()
