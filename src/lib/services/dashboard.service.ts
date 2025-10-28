import { db } from '../db'
import { featurePlans, discoveredFiles, implementationSteps, projects } from '../db'
import { UsageStatsRepository } from '../repositories/usage-stats.repository'
import { sql, count, eq, desc } from 'drizzle-orm'

export interface DashboardStats {
  totalProjects: number
  totalPlans: number
  activePlans: number
  completedPlans: number
  totalSteps: number
  totalFiles: number
}

export interface RecentPlan {
  id: string
  name: string
  projectId: string
  projectName: string
  currentStep: number
  isCompleted: boolean
  updatedAt: Date
}

export interface PlanStatusDistribution {
  step1: number
  step2: number
  step3: number
  completed: number
}

export interface ComplexityDistribution {
  low: number
  medium: number
  high: number
  unknown: number
}

export interface PriorityDistribution {
  critical: number
  high: number
  medium: number
  low: number
}

export interface FileRoleDistribution {
  [role: string]: number
}

export class DashboardService {
  private usageStatsRepo: UsageStatsRepository

  constructor() {
    this.usageStatsRepo = new UsageStatsRepository()
  }

  /**
   * Get overall dashboard statistics
   */
  async getStats(): Promise<DashboardStats> {
    const [projectCount] = await db.select({ count: count() }).from(projects)
    const [planCount] = await db.select({ count: count() }).from(featurePlans)
    const [activePlanCount] = await db
      .select({ count: count() })
      .from(featurePlans)
      .where(eq(featurePlans.isCompleted, false))
    const [completedPlanCount] = await db
      .select({ count: count() })
      .from(featurePlans)
      .where(eq(featurePlans.isCompleted, true))
    const [stepCount] = await db.select({ count: count() }).from(implementationSteps)
    const [fileCount] = await db.select({ count: count() }).from(discoveredFiles)

    return {
      totalProjects: projectCount?.count || 0,
      totalPlans: planCount?.count || 0,
      activePlans: activePlanCount?.count || 0,
      completedPlans: completedPlanCount?.count || 0,
      totalSteps: stepCount?.count || 0,
      totalFiles: fileCount?.count || 0,
    }
  }

  /**
   * Get recent plans with project information
   */
  async getRecentPlans(limit: number = 5): Promise<RecentPlan[]> {
    const plans = await db
      .select({
        id: featurePlans.id,
        name: featurePlans.name,
        projectId: featurePlans.projectId,
        projectName: projects.name,
        currentStep: featurePlans.currentStep,
        isCompleted: featurePlans.isCompleted,
        updatedAt: featurePlans.updatedAt,
      })
      .from(featurePlans)
      .leftJoin(projects, eq(featurePlans.projectId, projects.id))
      .orderBy(desc(featurePlans.updatedAt))
      .limit(limit)

    return plans.map((p) => ({
      id: p.id,
      name: p.name,
      projectId: p.projectId,
      projectName: p.projectName || 'Unknown Project',
      currentStep: p.currentStep,
      isCompleted: p.isCompleted,
      updatedAt: p.updatedAt,
    }))
  }

  /**
   * Get plan status distribution
   */
  async getPlanStatusDistribution(): Promise<PlanStatusDistribution> {
    const allPlans = await db
      .select({
        currentStep: featurePlans.currentStep,
        isCompleted: featurePlans.isCompleted,
      })
      .from(featurePlans)

    const distribution: PlanStatusDistribution = {
      step1: 0,
      step2: 0,
      step3: 0,
      completed: 0,
    }

    for (const plan of allPlans) {
      if (plan.isCompleted) {
        distribution.completed++
      } else {
        switch (plan.currentStep) {
          case 1:
            distribution.step1++
            break
          case 2:
            distribution.step2++
            break
          case 3:
            distribution.step3++
            break
        }
      }
    }

    return distribution
  }

  /**
   * Get implementation steps complexity distribution
   */
  async getComplexityDistribution(): Promise<ComplexityDistribution> {
    const allSteps = await db
      .select({
        complexity: implementationSteps.complexity,
      })
      .from(implementationSteps)

    const distribution: ComplexityDistribution = {
      low: 0,
      medium: 0,
      high: 0,
      unknown: 0,
    }

    for (const step of allSteps) {
      switch (step.complexity?.toLowerCase()) {
        case 'low':
          distribution.low++
          break
        case 'medium':
          distribution.medium++
          break
        case 'high':
          distribution.high++
          break
        default:
          distribution.unknown++
      }
    }

    return distribution
  }

  /**
   * Get discovered files priority distribution
   */
  async getPriorityDistribution(): Promise<PriorityDistribution> {
    const allFiles = await db
      .select({
        priority: discoveredFiles.priority,
      })
      .from(discoveredFiles)

    const distribution: PriorityDistribution = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    }

    for (const file of allFiles) {
      switch (file.priority?.toLowerCase()) {
        case 'critical':
          distribution.critical++
          break
        case 'high':
          distribution.high++
          break
        case 'medium':
          distribution.medium++
          break
        case 'low':
          distribution.low++
          break
      }
    }

    return distribution
  }

  /**
   * Get file role distribution
   */
  async getFileRoleDistribution(): Promise<FileRoleDistribution> {
    const allFiles = await db
      .select({
        role: discoveredFiles.role,
      })
      .from(discoveredFiles)

    const distribution: FileRoleDistribution = {}

    for (const file of allFiles) {
      const role = file.role || 'Unknown'
      distribution[role] = (distribution[role] || 0) + 1
    }

    return distribution
  }

  /**
   * Get usage stats summary for the last 30 days
   */
  async getUsageStatsSummary() {
    try {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      return await this.usageStatsRepo.getSummary(thirtyDaysAgo, new Date())
    } catch (error) {
      // If usage_stats table doesn't exist yet, return null
      console.warn('Failed to get usage stats summary:', error)
      return null
    }
  }

  /**
   * Get completion rate
   */
  async getCompletionRate(): Promise<number> {
    const [total] = await db.select({ count: count() }).from(featurePlans)
    const [completed] = await db
      .select({ count: count() })
      .from(featurePlans)
      .where(eq(featurePlans.isCompleted, true))

    const totalCount = total?.count || 0
    const completedCount = completed?.count || 0

    if (totalCount === 0) return 0
    return Math.round((completedCount / totalCount) * 100)
  }
}
