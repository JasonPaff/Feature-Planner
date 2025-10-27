import { ipcMain } from 'electron'
import * as fs from 'fs/promises'
import * as path from 'path'

export function setupFsHandlers() {
  ipcMain.handle('fs:readFile', async (_, filePath: string) => {
    try {
      const content = await fs.readFile(filePath, 'utf-8')
      return content
    } catch (error) {
      console.error('Error reading file:', error)
      throw error
    }
  })

  ipcMain.handle(
    'fs:writeFile',
    async (_, filePath: string, data: string) => {
      try {
        await fs.writeFile(filePath, data, 'utf-8')
      } catch (error) {
        console.error('Error writing file:', error)
        throw error
      }
    }
  )

  ipcMain.handle('fs:readdir', async (_, dirPath: string) => {
    try {
      const files = await fs.readdir(dirPath)
      return files
    } catch (error) {
      console.error('Error reading directory:', error)
      throw error
    }
  })

  ipcMain.handle('fs:stat', async (_, filePath: string) => {
    try {
      const stats = await fs.stat(filePath)
      return {
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        size: stats.size,
        mtime: stats.mtime,
      }
    } catch (error) {
      console.error('Error getting file stats:', error)
      throw error
    }
  })
}
