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

export {}
