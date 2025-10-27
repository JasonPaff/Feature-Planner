import { setupFsHandlers } from './fs-handlers'
import { setupDialogHandlers } from './dialog-handlers'
import { setupDbHandlers } from './db-handlers'
import { setupAppHandlers } from './app-handlers'
import { setupProjectHandlers } from './project-handlers'
import { setupFeaturePlanHandlers } from './feature-plan-handlers'
import { setupApiKeyHandlers } from './api-key-handlers'

export function setupIpcHandlers() {
  setupFsHandlers()
  setupDialogHandlers()
  setupDbHandlers()
  setupAppHandlers()
  setupProjectHandlers()
  setupFeaturePlanHandlers()
  setupApiKeyHandlers()
}
