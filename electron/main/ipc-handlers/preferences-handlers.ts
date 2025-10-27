import { ipcMain } from 'electron'
import { getPreferencesService } from '../../services'

export function setupPreferencesHandlers() {
  const preferencesService = getPreferencesService()

  // Get a preference value with default
  ipcMain.handle('preferences:get', async (_, key: string, defaultValue: any) => {
    try {
      return preferencesService.getWithDefault(key, defaultValue)
    } catch (error) {
      console.error('Error getting preference:', error)
      return defaultValue
    }
  })

  // Get all preferences
  ipcMain.handle('preferences:getAll', async () => {
    try {
      return preferencesService.getAll()
    } catch (error) {
      console.error('Error getting all preferences:', error)
      return {}
    }
  })

  // Set a preference
  ipcMain.handle('preferences:set', async (_, key: string, value: any) => {
    try {
      preferencesService.set(key, value)
    } catch (error) {
      console.error('Error setting preference:', error)
      throw error
    }
  })

  // Set multiple preferences
  ipcMain.handle('preferences:setMany', async (_, values: Record<string, any>) => {
    try {
      preferencesService.setMany(values)
    } catch (error) {
      console.error('Error setting multiple preferences:', error)
      throw error
    }
  })

  // Delete a preference
  ipcMain.handle('preferences:delete', async (_, key: string) => {
    try {
      preferencesService.delete(key)
    } catch (error) {
      console.error('Error deleting preference:', error)
      throw error
    }
  })

  // Reset all preferences
  ipcMain.handle('preferences:reset', async () => {
    try {
      preferencesService.reset()
    } catch (error) {
      console.error('Error resetting preferences:', error)
      throw error
    }
  })
}
