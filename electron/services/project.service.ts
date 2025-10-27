import Database from 'better-sqlite3'
import { ProjectRepository, type CreateProjectInput, type UpdateProjectInput } from '../../src/lib/repositories'

export class ProjectService {
  private repository: ProjectRepository

  constructor(sqlite: Database.Database) {
    this.repository = new ProjectRepository(sqlite)
  }

  async createProject(input: CreateProjectInput) {
    return this.repository.create(input)
  }

  async getProject(id: string) {
    return this.repository.findById(id)
  }

  async getAllProjects() {
    return this.repository.findAll()
  }

  async updateProject(id: string, input: UpdateProjectInput) {
    return this.repository.update(id, input)
  }

  async deleteProject(id: string) {
    return this.repository.delete(id)
  }

  async addContextFile(projectId: string, filePath: string, content?: string) {
    return this.repository.addContextFile(projectId, filePath, content)
  }

  async getContextFiles(projectId: string) {
    return this.repository.getContextFiles(projectId)
  }

  async removeContextFile(id: string) {
    return this.repository.removeContextFile(id)
  }

  async updateContextFileContent(id: string, content: string) {
    return this.repository.updateContextFileContent(id, content)
  }
}
