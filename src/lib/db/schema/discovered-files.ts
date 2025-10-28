import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { featurePlans } from './feature-plans'

export const discoveredFiles = sqliteTable('discovered_files', {
  id: text('id').primaryKey(),
  planId: text('plan_id')
    .notNull()
    .references(() => featurePlans.id, { onDelete: 'cascade' }),
  filePath: text('file_path').notNull(),
  absolutePath: text('absolute_path'), // Nullable for backward compatibility
  priority: text('priority').notNull(), // critical, high, medium, low
  role: text('role'), // data model, API endpoint, UI component, etc.
  relevance: text('relevance'), // description of relevance
  currentFunctionality: text('current_functionality'),
  keyExports: text('key_exports'), // JSON array
  integrationPoints: text('integration_points'), // JSON array
  relationshipToFeature: text('relationship_to_feature'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
})
