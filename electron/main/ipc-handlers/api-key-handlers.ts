import { ipcMain } from 'electron'
import { getApiKeyService } from '../../services'

export function setupApiKeyHandlers() {
  const apiKeyService = getApiKeyService()

  // Set API key for a provider
  ipcMain.handle('apiKey:set', async (_, provider: string, apiKey: string) => {
    try {
      await apiKeyService.setApiKey(provider as any, apiKey)
      return { success: true }
    } catch (error) {
      console.error('Error setting API key:', error)
      throw error
    }
  })

  // Get API key for a provider
  ipcMain.handle('apiKey:get', async (_, provider: string) => {
    try {
      const apiKey = await apiKeyService.getApiKey(provider as any)
      return apiKey
    } catch (error) {
      console.error('Error getting API key:', error)
      throw error
    }
  })

  // Check if provider is configured
  ipcMain.handle('apiKey:isConfigured', async (_, provider: string) => {
    try {
      return await apiKeyService.isConfigured(provider as any)
    } catch (error) {
      console.error('Error checking if provider is configured:', error)
      throw error
    }
  })

  // Get all configured providers
  ipcMain.handle('apiKey:getConfiguredProviders', async () => {
    try {
      return await apiKeyService.getConfiguredProviders()
    } catch (error) {
      console.error('Error getting configured providers:', error)
      throw error
    }
  })

  // Get all settings (without actual keys)
  ipcMain.handle('apiKey:getAllSettings', async () => {
    try {
      return await apiKeyService.getAllSettings()
    } catch (error) {
      console.error('Error getting all settings:', error)
      throw error
    }
  })

  // Delete API key
  ipcMain.handle('apiKey:delete', async (_, provider: string) => {
    try {
      await apiKeyService.deleteApiKey(provider as any)
      return { success: true }
    } catch (error) {
      console.error('Error deleting API key:', error)
      throw error
    }
  })

  // Validate API key
  ipcMain.handle('apiKey:validate', async (_, provider: string) => {
    try {
      return await apiKeyService.validateApiKey(provider as any)
    } catch (error) {
      console.error('Error validating API key:', error)
      throw error
    }
  })

  // Check if encryption is available
  ipcMain.handle('apiKey:isEncryptionAvailable', () => {
    try {
      return apiKeyService.isEncryptionAvailable()
    } catch (error) {
      console.error('Error checking encryption availability:', error)
      throw error
    }
  })
}
