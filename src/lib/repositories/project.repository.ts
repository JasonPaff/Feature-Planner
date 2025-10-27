import { eq, desc } from 'drizzle-orm'
import type { Database } from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { projects, projectContextFiles } from '../db/schema'
import { nanoid } from 'nanoid'

export interface Project {
  id: string
  name: string
  description: string | null
  rootPath: string
  createdAt: Date
  updatedAt: Date
}

export interface ProjectContextFile {
  id: string
  projectId: string
  filePath: string
  content: string | null
  createdAt: Date
}

export interface CreateProjectInput {
  name: string
  description?: string
  rootPath: string
}

export interface UpdateProjectInput {
  name?: string
  description?: string
  rootPath?: string
}

export class ProjectRepository {
  private db: ReturnType<typeof drizzle>

  constructor(sqlite: Database) {
    this.db = drizzle(sqlite, { schema: { projects, projectContextFiles } })
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const id = nanoid()
    const now = new Date()

    const [project] = await this.db
      .insert(projects)
      .values({
        id,
        name: input.name,
        description: input.description || null,
        rootPath: input.rootPath,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    return project as Project
  }

  async findById(id: string): Promise<Project | null> {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1)

    return (project as Project) || null
  }

  async findAll(): Promise<Project[]> {
    const allProjects = await this.db
      .select()
      .from(projects)
      .orderBy(desc(projects.updatedAt))

    return allProjects as Project[]
  }

  async update(id: string, input: UpdateProjectInput): Promise<Project | null> {
    const now = new Date()

    const [updated] = await this.db
      .update(projects)
      .set({
        ...input,
        updatedAt: now,
      })
      .where(eq(projects.id, id))
      .returning()

    return (updated as Project) || null
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(projects).where(eq(projects.id, id))
    return result.changes > 0
  }

  // Context file management
  async addContextFile(
    projectId: string,
    filePath: string,
    content?: string
  ): Promise<ProjectContextFile> {
    const id = nanoid()
    const now = new Date()

    const [contextFile] = await this.db
      .insert(projectContextFiles)
      .values({
        id,
        projectId,
        filePath,
        content: content || null,
        createdAt: now,
      })
      .returning()

    return contextFile as ProjectContextFile
  }

  async getContextFiles(projectId: string): Promise<ProjectContextFile[]> {
    const files = await this.db
      .select()
      .from(projectContextFiles)
      .where(eq(projectContextFiles.projectId, projectId))

    return files as ProjectContextFile[]
  }

  async removeContextFile(id: string): Promise<boolean> {
    const result = await this.db
      .delete(projectContextFiles)
      .where(eq(projectContextFiles.id, id))
    return result.changes > 0
  }

  async updateContextFileContent(
    id: string,
    content: string
  ): Promise<ProjectContextFile | null> {
    const [updated] = await this.db
      .update(projectContextFiles)
      .set({ content })
      .where(eq(projectContextFiles.id, id))
      .returning()

    return (updated as ProjectContextFile) || null
  }
}
