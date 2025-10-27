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
