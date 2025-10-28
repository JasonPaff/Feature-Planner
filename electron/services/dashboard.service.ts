import { getDb } from './db.service'
import { DashboardService as LibDashboardService } from '../../src/lib/services/dashboard.service'

let dashboardService: LibDashboardService | null = null

export function getDashboardService(): LibDashboardService {
  if (!dashboardService) {
    dashboardService = new LibDashboardService()
  }
  return dashboardService
}

export async function getDashboardStats() {
  const service = getDashboardService()
  return await service.getStats()
}

export async function getRecentPlans(limit: number = 5) {
  const service = getDashboardService()
  return await service.getRecentPlans(limit)
}

export async function getPlanStatusDistribution() {
  const service = getDashboardService()
  return await service.getPlanStatusDistribution()
}

export async function getComplexityDistribution() {
  const service = getDashboardService()
  return await service.getComplexityDistribution()
}

export async function getPriorityDistribution() {
  const service = getDashboardService()
  return await service.getPriorityDistribution()
}

export async function getFileRoleDistribution() {
  const service = getDashboardService()
  return await service.getFileRoleDistribution()
}

export async function getUsageStatsSummary() {
  const service = getDashboardService()
  return await service.getUsageStatsSummary()
}

export async function getCompletionRate() {
  const service = getDashboardService()
  return await service.getCompletionRate()
}
