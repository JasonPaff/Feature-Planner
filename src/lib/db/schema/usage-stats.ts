import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/**
 * Usage statistics schema for tracking AI usage
 */
export const usageStats = sqliteTable('usage_stats', {
  id: text('id').primaryKey(),
  provider: text('provider').notNull(), // anthropic, openai, google
  model: text('model').notNull(), // e.g., claude-3-5-sonnet-20241022
  operation: text('operation').notNull(), // refinement, discovery, planning
  tokensUsed: integer('tokens_used').notNull(),
  cost: real('cost'), // estimated cost in USD
  durationMs: integer('duration_ms').notNull(), // operation duration
  success: integer('success', { mode: 'boolean' }).notNull().default(true),
  errorMessage: text('error_message'),
  projectId: text('project_id'),
  featurePlanId: text('feature_plan_id'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
})
