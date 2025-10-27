import { ipcMain } from 'electron'
import { getDbService } from '../../services/db.service'
import { FeaturePlanService } from '../../services/feature-plan.service'
import type {
  CreateFeaturePlanInput,
  UpdateFeaturePlanInput,
  CreateDiscoveredFileInput,
  CreateImplementationStepInput,
} from '../../../src/lib/repositories'

export function setupFeaturePlanHandlers() {
  const dbService = getDbService()
  const featurePlanService = new FeaturePlanService(dbService.getDatabase())

  // Feature Plan CRUD operations
  ipcMain.handle('featurePlan:create', async (_, input: CreateFeaturePlanInput) => {
    try {
      return await featurePlanService.createPlan(input)
    } catch (error) {
      console.error('Error creating feature plan:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:get', async (_, id: string) => {
    try {
      return await featurePlanService.getPlan(id)
    } catch (error) {
      console.error('Error getting feature plan:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:getByProject', async (_, projectId: string) => {
    try {
      return await featurePlanService.getPlansByProject(projectId)
    } catch (error) {
      console.error('Error getting feature plans by project:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:update', async (_, id: string, input: UpdateFeaturePlanInput) => {
    try {
      return await featurePlanService.updatePlan(id, input)
    } catch (error) {
      console.error('Error updating feature plan:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:delete', async (_, id: string) => {
    try {
      return await featurePlanService.deletePlan(id)
    } catch (error) {
      console.error('Error deleting feature plan:', error)
      throw error
    }
  })

  // Version management
  ipcMain.handle('featurePlan:createVersion', async (_, planId: string, data: unknown) => {
    try {
      return await featurePlanService.createVersion(planId, data)
    } catch (error) {
      console.error('Error creating version:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:getVersions', async (_, planId: string) => {
    try {
      return await featurePlanService.getVersions(planId)
    } catch (error) {
      console.error('Error getting versions:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:getVersion', async (_, planId: string, versionNumber: number) => {
    try {
      return await featurePlanService.getVersion(planId, versionNumber)
    } catch (error) {
      console.error('Error getting version:', error)
      throw error
    }
  })

  // Discovered files
  ipcMain.handle('featurePlan:addDiscoveredFile', async (_, input: CreateDiscoveredFileInput) => {
    try {
      return await featurePlanService.addDiscoveredFile(input)
    } catch (error) {
      console.error('Error adding discovered file:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:getDiscoveredFiles', async (_, planId: string) => {
    try {
      return await featurePlanService.getDiscoveredFiles(planId)
    } catch (error) {
      console.error('Error getting discovered files:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:removeDiscoveredFile', async (_, id: string) => {
    try {
      return await featurePlanService.removeDiscoveredFile(id)
    } catch (error) {
      console.error('Error removing discovered file:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:clearDiscoveredFiles', async (_, planId: string) => {
    try {
      return await featurePlanService.clearDiscoveredFiles(planId)
    } catch (error) {
      console.error('Error clearing discovered files:', error)
      throw error
    }
  })

  // Implementation steps
  ipcMain.handle('featurePlan:addImplementationStep', async (_, input: CreateImplementationStepInput) => {
    try {
      return await featurePlanService.addImplementationStep(input)
    } catch (error) {
      console.error('Error adding implementation step:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:getImplementationSteps', async (_, planId: string) => {
    try {
      return await featurePlanService.getImplementationSteps(planId)
    } catch (error) {
      console.error('Error getting implementation steps:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:updateImplementationStep', async (_, id: string, input: Partial<CreateImplementationStepInput>) => {
    try {
      return await featurePlanService.updateImplementationStep(id, input)
    } catch (error) {
      console.error('Error updating implementation step:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:deleteImplementationStep', async (_, id: string) => {
    try {
      return await featurePlanService.deleteImplementationStep(id)
    } catch (error) {
      console.error('Error deleting implementation step:', error)
      throw error
    }
  })

  ipcMain.handle('featurePlan:clearImplementationSteps', async (_, planId: string) => {
    try {
      return await featurePlanService.clearImplementationSteps(planId)
    } catch (error) {
      console.error('Error clearing implementation steps:', error)
      throw error
    }
  })
}
