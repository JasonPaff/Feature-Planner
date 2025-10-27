import { ipcMain, app } from 'electron'

export function setupAppHandlers() {
  ipcMain.handle('app:getVersion', () => {
    return app.getVersion()
  })

  ipcMain.handle('app:getPath', (_, name: string) => {
    return app.getPath(name as any)
  })
}
