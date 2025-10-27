import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { featurePlans } from './feature-plans'

export const implementationSteps = sqliteTable('implementation_steps', {
  id: text('id').primaryKey(),
  planId: text('plan_id')
    .notNull()
    .references(() => featurePlans.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  detailedInstructions: text('detailed_instructions').notNull(),
  affectedFiles: text('affected_files').notNull(), // JSON array of {path, action, changes}
  successCriteria: text('success_criteria'), // JSON array
  qualityGates: text('quality_gates'), // JSON array
  dependencies: text('dependencies'), // JSON array of step IDs
  estimatedTime: text('estimated_time'),
  complexity: text('complexity'), // low, medium, high
  confidence: text('confidence'), // low, medium, high
  considerations: text('considerations'), // JSON array
  assumptions: text('assumptions'), // JSON array
  warnings: text('warnings'), // JSON array
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
})
