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
    discoverFiles: (agentId: string, input: unknown) => Promise<unknown>
    generateImplementationPlan: (agentId: string, input: unknown) => Promise<unknown>
    testAgent: (agentId: string) => Promise<boolean>
  }
}

declare global {
  interface Window {
    electron: ElectronAPI
  }
}

export {}
