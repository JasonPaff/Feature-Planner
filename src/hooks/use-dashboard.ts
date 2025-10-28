import { useState, useEffect, useCallback } from 'react'

export interface DashboardData {
  stats: {
    totalProjects: number
    totalPlans: number
    activePlans: number
    completionRate: number
  }
  recentPlans: Array<{
    id: string
    name: string
    projectId: string
    projectName: string
    currentStep: number
    isCompleted: boolean
    updatedAt: Date
  }>
  planStatusDistribution: {
    step1: number
    step2: number
    step3: number
    completed: number
  }
  complexityDistribution: {
    low: number
    medium: number
    high: number
    unknown: number
  }
  priorityDistribution: {
    critical: number
    high: number
    medium: number
    low: number
  }
  fileRoleDistribution: Record<string, number>
  usageStatsSummary: {
    totalRequests: number
    totalTokens: number
    totalCost: number
    avgDurationMs: number
    successRate: number
    byProvider: Record<string, { requests: number; tokens: number; cost: number }>
    byOperation: Record<string, { requests: number; tokens: number; cost: number }>
  } | null
  totalFiles: number
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Fetch all dashboard data in parallel
      const [
        stats,
        completionRate,
        recentPlans,
        planStatusDistribution,
        complexityDistribution,
        priorityDistribution,
        fileRoleDistribution,
        usageStatsSummary,
      ] = await Promise.all([
        window.electron.dashboard.getStats(),
        window.electron.dashboard.getCompletionRate(),
        window.electron.dashboard.getRecentPlans(5),
        window.electron.dashboard.getPlanStatusDistribution(),
        window.electron.dashboard.getComplexityDistribution(),
        window.electron.dashboard.getPriorityDistribution(),
        window.electron.dashboard.getFileRoleDistribution(),
        window.electron.dashboard.getUsageStatsSummary(),
      ])

      setData({
        stats: {
          totalProjects: stats.totalProjects,
          totalPlans: stats.totalPlans,
          activePlans: stats.activePlans,
          completionRate,
        },
        recentPlans: recentPlans.map((plan) => ({
          ...plan,
          updatedAt: new Date(plan.updatedAt),
        })),
        planStatusDistribution,
        complexityDistribution,
        priorityDistribution,
        fileRoleDistribution,
        usageStatsSummary,
        totalFiles: stats.totalFiles,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch dashboard data'
      setError(message)
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  return {
    data,
    loading,
    error,
    refetch: fetchDashboardData,
  }
}
