import { ipcMain } from 'electron'
import { getDbService } from '../../services/db.service'
import { ExportService } from '../../services/export.service'

export function setupExportHandlers() {
  const dbService = getDbService()
  const exportService = new ExportService(dbService.getDatabase())

  ipcMain.handle(
    'export:plan',
    async (_, planId: string, format: string, outputPath: string) => {
      try {
        switch (format.toLowerCase()) {
          case 'markdown':
          case 'md':
            await exportService.exportToMarkdown(planId, outputPath)
            break
          case 'json':
            await exportService.exportToJson(planId, outputPath)
            break
          case 'text':
          case 'txt':
            await exportService.exportToText(planId, outputPath)
            break
          default:
            throw new Error(`Unsupported export format: ${format}`)
        }
      } catch (error) {
        console.error('Error exporting plan:', error)
        throw error
      }
    }
  )
}
