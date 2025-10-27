import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const apiSettings = sqliteTable('api_settings', {
  id: text('id').primaryKey(),
  provider: text('provider').notNull().unique(), // anthropic, openai, google
  encryptedApiKey: text('encrypted_api_key'),
  isConfigured: integer('is_configured', { mode: 'boolean' })
    .notNull()
    .default(false),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
})
