import { and, eq, gte, lte, desc, sql } from 'drizzle-orm'
import { db } from '../db'
import { usageStats } from '@/lib/db'
import { ulid } from 'ulid'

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

export class UsageStatsRepository {
  /**
   * Record a new usage event
   */
  async record(data: UsageStatsInput): Promise<void> {
    await db.insert(usageStats).values({
      id: ulid(),
      provider: data.provider,
      model: data.model,
      operation: data.operation,
      tokensUsed: data.tokensUsed,
      cost: data.cost,
      durationMs: data.durationMs,
      success: data.success ?? true,
      errorMessage: data.errorMessage,
      projectId: data.projectId,
      featurePlanId: data.featurePlanId,
    })
  }

  /**
   * Get usage stats for a date range
   */
  async getByDateRange(startDate: Date, endDate: Date): Promise<typeof usageStats.$inferSelect[]> {
    return db
      .select()
      .from(usageStats)
      .where(
        and(
          gte(usageStats.createdAt, startDate),
          lte(usageStats.createdAt, endDate)
        )
      )
      .orderBy(desc(usageStats.createdAt))
  }

  /**
   * Get usage summary for a date range
   */
  async getSummary(startDate: Date, endDate: Date): Promise<UsageStatsSummary> {
    const stats = await this.getByDateRange(startDate, endDate)

    const totalRequests = stats.length
    const successfulRequests = stats.filter(s => s.success).length

    const summary: UsageStatsSummary = {
      totalRequests,
      totalTokens: stats.reduce((sum, s) => sum + s.tokensUsed, 0),
      totalCost: stats.reduce((sum, s) => sum + (s.cost || 0), 0),
      avgDurationMs: totalRequests > 0
        ? stats.reduce((sum, s) => sum + s.durationMs, 0) / totalRequests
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
        providerStats.tokens += stat.tokensUsed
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
        operationStats.tokens += stat.tokensUsed
        operationStats.cost += stat.cost || 0
      }
    }

    return summary
  }

  /**
   * Get usage stats for a specific project
   */
  async getByProject(projectId: string): Promise<typeof usageStats.$inferSelect[]> {
    return db
      .select()
      .from(usageStats)
      .where(eq(usageStats.projectId, projectId))
      .orderBy(desc(usageStats.createdAt))
  }

  /**
   * Get usage stats for a specific feature plan
   */
  async getByFeaturePlan(featurePlanId: string): Promise<typeof usageStats.$inferSelect[]> {
    return db
      .select()
      .from(usageStats)
      .where(eq(usageStats.featurePlanId, featurePlanId))
      .orderBy(desc(usageStats.createdAt))
  }

  /**
   * Delete old usage stats (for data retention policies)
   */
  async deleteOlderThan(date: Date): Promise<void> {
    await db.delete(usageStats).where(lte(usageStats.createdAt, date))
  }

  /**
   * Get total count of usage records
   */
  async getCount(): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(usageStats)
    return result[0]?.count || 0
  }
}
