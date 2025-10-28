import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // File system operations
  fs: {
    readFile: (path: string) => ipcRenderer.invoke('fs:readFile', path),
    writeFile: (path: string, data: string) =>
      ipcRenderer.invoke('fs:writeFile', path, data),
    readdir: (path: string) => ipcRenderer.invoke('fs:readdir', path),
    stat: (path: string) => ipcRenderer.invoke('fs:stat', path),
    scanDirectory: (path: string, options?: unknown) =>
      ipcRenderer.invoke('fs:scanDirectory', path, options),
    getAllFilesFlat: (path: string, options?: unknown) =>
      ipcRenderer.invoke('fs:getAllFilesFlat', path, options),
  },

  // Dialog operations
  dialog: {
    selectDirectory: () => ipcRenderer.invoke('dialog:selectDirectory'),
    selectFile: () => ipcRenderer.invoke('dialog:selectFile'),
    saveFile: (defaultPath?: string) =>
      ipcRenderer.invoke('dialog:saveFile', defaultPath),
  },

  // Database operations
  db: {
    query: (sql: string, params?: unknown[]) =>
      ipcRenderer.invoke('db:query', sql, params),
    execute: (sql: string, params?: unknown[]) =>
      ipcRenderer.invoke('db:execute', sql, params),
  },

  // Project operations
  project: {
    create: (input: unknown) => ipcRenderer.invoke('project:create', input),
    get: (id: string) => ipcRenderer.invoke('project:get', id),
    getAll: () => ipcRenderer.invoke('project:getAll'),
    update: (id: string, input: unknown) =>
      ipcRenderer.invoke('project:update', id, input),
    delete: (id: string) => ipcRenderer.invoke('project:delete', id),
    addContextFile: (projectId: string, filePath: string, content?: string) =>
      ipcRenderer.invoke('project:addContextFile', projectId, filePath, content),
    getContextFiles: (projectId: string) =>
      ipcRenderer.invoke('project:getContextFiles', projectId),
    removeContextFile: (id: string) =>
      ipcRenderer.invoke('project:removeContextFile', id),
    updateContextFileContent: (id: string, content: string) =>
      ipcRenderer.invoke('project:updateContextFileContent', id, content),
  },

  // Feature Plan operations
  featurePlan: {
    create: (input: unknown) => ipcRenderer.invoke('featurePlan:create', input),
    get: (id: string) => ipcRenderer.invoke('featurePlan:get', id),
    getByProject: (projectId: string) =>
      ipcRenderer.invoke('featurePlan:getByProject', projectId),
    update: (id: string, input: unknown) =>
      ipcRenderer.invoke('featurePlan:update', id, input),
    delete: (id: string) => ipcRenderer.invoke('featurePlan:delete', id),
    createVersion: (planId: string, data: unknown) =>
      ipcRenderer.invoke('featurePlan:createVersion', planId, data),
    getVersions: (planId: string) =>
      ipcRenderer.invoke('featurePlan:getVersions', planId),
    getVersion: (planId: string, versionNumber: number) =>
      ipcRenderer.invoke('featurePlan:getVersion', planId, versionNumber),
    addDiscoveredFile: (input: unknown) =>
      ipcRenderer.invoke('featurePlan:addDiscoveredFile', input),
    getDiscoveredFiles: (planId: string) =>
      ipcRenderer.invoke('featurePlan:getDiscoveredFiles', planId),
    removeDiscoveredFile: (id: string) =>
      ipcRenderer.invoke('featurePlan:removeDiscoveredFile', id),
    clearDiscoveredFiles: (planId: string) =>
      ipcRenderer.invoke('featurePlan:clearDiscoveredFiles', planId),
    addImplementationStep: (input: unknown) =>
      ipcRenderer.invoke('featurePlan:addImplementationStep', input),
    getImplementationSteps: (planId: string) =>
      ipcRenderer.invoke('featurePlan:getImplementationSteps', planId),
    updateImplementationStep: (id: string, input: unknown) =>
      ipcRenderer.invoke('featurePlan:updateImplementationStep', id, input),
    deleteImplementationStep: (id: string) =>
      ipcRenderer.invoke('featurePlan:deleteImplementationStep', id),
    clearImplementationSteps: (planId: string) =>
      ipcRenderer.invoke('featurePlan:clearImplementationSteps', planId),
  },

  // Export operations
  export: {
    exportPlan: (planId: string, format: string, outputPath: string) =>
      ipcRenderer.invoke('export:plan', planId, format, outputPath),
  },

  // App info
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getPath: (name: string) => ipcRenderer.invoke('app:getPath', name),
  },

  // API Key operations
  apiKey: {
    set: (provider: string, apiKey: string) =>
      ipcRenderer.invoke('apiKey:set', provider, apiKey),
    get: (provider: string) => ipcRenderer.invoke('apiKey:get', provider),
    isConfigured: (provider: string) =>
      ipcRenderer.invoke('apiKey:isConfigured', provider),
    getConfiguredProviders: () =>
      ipcRenderer.invoke('apiKey:getConfiguredProviders'),
    getAllSettings: () => ipcRenderer.invoke('apiKey:getAllSettings'),
    delete: (provider: string) => ipcRenderer.invoke('apiKey:delete', provider),
    validate: (provider: string) =>
      ipcRenderer.invoke('apiKey:validate', provider),
    isEncryptionAvailable: () =>
      ipcRenderer.invoke('apiKey:isEncryptionAvailable'),
  },

  // Agent Config operations
  agentConfig: {
    create: (input: unknown) => ipcRenderer.invoke('agentConfig:create', input),
    get: (id: string) => ipcRenderer.invoke('agentConfig:get', id),
    getByStepType: (stepType: string) =>
      ipcRenderer.invoke('agentConfig:getByStepType', stepType),
    getDefault: (stepType: string) =>
      ipcRenderer.invoke('agentConfig:getDefault', stepType),
    getAll: () => ipcRenderer.invoke('agentConfig:getAll'),
    update: (id: string, input: unknown) =>
      ipcRenderer.invoke('agentConfig:update', id, input),
    delete: (id: string) => ipcRenderer.invoke('agentConfig:delete', id),
    setAsDefault: (id: string) =>
      ipcRenderer.invoke('agentConfig:setAsDefault', id),
  },

  // AI Orchestration operations
  ai: {
    refineFeatureRequest: (agentId: string, input: unknown) =>
      ipcRenderer.invoke('ai:refineFeatureRequest', agentId, input),
    refineFeatureRequestStream: (
      agentId: string,
      input: unknown,
      onStream: (data: unknown) => void,
      onComplete: (data: unknown) => void,
      onError: (error: string) => void
    ) => {
      // Set up event listeners
      const streamListener = (_: any, data: unknown) => onStream(data)
      const completeListener = (_: any, data: unknown) => onComplete(data)
      const errorListener = (_: any, error: string) => onError(error)

      ipcRenderer.on('ai:refineFeatureRequest:stream', streamListener)
      ipcRenderer.on('ai:refineFeatureRequest:complete', completeListener)
      ipcRenderer.on('ai:refineFeatureRequest:error', errorListener)

      // Start the streaming process
      const promise = ipcRenderer.invoke('ai:refineFeatureRequestStream', agentId, input)

      // Clean up listeners when complete or error
      promise.finally(() => {
        ipcRenderer.removeListener('ai:refineFeatureRequest:stream', streamListener)
        ipcRenderer.removeListener('ai:refineFeatureRequest:complete', completeListener)
        ipcRenderer.removeListener('ai:refineFeatureRequest:error', errorListener)
      })

      return promise
    },
    discoverFiles: (agentId: string, input: unknown) =>
      ipcRenderer.invoke('ai:discoverFiles', agentId, input),
    generateImplementationPlan: (agentId: string, input: unknown) =>
      ipcRenderer.invoke('ai:generateImplementationPlan', agentId, input),
    testAgent: (agentId: string) => ipcRenderer.invoke('ai:testAgent', agentId),
  },

  // Preferences operations
  preferences: {
    get: <T>(key: string, defaultValue: T) =>
      ipcRenderer.invoke('preferences:get', key, defaultValue),
    getAll: () => ipcRenderer.invoke('preferences:getAll'),
    set: (key: string, value: any) =>
      ipcRenderer.invoke('preferences:set', key, value),
    setMany: (values: Record<string, any>) =>
      ipcRenderer.invoke('preferences:setMany', values),
    delete: (key: string) => ipcRenderer.invoke('preferences:delete', key),
    reset: () => ipcRenderer.invoke('preferences:reset'),
  },

  // Usage Stats operations
  usageStats: {
    record: (data: {
      provider: string
      model: string
      operation: string
      tokensUsed: number
      cost?: number
      durationMs: number
      success?: boolean
      errorMessage?: string
      projectId?: string
      featurePlanId?: string
    }) => ipcRenderer.invoke('usageStats:record', data),
    getSummary: (startDate: Date, endDate: Date) =>
      ipcRenderer.invoke('usageStats:getSummary', startDate.toISOString(), endDate.toISOString()),
    getByProject: (projectId: string) =>
      ipcRenderer.invoke('usageStats:getByProject', projectId),
    getByFeaturePlan: (featurePlanId: string) =>
      ipcRenderer.invoke('usageStats:getByFeaturePlan', featurePlanId),
  },

  // Dashboard operations
  dashboard: {
    getStats: () => ipcRenderer.invoke('dashboard:getStats'),
    getRecentPlans: (limit?: number) => ipcRenderer.invoke('dashboard:getRecentPlans', limit),
    getPlanStatusDistribution: () => ipcRenderer.invoke('dashboard:getPlanStatusDistribution'),
    getComplexityDistribution: () => ipcRenderer.invoke('dashboard:getComplexityDistribution'),
    getPriorityDistribution: () => ipcRenderer.invoke('dashboard:getPriorityDistribution'),
    getFileRoleDistribution: () => ipcRenderer.invoke('dashboard:getFileRoleDistribution'),
    getUsageStatsSummary: () => ipcRenderer.invoke('dashboard:getUsageStatsSummary'),
    getCompletionRate: () => ipcRenderer.invoke('dashboard:getCompletionRate'),
  },
})

