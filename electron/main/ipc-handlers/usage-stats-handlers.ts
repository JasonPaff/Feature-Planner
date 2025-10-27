import { ipcMain } from 'electron'
import { getUsageStatsService } from '../../services'
import type { UsageStatsInput } from '../../services/usage-stats.service'

export function setupUsageStatsHandlers() {
  const usageStatsService = getUsageStatsService()

  // Record usage event
  ipcMain.handle('usageStats:record', async (_, data: UsageStatsInput) => {
    try {
      usageStatsService.record(data)
    } catch (error) {
      console.error('Error recording usage stats:', error)
      throw error
    }
  })

  // Get usage summary for date range
  ipcMain.handle('usageStats:getSummary', async (_, startDate: string, endDate: string) => {
    try {
      const start = new Date(startDate)
      const end = new Date(endDate)
      return usageStatsService.getSummary(start, end)
    } catch (error) {
      console.error('Error getting usage summary:', error)
      throw error
    }
  })

  // Get usage stats by project
  ipcMain.handle('usageStats:getByProject', async (_, projectId: string) => {
    try {
      return usageStatsService.getByProject(projectId)
    } catch (error) {
      console.error('Error getting usage stats by project:', error)
      throw error
    }
  })

  // Get usage stats by feature plan
  ipcMain.handle('usageStats:getByFeaturePlan', async (_, featurePlanId: string) => {
    try {
      return usageStatsService.getByFeaturePlan(featurePlanId)
    } catch (error) {
      console.error('Error getting usage stats by feature plan:', error)
      throw error
    }
  })
}
