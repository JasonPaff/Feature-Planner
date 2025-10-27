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
}

declare global {
  interface Window {
    electron: ElectronAPI
  }
}

export {}
