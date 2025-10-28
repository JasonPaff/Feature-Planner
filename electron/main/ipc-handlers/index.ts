import { setupFsHandlers } from './fs-handlers'
import { setupDialogHandlers } from './dialog-handlers'
import { setupDbHandlers } from './db-handlers'
import { setupAppHandlers } from './app-handlers'
import { setupProjectHandlers } from './project-handlers'
import { setupFeaturePlanHandlers } from './feature-plan-handlers'
import { setupApiKeyHandlers } from './api-key-handlers'
import { setupAgentConfigHandlers } from './agent-config-handlers'
import { setupAIOrchestrationHandlers } from './ai-orchestration-handlers'
import { setupExportHandlers } from './export-handlers'
import { setupPreferencesHandlers } from './preferences-handlers'
import { setupUsageStatsHandlers } from './usage-stats-handlers'
import { setupDashboardHandlers } from './dashboard-handlers'

export function setupIpcHandlers() {
  setupFsHandlers()
  setupDialogHandlers()
  setupDbHandlers()
  setupAppHandlers()
  setupProjectHandlers()
  setupFeaturePlanHandlers()
  setupApiKeyHandlers()
  setupAgentConfigHandlers()
  setupAIOrchestrationHandlers()
  setupExportHandlers()
  setupPreferencesHandlers()
  setupUsageStatsHandlers()
  setupDashboardHandlers()
}
