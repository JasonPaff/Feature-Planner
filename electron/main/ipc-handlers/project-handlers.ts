import { ipcMain } from 'electron'
import { getDbService } from '../../services/db.service'
import { ProjectService } from '../../services/project.service'
import type { CreateProjectInput, UpdateProjectInput } from '../../../src/lib/repositories'

export function setupProjectHandlers() {
  const dbService = getDbService()
  const projectService = new ProjectService(dbService.getDatabase())

  // Create project
  ipcMain.handle('project:create', async (_, input: CreateProjectInput) => {
    try {
      return await projectService.createProject(input)
    } catch (error) {
      console.error('Error creating project:', error)
      throw error
    }
  })

  // Get single project
  ipcMain.handle('project:get', async (_, id: string) => {
    try {
      return await projectService.getProject(id)
    } catch (error) {
      console.error('Error getting project:', error)
      throw error
    }
  })

  // Get all projects
  ipcMain.handle('project:getAll', async () => {
    try {
      return await projectService.getAllProjects()
    } catch (error) {
      console.error('Error getting all projects:', error)
      throw error
    }
  })

  // Update project
  ipcMain.handle('project:update', async (_, id: string, input: UpdateProjectInput) => {
    try {
      return await projectService.updateProject(id, input)
    } catch (error) {
      console.error('Error updating project:', error)
      throw error
    }
  })

  // Delete project
  ipcMain.handle('project:delete', async (_, id: string) => {
    try {
      return await projectService.deleteProject(id)
    } catch (error) {
      console.error('Error deleting project:', error)
      throw error
    }
  })

  // Add context file
  ipcMain.handle('project:addContextFile', async (_, projectId: string, filePath: string, content?: string) => {
    try {
      return await projectService.addContextFile(projectId, filePath, content)
    } catch (error) {
      console.error('Error adding context file:', error)
      throw error
    }
  })

  // Get context files
  ipcMain.handle('project:getContextFiles', async (_, projectId: string) => {
    try {
      return await projectService.getContextFiles(projectId)
    } catch (error) {
      console.error('Error getting context files:', error)
      throw error
    }
  })

  // Remove context file
  ipcMain.handle('project:removeContextFile', async (_, id: string) => {
    try {
      return await projectService.removeContextFile(id)
    } catch (error) {
      console.error('Error removing context file:', error)
      throw error
    }
  })

  // Update context file content
  ipcMain.handle('project:updateContextFileContent', async (_, id: string, content: string) => {
    try {
      return await projectService.updateContextFileContent(id, content)
    } catch (error) {
      console.error('Error updating context file content:', error)
      throw error
    }
  })
}
