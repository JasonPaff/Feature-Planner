import { create } from 'zustand'
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectContextFile,
} from '@/lib/repositories/project.repository'

interface ProjectStore {
  projects: Project[]
  loading: boolean
  error: string | null

  // Actions
  fetchProjects: () => Promise<void>
  createProject: (input: CreateProjectInput) => Promise<Project>
  getProject: (id: string) => Promise<Project | null>
  updateProject: (id: string, input: UpdateProjectInput) => Promise<Project | null>
  deleteProject: (id: string) => Promise<boolean>
  getContextFiles: (projectId: string) => Promise<ProjectContextFile[]>
  addContextFile: (projectId: string, filePath: string, content?: string) => Promise<ProjectContextFile>
  removeContextFile: (id: string) => Promise<boolean>
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  loading: false,
  error: null,

  fetchProjects: async () => {
    set({ loading: true, error: null })
    try {
      const result = await window.electron.project.getAll()
      set({ projects: result as Project[], loading: false })
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to fetch projects'
      set({ error, loading: false })
    }
  },

  createProject: async (input: CreateProjectInput) => {
    set({ error: null })
    try {
      const project = await window.electron.project.create(input)
      await get().fetchProjects() // Refresh the list
      return project as Project
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create project'
      set({ error })
      throw new Error(error)
    }
  },

  getProject: async (id: string) => {
    set({ error: null })
    try {
      const project = await window.electron.project.get(id)
      return project as Project | null
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to fetch project'
      set({ error })
      throw new Error(error)
    }
  },

  updateProject: async (id: string, input: UpdateProjectInput) => {
    set({ error: null })
    try {
      const project = await window.electron.project.update(id, input)
      await get().fetchProjects() // Refresh the list
      return project as Project | null
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update project'
      set({ error })
      throw new Error(error)
    }
  },

  deleteProject: async (id: string) => {
    set({ error: null })
    try {
      const success = await window.electron.project.delete(id)
      if (success) {
        await get().fetchProjects() // Refresh the list
      }
      return success
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete project'
      set({ error })
      throw new Error(error)
    }
  },

  getContextFiles: async (projectId: string) => {
    set({ error: null })
    try {
      const files = await window.electron.project.getContextFiles(projectId)
      return files as ProjectContextFile[]
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to fetch context files'
      set({ error })
      throw new Error(error)
    }
  },

  addContextFile: async (projectId: string, filePath: string, content?: string) => {
    set({ error: null })
    try {
      const file = await window.electron.project.addContextFile(projectId, filePath, content)
      return file as ProjectContextFile
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to add context file'
      set({ error })
      throw new Error(error)
    }
  },

  removeContextFile: async (id: string) => {
    set({ error: null })
    try {
      return await window.electron.project.removeContextFile(id)
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to remove context file'
      set({ error })
      throw new Error(error)
    }
  },
}))
