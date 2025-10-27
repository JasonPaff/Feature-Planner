import { useState, useEffect, useCallback } from 'react'
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectContextFile,
} from '@/lib/repositories/project.repository'

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.electron.project.getAll()
      setProjects(result as Project[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects')
    } finally {
      setLoading(false)
    }
  }, [])

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      setError(null)
      try {
        const project = await window.electron.project.create(input)
        await fetchProjects() // Refresh the list
        return project as Project
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create project'
        setError(message)
        throw new Error(message)
      }
    },
    [fetchProjects]
  )

  const getProject = useCallback(async (id: string) => {
    setError(null)
    try {
      const project = await window.electron.project.get(id)
      return project as Project | null
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch project'
      setError(message)
      throw new Error(message)
    }
  }, [])

  const updateProject = useCallback(
    async (id: string, input: UpdateProjectInput) => {
      setError(null)
      try {
        const project = await window.electron.project.update(id, input)
        await fetchProjects() // Refresh the list
        return project as Project | null
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update project'
        setError(message)
        throw new Error(message)
      }
    },
    [fetchProjects]
  )

  const deleteProject = useCallback(
    async (id: string) => {
      setError(null)
      try {
        const success = await window.electron.project.delete(id)
        if (success) {
          await fetchProjects() // Refresh the list
        }
        return success
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete project'
        setError(message)
        throw new Error(message)
      }
    },
    [fetchProjects]
  )

  const getContextFiles = useCallback(async (projectId: string) => {
    setError(null)
    try {
      const files = await window.electron.project.getContextFiles(projectId)
      return files as ProjectContextFile[]
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch context files'
      setError(message)
      throw new Error(message)
    }
  }, [])

  const addContextFile = useCallback(
    async (projectId: string, filePath: string, content?: string) => {
      setError(null)
      try {
        const file = await window.electron.project.addContextFile(projectId, filePath, content)
        return file as ProjectContextFile
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add context file'
        setError(message)
        throw new Error(message)
      }
    },
    []
  )

  const removeContextFile = useCallback(async (id: string) => {
    setError(null)
    try {
      return await window.electron.project.removeContextFile(id)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove context file'
      setError(message)
      throw new Error(message)
    }
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  return {
    projects,
    loading,
    error,
    fetchProjects,
    createProject,
    getProject,
    updateProject,
    deleteProject,
    getContextFiles,
    addContextFile,
    removeContextFile,
  }
}
