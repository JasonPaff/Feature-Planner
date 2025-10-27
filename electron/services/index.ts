import Database from 'better-sqlite3'
import { app } from 'electron'
import * as path from 'path'
import * as fs from 'fs'
import { ProjectService } from './project.service'
import { FeaturePlanService } from './feature-plan.service'
import { FileSystemService } from './file-system.service'

let db: Database.Database | null = null
let projectService: ProjectService | null = null
let featurePlanService: FeaturePlanService | null = null
let fileSystemService: FileSystemService | null = null

export function initializeServices() {
  if (!db) {
    // Ensure data directory exists
    const userDataPath = app.getPath('userData')
    const dataDir = path.join(userDataPath, 'data')

    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }

    const dbPath = path.join(dataDir, 'app.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')

    // Initialize services
    projectService = new ProjectService(db)
    featurePlanService = new FeaturePlanService(db)
    fileSystemService = new FileSystemService()

    console.log('Services initialized. Database path:', dbPath)
  }

  return {
    db,
    projectService: projectService!,
    featurePlanService: featurePlanService!,
    fileSystemService: fileSystemService!,
  }
}

export function getProjectService(): ProjectService {
  if (!projectService) {
    initializeServices()
  }
  return projectService!
}

export function getFeaturePlanService(): FeaturePlanService {
  if (!featurePlanService) {
    initializeServices()
  }
  return featurePlanService!
}

export function getFileSystemService(): FileSystemService {
  if (!fileSystemService) {
    fileSystemService = new FileSystemService()
  }
  return fileSystemService
}

export function closeServices() {
  if (db) {
    db.close()
    db = null
    projectService = null
    featurePlanService = null
    fileSystemService = null
  }
}
