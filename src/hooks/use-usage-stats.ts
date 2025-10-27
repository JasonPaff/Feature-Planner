import { useState, useEffect } from 'react'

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
 * Hook for fetching usage statistics
 */
export function useUsageStats(startDate?: Date, endDate?: Date) {
  const [summary, setSummary] = useState<UsageStatsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    loadStats()
  }, [startDate, endDate])

  const loadStats = async () => {
    try {
      setLoading(true)
      setError(null)

      const start = startDate || getDefaultStartDate()
      const end = endDate || new Date()

      const stats = await window.electron.usageStats.getSummary(start, end)
      setSummary(stats)
    } catch (err) {
      console.error('Failed to load usage stats:', err)
      setError(err instanceof Error ? err : new Error('Failed to load usage stats'))
    } finally {
      setLoading(false)
    }
  }

  return {
    summary,
    loading,
    error,
    reload: loadStats,
  }
}

/**
 * Get default start date (30 days ago)
 */
function getDefaultStartDate(): Date {
  const date = new Date()
  date.setDate(date.getDate() - 30)
  return date
}