// Type definitions for the exposed API
export interface ElectronAPI {
  fs: {
    readFile: (path: string) => Promise<string>
    writeFile: (path: string, data: string) => Promise<void>
    readdir: (path: string) => Promise<string[]>
    stat: (path: string) => Promise<{
      isFile: boolean
      isDirectory: boolean
      size: number
      mtime: Date
    }>
    scanDirectory: (path: string, options?: unknown) => Promise<unknown[]>
    getAllFilesFlat: (path: string, options?: unknown) => Promise<string[]>
  }
  dialog: {
    selectDirectory: () => Promise<string | null>
    selectFile: () => Promise<string | null>
    saveFile: (defaultPath?: string) => Promise<string | null>
  }
  db: {
    query: (sql: string, params?: unknown[]) => Promise<unknown[]>
    execute: (sql: string, params?: unknown[]) => Promise<unknown>
  }
  project: {
    create: (input: unknown) => Promise<unknown>
    get: (id: string) => Promise<unknown>
    getAll: () => Promise<unknown[]>
    update: (id: string, input: unknown) => Promise<unknown>
    delete: (id: string) => Promise<boolean>
    addContextFile: (
      projectId: string,
      filePath: string,
      content?: string
    ) => Promise<unknown>
    getContextFiles: (projectId: string) => Promise<unknown[]>
    removeContextFile: (id: string) => Promise<boolean>
    updateContextFileContent: (id: string, content: string) => Promise<unknown>
  }
  featurePlan: {
    create: (input: unknown) => Promise<unknown>
    get: (id: string) => Promise<unknown>
    getByProject: (projectId: string) => Promise<unknown[]>
    update: (id: string, input: unknown) => Promise<unknown>
    delete: (id: string) => Promise<boolean>
    createVersion: (planId: string, data: unknown) => Promise<unknown>
    getVersions: (planId: string) => Promise<unknown[]>
    getVersion: (planId: string, versionNumber: number) => Promise<unknown>
    addDiscoveredFile: (input: unknown) => Promise<unknown>
    getDiscoveredFiles: (planId: string) => Promise<unknown[]>
    removeDiscoveredFile: (id: string) => Promise<boolean>
    clearDiscoveredFiles: (planId: string) => Promise<boolean>
    addImplementationStep: (input: unknown) => Promise<unknown>
    getImplementationSteps: (planId: string) => Promise<unknown[]>
    updateImplementationStep: (id: string, input: unknown) => Promise<unknown>
    deleteImplementationStep: (id: string) => Promise<boolean>
    clearImplementationSteps: (planId: string) => Promise<boolean>
  }
  export: {
    exportPlan: (
      planId: string,
      format: string,
      outputPath: string
    ) => Promise<void>
  }
  app: {
    getVersion: () => Promise<string>
    getPath: (name: string) => Promise<string>
  }
  apiKey: {
    set: (provider: string, apiKey: string) => Promise<{ success: boolean }>
    get: (provider: string) => Promise<string | null>
    isConfigured: (provider: string) => Promise<boolean>
    getConfiguredProviders: () => Promise<string[]>
    getAllSettings: () => Promise<
      Array<{ provider: string; isConfigured: boolean }>
    >
    delete: (provider: string) => Promise<{ success: boolean }>
    validate: (provider: string) => Promise<boolean>
    isEncryptionAvailable: () => Promise<boolean>
  }
  agentConfig: {
    create: (input: unknown) => Promise<unknown>
    get: (id: string) => Promise<unknown>
    getByStepType: (stepType: string) => Promise<unknown[]>
    getDefault: (stepType: string) => Promise<unknown>
    getAll: () => Promise<unknown[]>
    update: (id: string, input: unknown) => Promise<unknown>
    delete: (id: string) => Promise<boolean>
    setAsDefault: (id: string) => Promise<unknown>
  }
  ai: {
    refineFeatureRequest: (agentId: string, input: unknown) => Promise<unknown>
    refineFeatureRequestStream: (
      agentId: string,
      input: unknown,
      onStream: (data: unknown) => void,
      onComplete: (data: unknown) => void,
      onError: (error: string) => void
    ) => Promise<unknown>
    discoverFiles: (agentId: string, input: unknown) => Promise<unknown>
    generateImplementationPlan: (agentId: string, input: unknown) => Promise<unknown>
    testAgent: (agentId: string) => Promise<boolean>
  }
  preferences: {
    get: <T>(key: string, defaultValue: T) => Promise<T>
    getAll: () => Promise<Record<string, any>>
    set: (key: string, value: any) => Promise<void>
    setMany: (values: Record<string, any>) => Promise<void>
    delete: (key: string) => Promise<void>
    reset: () => Promise<void>
  }
  usageStats: {
    record: (data: {
      provider: string
      model: string
      operation: string
      tokensUsed: number
      cost?: number
      durationMs: number
      success?: boolean
      errorMessage?: string
      projectId?: string
      featurePlanId?: string
    }) => Promise<void>
    getSummary: (startDate: Date, endDate: Date) => Promise<{
      totalRequests: number
      totalTokens: number
      totalCost: number
      avgDurationMs: number
      successRate: number
      byProvider: Record<string, { requests: number; tokens: number; cost: number }>
      byOperation: Record<string, { requests: number; tokens: number; cost: number }>
    }>
    getByProject: (projectId: string) => Promise<unknown[]>
    getByFeaturePlan: (featurePlanId: string) => Promise<unknown[]>
  }
  dashboard: {
    getStats: () => Promise<{
      totalProjects: number
      totalPlans: number
      activePlans: number
      completedPlans: number
      totalSteps: number
      totalFiles: number
    }>
    getRecentPlans: (limit?: number) => Promise<Array<{
      id: string
      name: string
      projectId: string
      projectName: string
      currentStep: number
      isCompleted: boolean
      updatedAt: Date
    }>>
    getPlanStatusDistribution: () => Promise<{
      step1: number
      step2: number
      step3: number
      completed: number
    }>
    getComplexityDistribution: () => Promise<{
      low: number
      medium: number
      high: number
      unknown: number
    }>
    getPriorityDistribution: () => Promise<{
      critical: number
      high: number
      medium: number
      low: number
    }>
    getFileRoleDistribution: () => Promise<Record<string, number>>
    getUsageStatsSummary: () => Promise<{
      totalRequests: number
      totalTokens: number
      totalCost: number
      avgDurationMs: number
      successRate: number
      byProvider: Record<string, { requests: number; tokens: number; cost: number }>
      byOperation: Record<string, { requests: number; tokens: number; cost: number }>
    }>
    getCompletionRate: () => Promise<number>
  }
}

declare global {
  interface Window {
    electron: ElectronAPI
  }
}
