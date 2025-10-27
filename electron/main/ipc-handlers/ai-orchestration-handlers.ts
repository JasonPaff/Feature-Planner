import { ipcMain } from 'electron'
import { initializeServices } from '../../services'
import { AIOrchestrationServiceWrapper } from '../../services/ai-orchestration.service'
import type {
  RefinementInput,
  DiscoveryInput,
  PlanningInput,
} from '../../../src/lib/ai/agent-orchestration.service'

export function setupAIOrchestrationHandlers() {
  const { db } = initializeServices()
  const aiService = new AIOrchestrationServiceWrapper(db!)

  ipcMain.handle('ai:refineFeatureRequest', async (_, agentId: string, input: RefinementInput) => {
    try {
      return await aiService.refineFeatureRequest(agentId, input)
    } catch (error) {
      console.error('Error refining feature request:', error)
      throw error
    }
  })

  ipcMain.handle('ai:discoverFiles', async (_, agentId: string, input: DiscoveryInput) => {
    try {
      return await aiService.discoverFiles(agentId, input)
    } catch (error) {
      console.error('Error discovering files:', error)
      throw error
    }
  })

  ipcMain.handle(
    'ai:generateImplementationPlan',
    async (_, agentId: string, input: PlanningInput) => {
      try {
        return await aiService.generateImplementationPlan(agentId, input)
      } catch (error) {
        console.error('Error generating implementation plan:', error)
        throw error
      }
    }
  )

  ipcMain.handle('ai:testAgent', async (_, agentId: string) => {
    try {
      return await aiService.testAgent(agentId)
    } catch (error) {
      console.error('Error testing agent:', error)
      throw error
    }
  })
}
