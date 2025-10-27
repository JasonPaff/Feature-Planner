import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/**
 * Application preferences schema
 */
export const preferences = sqliteTable('preferences', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value'), // JSON stringified value
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
})

/**
 * Preference keys enum for type safety
 */
export const PreferenceKey = {
  THEME: 'theme', // 'light' | 'dark' | 'system'
  DEFAULT_REFINEMENT_AGENT: 'defaultRefinementAgent',
  DEFAULT_DISCOVERY_AGENT: 'defaultDiscoveryAgent',
  DEFAULT_PLANNING_AGENT: 'defaultPlanningAgent',
  AUTO_SAVE_INTERVAL: 'autoSaveInterval', // in seconds
  SHOW_KEYBOARD_SHORTCUTS: 'showKeyboardShortcuts',
  RECENT_PROJECTS_LIMIT: 'recentProjectsLimit',
  EXPORT_DEFAULT_FORMAT: 'exportDefaultFormat', // 'markdown' | 'json' | 'text' | 'pdf'
} as const

export type PreferenceKeyType = typeof PreferenceKey[keyof typeof PreferenceKey]
