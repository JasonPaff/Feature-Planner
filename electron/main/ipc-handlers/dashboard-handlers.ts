import { ipcMain } from 'electron'
import * as dashboardService from '../../services/dashboard.service'

export function setupDashboardHandlers() {
  ipcMain.handle('dashboard:getStats', async () => {
    try {
      return await dashboardService.getDashboardStats()
    } catch (error) {
      console.error('Failed to get dashboard stats:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getRecentPlans', async (_, limit?: number) => {
    try {
      return await dashboardService.getRecentPlans(limit)
    } catch (error) {
      console.error('Failed to get recent plans:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getPlanStatusDistribution', async () => {
    try {
      return await dashboardService.getPlanStatusDistribution()
    } catch (error) {
      console.error('Failed to get plan status distribution:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getComplexityDistribution', async () => {
    try {
      return await dashboardService.getComplexityDistribution()
    } catch (error) {
      console.error('Failed to get complexity distribution:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getPriorityDistribution', async () => {
    try {
      return await dashboardService.getPriorityDistribution()
    } catch (error) {
      console.error('Failed to get priority distribution:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getFileRoleDistribution', async () => {
    try {
      return await dashboardService.getFileRoleDistribution()
    } catch (error) {
      console.error('Failed to get file role distribution:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getUsageStatsSummary', async () => {
    try {
      return await dashboardService.getUsageStatsSummary()
    } catch (error) {
      console.error('Failed to get usage stats summary:', error)
      throw error
    }
  })

  ipcMain.handle('dashboard:getCompletionRate', async () => {
    try {
      return await dashboardService.getCompletionRate()
    } catch (error) {
      console.error('Failed to get completion rate:', error)
      throw error
    }
  })
}
