import Database from 'better-sqlite3'

/**
 * Service for managing application preferences
 */
export class PreferencesService {
  private db: Database.Database

  constructor(db: Database.Database) {
    this.db = db
  }

  /**
   * Get a preference value by key
   */
  get(key: string): string | null {
    const result = this.db
      .prepare('SELECT value FROM preferences WHERE key = ?')
      .get(key) as { value: string | null } | undefined

    return result?.value ?? null
  }

  /**
   * Get a preference value with a default fallback
   */
  getWithDefault<T>(key: string, defaultValue: T): T {
    const value = this.get(key)
    if (value === null) return defaultValue

    try {
      return JSON.parse(value) as T
    } catch {
      return defaultValue
    }
  }

  /**
   * Get all preferences as a key-value map
   */
  getAll(): Record<string, any> {
    const allPrefs = this.db
      .prepare('SELECT key, value FROM preferences')
      .all() as Array<{ key: string; value: string | null }>

    const result: Record<string, any> = {}
    for (const pref of allPrefs) {
      try {
        result[pref.key] = JSON.parse(pref.value || 'null')
      } catch {
        result[pref.key] = pref.value
      }
    }
    return result
  }

  /**
   * Set a preference value
   */
  set(key: string, value: any): void {
    const stringValue = JSON.stringify(value)
    const existing = this.get(key)

    if (existing !== null) {
      // Update existing
      this.db
        .prepare(
          `UPDATE preferences
           SET value = ?,
               updated_at = unixepoch()
           WHERE key = ?`
        )
        .run(stringValue, key)
    } else {
      // Insert new
      const id = Date.now().toString(36) + Math.random().toString(36).substring(2)
      this.db
        .prepare(
          `INSERT INTO preferences (id, key, value, updated_at)
           VALUES (?, ?, ?, unixepoch())`
        )
        .run(id, key, stringValue)
    }
  }

  /**
   * Set multiple preferences at once
   */
  setMany(values: Record<string, any>): void {
    const transaction = this.db.transaction(() => {
      for (const [key, value] of Object.entries(values)) {
        this.set(key, value)
      }
    })
    transaction()
  }

  /**
   * Delete a preference
   */
  delete(key: string): void {
    this.db.prepare('DELETE FROM preferences WHERE key = ?').run(key)
  }

  /**
   * Reset all preferences
   */
  reset(): void {
    this.db.prepare('DELETE FROM preferences').run()
  }
}
