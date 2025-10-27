import Database from 'better-sqlite3'

export interface UsageStatsInput {
  provider: string
  model: string
  operation: string
  tokensUsed: number
  cost?: number
  durationMs: number
  success?: boolean
  errorMessage?: string
  projectId?: string
  featurePlanId?: string
}

export interface UsageStatsSummary {
  totalRequests: number
  totalTokens: number
  totalCost: number
  avgDurationMs: number
  successRate: number
  byProvider: Record<string, { requests: number; tokens: number; cost: number }>
  byOperation: Record<string, { requests: number; tokens: number; cost: number }>
}

/**
 * Service for tracking AI usage statistics
 */
export class UsageStatsService {
  private db: Database.Database

  constructor(db: Database.Database) {
    this.db = db
  }

  /**
   * Record a new usage event
   */
  record(data: UsageStatsInput): void {
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2)

    this.db
      .prepare(
        `INSERT INTO usage_stats (
          id, provider, model, operation, tokens_used, cost, duration_ms,
          success, error_message, project_id, feature_plan_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch())`
      )
      .run(
        id,
        data.provider,
        data.model,
        data.operation,
        data.tokensUsed,
        data.cost ?? null,
        data.durationMs,
        data.success ?? true ? 1 : 0,
        data.errorMessage ?? null,
        data.projectId ?? null,
        data.featurePlanId ?? null
      )
  }

  /**
   * Get usage stats for a date range
   */
  getByDateRange(startDate: Date, endDate: Date): any[] {
    const startTimestamp = Math.floor(startDate.getTime() / 1000)
    const endTimestamp = Math.floor(endDate.getTime() / 1000)

    return this.db
      .prepare(
        `SELECT * FROM usage_stats
         WHERE created_at >= ? AND created_at <= ?
         ORDER BY created_at DESC`
      )
      .all(startTimestamp, endTimestamp) as any[]
  }

  /**
   * Get usage summary for a date range
   */
  getSummary(startDate: Date, endDate: Date): UsageStatsSummary {
    const stats = this.getByDateRange(startDate, endDate)

    const totalRequests = stats.length
    const successfulRequests = stats.filter((s) => s.success).length

    const summary: UsageStatsSummary = {
      totalRequests,
      totalTokens: stats.reduce((sum, s) => sum + s.tokens_used, 0),
      totalCost: stats.reduce((sum, s) => sum + (s.cost || 0), 0),
      avgDurationMs:
        totalRequests > 0
          ? stats.reduce((sum, s) => sum + s.duration_ms, 0) / totalRequests
          : 0,
      successRate: totalRequests > 0 ? successfulRequests / totalRequests : 0,
      byProvider: {},
      byOperation: {},
    }

    // Group by provider
    for (const stat of stats) {
      if (!summary.byProvider[stat.provider]) {
        summary.byProvider[stat.provider] = { requests: 0, tokens: 0, cost: 0 }
      }
      const providerStats = summary.byProvider[stat.provider]
      if (providerStats) {
        providerStats.requests++
        providerStats.tokens += stat.tokens_used
        providerStats.cost += stat.cost || 0
      }
    }

    // Group by operation
    for (const stat of stats) {
      if (!summary.byOperation[stat.operation]) {
        summary.byOperation[stat.operation] = { requests: 0, tokens: 0, cost: 0 }
      }
      const operationStats = summary.byOperation[stat.operation]
      if (operationStats) {
        operationStats.requests++
        operationStats.tokens += stat.tokens_used
        operationStats.cost += stat.cost || 0
      }
    }

    return summary
  }

  /**
   * Get usage stats for a specific project
   */
  getByProject(projectId: string): any[] {
    return this.db
      .prepare(
        `SELECT * FROM usage_stats
         WHERE project_id = ?
         ORDER BY created_at DESC`
      )
      .all(projectId) as any[]
  }

  /**
   * Get usage stats for a specific feature plan
   */
  getByFeaturePlan(featurePlanId: string): any[] {
    return this.db
      .prepare(
        `SELECT * FROM usage_stats
         WHERE feature_plan_id = ?
         ORDER BY created_at DESC`
      )
      .all(featurePlanId) as any[]
  }
}
