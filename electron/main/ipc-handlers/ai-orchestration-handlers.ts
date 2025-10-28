import { ipcMain, BrowserWindow } from 'electron'
import { initializeServices } from '../../services'
import { AIOrchestrationServiceWrapper } from '../../services/ai-orchestration.service'
import type {
  RefinementInput,
  RefinementOutput,
  DiscoveryInput,
  PlanningInput,
} from '../../../src/lib/ai/agent-orchestration.service'

export function setupAIOrchestrationHandlers() {
  const { db } = initializeServices()
  const aiService = new AIOrchestrationServiceWrapper(db!)

  // Streaming version of refinement
  ipcMain.handle('ai:refineFeatureRequestStream', async (event, agentId: string, input: RefinementInput) => {
    try {
      const senderWindow = BrowserWindow.fromWebContents(event.sender)

      const result = await aiService.refineFeatureRequestStream(
        agentId,
        input,
        (partialResult: Partial<RefinementOutput>) => {
          // Send partial results to the renderer process
          if (senderWindow && !senderWindow.isDestroyed()) {
            event.sender.send('ai:refineFeatureRequest:stream', partialResult)
          }
        }
      )

      // Send completion signal
      if (senderWindow && !senderWindow.isDestroyed()) {
        event.sender.send('ai:refineFeatureRequest:complete', result)
      }

      return result
    } catch (error) {
      console.error('Error refining feature request:', error)

      // Send error signal
      const senderWindow = BrowserWindow.fromWebContents(event.sender)
      if (senderWindow && !senderWindow.isDestroyed()) {
        event.sender.send('ai:refineFeatureRequest:error', error instanceof Error ? error.message : 'Unknown error')
      }

      throw error
    }
  })

  // Legacy non-streaming version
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
