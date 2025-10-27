import { ipcMain } from 'electron'
import { getDbService } from '../../services/db.service'

export function setupDbHandlers() {
  const dbService = getDbService()

  ipcMain.handle('db:query', async (_, sql: string, params?: unknown[]) => {
    try {
      return await dbService.query(sql, params)
    } catch (error) {
      console.error('Database query error:', error)
      throw error
    }
  })

  ipcMain.handle('db:execute', async (_, sql: string, params?: unknown[]) => {
    try {
      return await dbService.execute(sql, params)
    } catch (error) {
      console.error('Database execute error:', error)
      throw error
    }
  })
}
