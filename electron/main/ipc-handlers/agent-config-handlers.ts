import { ipcMain } from 'electron'
import { getAgentConfigService } from '../../services'
import type {
  CreateAgentConfigInput,
  UpdateAgentConfigInput,
} from '../../../src/lib/repositories/agent-config.repository'

export function setupAgentConfigHandlers() {
  const agentConfigService = getAgentConfigService()

  ipcMain.handle('agentConfig:create', async (_, input: CreateAgentConfigInput) => {
    try {
      return await agentConfigService.createConfig(input)
    } catch (error) {
      console.error('Error creating agent config:', error)
      throw error
    }
  })

  ipcMain.handle('agentConfig:get', async (_, id: string) => {
    try {
      return await agentConfigService.getConfig(id)
    } catch (error) {
      console.error('Error getting agent config:', error)
      throw error
    }
  })

  ipcMain.handle(
    'agentConfig:getByStepType',
    async (_, stepType: 'refinement' | 'discovery' | 'planning') => {
      try {
        return await agentConfigService.getConfigsByStepType(stepType)
      } catch (error) {
        console.error('Error getting agent configs by step type:', error)
        throw error
      }
    }
  )

  ipcMain.handle(
    'agentConfig:getDefault',
    async (_, stepType: 'refinement' | 'discovery' | 'planning') => {
      try {
        return await agentConfigService.getDefaultConfig(stepType)
      } catch (error) {
        console.error('Error getting default agent config:', error)
        throw error
      }
    }
  )

  ipcMain.handle('agentConfig:getAll', async () => {
    try {
      return await agentConfigService.getAllConfigs()
    } catch (error) {
      console.error('Error getting all agent configs:', error)
      throw error
    }
  })

  ipcMain.handle('agentConfig:update', async (_, id: string, input: UpdateAgentConfigInput) => {
    try {
      return await agentConfigService.updateConfig(id, input)
    } catch (error) {
      console.error('Error updating agent config:', error)
      throw error
    }
  })

  ipcMain.handle('agentConfig:delete', async (_, id: string) => {
    try {
      return await agentConfigService.deleteConfig(id)
    } catch (error) {
      console.error('Error deleting agent config:', error)
      throw error
    }
  })

  ipcMain.handle('agentConfig:setAsDefault', async (_, id: string) => {
    try {
      return await agentConfigService.setAsDefault(id)
    } catch (error) {
      console.error('Error setting agent config as default:', error)
      throw error
    }
  })
}
