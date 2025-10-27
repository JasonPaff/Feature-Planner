import { setupFsHandlers } from './fs-handlers'
import { setupDialogHandlers } from './dialog-handlers'
import { setupDbHandlers } from './db-handlers'
import { setupAppHandlers } from './app-handlers'

export function setupIpcHandlers() {
  setupFsHandlers()
  setupDialogHandlers()
  setupDbHandlers()
  setupAppHandlers()
}
