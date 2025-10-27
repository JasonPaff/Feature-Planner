import { eq } from 'drizzle-orm'
import { db } from '../db'
import { preferences, PreferenceKeyType } from '../db/schema'
import { ulid } from 'ulid'

export class PreferencesRepository {
  /**
   * Get a preference value by key
   */
  async get(key: PreferenceKeyType): Promise<string | null> {
    const result = await db.select().from(preferences).where(eq(preferences.key, key)).limit(1)
    return result[0]?.value ?? null
  }

  /**
   * Get a preference value with a default fallback
   */
  async getWithDefault<T>(key: PreferenceKeyType, defaultValue: T): Promise<T> {
    const value = await this.get(key)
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
  async getAll(): Promise<Record<string, any>> {
    const allPrefs = await db.select().from(preferences)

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
  async set(key: PreferenceKeyType, value: any): Promise<void> {
    const stringValue = JSON.stringify(value)

    const existing = await this.get(key)

    if (existing !== null) {
      // Update existing
      await db
        .update(preferences)
        .set({ value: stringValue, updatedAt: new Date() })
        .where(eq(preferences.key, key))
    } else {
      // Insert new
      await db.insert(preferences).values({
        id: ulid(),
        key,
        value: stringValue,
      })
    }
  }

  /**
   * Set multiple preferences at once
   */
  async setMany(values: Record<PreferenceKeyType, any>): Promise<void> {
    for (const [key, value] of Object.entries(values)) {
      await this.set(key as PreferenceKeyType, value)
    }
  }

  /**
   * Delete a preference
   */
  async delete(key: PreferenceKeyType): Promise<void> {
    await db.delete(preferences).where(eq(preferences.key, key))
  }

  /**
   * Reset all preferences
   */
  async reset(): Promise<void> {
    await db.delete(preferences)
  }
}
