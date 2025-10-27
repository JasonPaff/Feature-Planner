# API & Service Layer Specifications

## Document Information
- **Project Name**: Feature Planning Assistant
- **Version**: 1.0.0
- **Last Updated**: 2025-10-26
- **Document Type**: Service Layer Architecture

---

## 1. Service Architecture Overview

### 1.1 Service Layer Principles

1. **Single Responsibility**: Each service handles one domain
2. **Dependency Injection**: Services receive dependencies via constructor
3. **Interface-Based**: Services implement well-defined interfaces
4. **Error Handling**: Consistent error handling patterns
5. **Testability**: Services are easily testable with mocks

### 1.2 Service Dependencies

```
┌─────────────────────────────────────────────────┐
│             Application Services                │
├─────────────────────────────────────────────────┤
│                                                 │
│  ProjectService ──────────┐                     │
│                           │                     │
│  FeaturePlanService ──────┼──> Repository Layer │
│                           │                     │
│  AgentOrchestrationService─┤                    │
│         │                 │                     │
│         ├──> AIService    │                     │
│         │                 │                     │
│  FileDiscoveryService ────┤                     │
│         │                 │                     │
│         ├──> FSService    │                     │
│                           │                     │
│  ExportService ───────────┤                     │
│                           │                     │
│  VersionControlService ───┘                     │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 2. Core Services

### 2.1 ProjectService

**Purpose**: Manage project lifecycle, settings, and context files

#### Interface Definition

```typescript
// services/project-service.interface.ts
import type { Project, ProjectContextFile } from '@/lib/db/schema'
import type { CreateProjectDTO, UpdateProjectDTO } from '@/types/dtos'

export interface IProjectService {
  // CRUD operations
  createProject(data: CreateProjectDTO): Promise<Project>
  getProject(id: string): Promise<Project | null>
  getProjectWithDetails(id: string): Promise<ProjectWithPlans>
  updateProject(id: string, data: UpdateProjectDTO): Promise<Project>
  deleteProject(id: string): Promise<void>
  listProjects(): Promise<Project[]>

  // Context file management
  setContextFiles(projectId: string, filePaths: string[]): Promise<void>
  getContextFiles(projectId: string): Promise<ProjectContextFile[]>
  addContextFile(projectId: string, filePath: string): Promise<ProjectContextFile>
  removeContextFile(projectId: string, fileId: string): Promise<void>

  // Validation
  validateProjectPath(path: string): Promise<boolean>
  isGitRepository(path: string): Promise<boolean>

  // Context gathering
  getProjectContext(projectId: string): Promise<ProjectContext>
}

export interface ProjectContext {
  project: Project
  contextFiles: Array<{
    file: ProjectContextFile
    content: string
  }>
  fileTree?: string // Optional file tree representation
  stats: {
    totalFiles: number
    totalDirectories: number
  }
}
```

#### Implementation

```typescript
// services/project-service.ts
import { injectable, inject } from 'tsyringe'
import type { IProjectRepository } from '@/repositories/project-repository.interface'
import type { IFileSystemService } from './file-system-service.interface'
import { ValidationError, FileSystemError } from '@/lib/errors'

@injectable()
export class ProjectService implements IProjectService {
  constructor(
    @inject('ProjectRepository') private projectRepo: IProjectRepository,
    @inject('FileSystemService') private fsService: IFileSystemService
  ) {}

  async createProject(data: CreateProjectDTO): Promise<Project> {
    // Validate path
    const isValid = await this.validateProjectPath(data.rootPath)
    if (!isValid) {
      throw new ValidationError('Invalid project path', {
        path: data.rootPath
      })
    }

    // Create project
    const project = await this.projectRepo.create({
      name: data.name,
      description: data.description,
      rootPath: data.rootPath
    })

    // Add context files if provided
    if (data.contextFilePaths && data.contextFilePaths.length > 0) {
      await this.setContextFiles(project.id, data.contextFilePaths)
    }

    return project
  }

  async getProject(id: string): Promise<Project | null> {
    return this.projectRepo.findById(id)
  }

  async getProjectWithDetails(id: string): Promise<ProjectWithPlans> {
    const project = await this.projectRepo.findByIdWithRelations(id)
    if (!project) {
      throw new ValidationError('Project not found', { id })
    }
    return project
  }

  async updateProject(id: string, data: UpdateProjectDTO): Promise<Project> {
    // Validate new path if provided
    if (data.rootPath) {
      const isValid = await this.validateProjectPath(data.rootPath)
      if (!isValid) {
        throw new ValidationError('Invalid project path', {
          path: data.rootPath
        })
      }
    }

    return this.projectRepo.update(id, data)
  }

  async deleteProject(id: string): Promise<void> {
    await this.projectRepo.delete(id)
  }

  async listProjects(): Promise<Project[]> {
    return this.projectRepo.findAll()
  }

  async setContextFiles(
    projectId: string,
    filePaths: string[]
  ): Promise<void> {
    // Remove existing context files
    await this.projectRepo.clearContextFiles(projectId)

    // Add new context files
    const project = await this.getProject(projectId)
    if (!project) {
      throw new ValidationError('Project not found')
    }

    for (const filePath of filePaths) {
      const absolutePath = this.fsService.resolve(project.rootPath, filePath)
      const exists = await this.fsService.exists(absolutePath)

      if (!exists) {
        console.warn(`Context file not found: ${filePath}`)
        continue
      }

      await this.projectRepo.addContextFile({
        projectId,
        filePath,
        fileType: this.detectFileType(filePath),
        displayName: this.fsService.basename(filePath)
      })
    }
  }

  async getContextFiles(projectId: string): Promise<ProjectContextFile[]> {
    return this.projectRepo.getContextFiles(projectId)
  }

  async addContextFile(
    projectId: string,
    filePath: string
  ): Promise<ProjectContextFile> {
    const project = await this.getProject(projectId)
    if (!project) {
      throw new ValidationError('Project not found')
    }

    const absolutePath = this.fsService.resolve(project.rootPath, filePath)
    const exists = await this.fsService.exists(absolutePath)

    if (!exists) {
      throw new FileSystemError('File not found', { filePath })
    }

    return this.projectRepo.addContextFile({
      projectId,
      filePath,
      fileType: this.detectFileType(filePath),
      displayName: this.fsService.basename(filePath)
    })
  }

  async removeContextFile(projectId: string, fileId: string): Promise<void> {
    await this.projectRepo.removeContextFile(fileId)
  }

  async validateProjectPath(path: string): Promise<boolean> {
    try {
      const exists = await this.fsService.exists(path)
      if (!exists) return false

      const isDirectory = await this.fsService.isDirectory(path)
      return isDirectory
    } catch (error) {
      return false
    }
  }

  async isGitRepository(path: string): Promise<boolean> {
    const gitPath = this.fsService.join(path, '.git')
    return this.fsService.exists(gitPath)
  }

  async getProjectContext(projectId: string): Promise<ProjectContext> {
    const project = await this.getProject(projectId)
    if (!project) {
      throw new ValidationError('Project not found')
    }

    const contextFiles = await this.getContextFiles(projectId)

    const filesWithContent = await Promise.all(
      contextFiles.map(async (file) => {
        const absolutePath = this.fsService.resolve(
          project.rootPath,
          file.filePath
        )
        const content = await this.fsService.readFile(absolutePath)
        return { file, content }
      })
    )

    const stats = await this.fsService.getDirectoryStats(project.rootPath)

    return {
      project,
      contextFiles: filesWithContent,
      stats
    }
  }

  private detectFileType(filePath: string): string {
    const fileName = filePath.toLowerCase()
    if (fileName.includes('readme')) return 'readme'
    if (fileName.includes('package.json')) return 'package_json'
    if (fileName.includes('tsconfig') || fileName.includes('jsconfig')) {
      return 'config'
    }
    return 'other'
  }
}
```

---

### 2.2 FeaturePlanService

**Purpose**: Manage feature plan lifecycle and workflow progression

#### Interface Definition

```typescript
// services/feature-plan-service.interface.ts
import type { FeaturePlan, FeaturePlanWithDetails } from '@/lib/db/schema'
import type {
  CreateFeaturePlanDTO,
  UpdateFeaturePlanDTO
} from '@/types/dtos'

export interface IFeaturePlanService {
  // CRUD operations
  createPlan(data: CreateFeaturePlanDTO): Promise<FeaturePlan>
  getPlan(id: string): Promise<FeaturePlan | null>
  getPlanWithDetails(id: string): Promise<FeaturePlanWithDetails>
  getCompletePlan(id: string): Promise<CompletePlan>
  updatePlan(id: string, data: UpdateFeaturePlanDTO): Promise<FeaturePlan>
  deletePlan(id: string): Promise<void>
  listPlans(projectId: string): Promise<FeaturePlan[]>

  // Workflow management
  advanceToStep(planId: string, step: number): Promise<void>
  completeStep(planId: string, step: number): Promise<void>
  getCurrentStep(planId: string): Promise<number>
  canAdvanceToStep(planId: string, targetStep: number): Promise<boolean>

  // Feature request management
  saveRefinedRequest(planId: string, refinedRequest: string): Promise<void>
  setRefinementAgent(planId: string, agentConfigId: string): Promise<void>
  setFileDiscoveryAgent(planId: string, agentConfigId: string): Promise<void>
  setImplementationAgent(planId: string, agentConfigId: string): Promise<void>

  // Completion
  completePlan(planId: string): Promise<void>
  reopenPlan(planId: string): Promise<void>
}
```

#### Implementation

```typescript
// services/feature-plan-service.ts
import { injectable, inject } from 'tsyringe'
import type { IFeaturePlanRepository } from '@/repositories/feature-plan-repository.interface'
import { ValidationError } from '@/lib/errors'

@injectable()
export class FeaturePlanService implements IFeaturePlanService {
  constructor(
    @inject('FeaturePlanRepository') private planRepo: IFeaturePlanRepository
  ) {}

  async createPlan(data: CreateFeaturePlanDTO): Promise<FeaturePlan> {
    return this.planRepo.create({
      ...data,
      currentStep: 1,
      isCompleted: false
    })
  }

  async getPlan(id: string): Promise<FeaturePlan | null> {
    return this.planRepo.findById(id)
  }

  async getPlanWithDetails(id: string): Promise<FeaturePlanWithDetails> {
    const plan = await this.planRepo.findByIdWithRelations(id)
    if (!plan) {
      throw new ValidationError('Plan not found', { id })
    }
    return plan
  }

  async getCompletePlan(id: string): Promise<CompletePlan> {
    const plan = await this.planRepo.findByIdWithAllRelations(id)
    if (!plan) {
      throw new ValidationError('Plan not found', { id })
    }
    return plan
  }

  async updatePlan(
    id: string,
    data: UpdateFeaturePlanDTO
  ): Promise<FeaturePlan> {
    return this.planRepo.update(id, data)
  }

  async deletePlan(id: string): Promise<void> {
    await this.planRepo.delete(id)
  }

  async listPlans(projectId: string): Promise<FeaturePlan[]> {
    return this.planRepo.findByProjectId(projectId)
  }

  async advanceToStep(planId: string, step: number): Promise<void> {
    if (step < 1 || step > 3) {
      throw new ValidationError('Invalid step number', { step })
    }

    const canAdvance = await this.canAdvanceToStep(planId, step)
    if (!canAdvance) {
      throw new ValidationError('Cannot advance to step', { planId, step })
    }

    await this.updatePlan(planId, { currentStep: step })
  }

  async completeStep(planId: string, step: number): Promise<void> {
    const plan = await this.getPlan(planId)
    if (!plan) {
      throw new ValidationError('Plan not found')
    }

    if (plan.currentStep !== step) {
      throw new ValidationError('Cannot complete non-current step')
    }

    // Validate step completion requirements
    const isStepComplete = await this.validateStepCompletion(planId, step)
    if (!isStepComplete) {
      throw new ValidationError('Step requirements not met', { step })
    }

    // Advance to next step or mark as completed
    if (step < 3) {
      await this.advanceToStep(planId, step + 1)
    } else {
      await this.completePlan(planId)
    }
  }

  async getCurrentStep(planId: string): Promise<number> {
    const plan = await this.getPlan(planId)
    if (!plan) {
      throw new ValidationError('Plan not found')
    }
    return plan.currentStep
  }

  async canAdvanceToStep(
    planId: string,
    targetStep: number
  ): Promise<boolean> {
    const plan = await this.getPlan(planId)
    if (!plan) return false

    // Can only advance one step at a time
    if (targetStep > plan.currentStep + 1) return false

    // Validate previous step completion
    if (targetStep > 1) {
      return this.validateStepCompletion(planId, targetStep - 1)
    }

    return true
  }

  async saveRefinedRequest(
    planId: string,
    refinedRequest: string
  ): Promise<void> {
    await this.updatePlan(planId, { refinedRequest })
  }

  async setRefinementAgent(
    planId: string,
    agentConfigId: string
  ): Promise<void> {
    await this.updatePlan(planId, { refinementAgentConfigId: agentConfigId })
  }

  async setFileDiscoveryAgent(
    planId: string,
    agentConfigId: string
  ): Promise<void> {
    await this.updatePlan(planId, {
      fileDiscoveryAgentConfigId: agentConfigId
    })
  }

  async setImplementationAgent(
    planId: string,
    agentConfigId: string
  ): Promise<void> {
    await this.updatePlan(planId, {
      implementationAgentConfigId: agentConfigId
    })
  }

  async completePlan(planId: string): Promise<void> {
    await this.updatePlan(planId, {
      isCompleted: true,
      completedAt: new Date()
    })
  }

  async reopenPlan(planId: string): Promise<void> {
    await this.updatePlan(planId, {
      isCompleted: false,
      completedAt: undefined
    })
  }

  private async validateStepCompletion(
    planId: string,
    step: number
  ): Promise<boolean> {
    const plan = await this.getPlan(planId)
    if (!plan) return false

    switch (step) {
      case 1:
        // Step 1 complete if we have either original or refined request
        return !!plan.originalRequest
      case 2:
        // Step 2 complete if we have discovered files
        const files = await this.planRepo.getDiscoveredFiles(planId)
        return files.length > 0
      case 3:
        // Step 3 complete if we have implementation steps
        const steps = await this.planRepo.getImplementationSteps(planId)
        return steps.length > 0
      default:
        return false
    }
  }
}
```

---

### 2.3 AgentOrchestrationService

**Purpose**: Orchestrate AI operations for all workflow steps

#### Interface Definition

```typescript
// services/agent-orchestration-service.interface.ts
import type { AgentConfig, ProjectContext } from '@/types'
import type { DiscoveredFile, ImplementationPlan } from '@/lib/db/schema'

export interface IAgentOrchestrationService {
  // Step 1: Feature Refinement
  refineFeatureRequest(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options?: RefinementOptions
  ): Promise<RefinementResult>

  refineFeatureRequestStream(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onChunk: (chunk: string) => void,
    options?: RefinementOptions
  ): Promise<RefinementResult>

  // Step 2: File Discovery
  discoverFiles(
    featureRequest: string,
    projectPath: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options?: DiscoveryOptions
  ): Promise<DiscoveredFile[]>

  discoverFilesStream(
    featureRequest: string,
    projectPath: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onProgress: (progress: DiscoveryProgress) => void,
    options?: DiscoveryOptions
  ): Promise<DiscoveredFile[]>

  // Step 3: Implementation Planning
  generateImplementationPlan(
    featureRequest: string,
    discoveredFiles: DiscoveredFile[],
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options?: PlanningOptions
  ): Promise<ImplementationPlan>

  generateImplementationPlanStream(
    featureRequest: string,
    discoveredFiles: DiscoveredFile[],
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onProgress: (progress: PlanningProgress) => void,
    options?: PlanningOptions
  ): Promise<ImplementationPlan>
}

export interface RefinementOptions {
  preserveOriginal?: boolean
  focusAreas?: string[]
}

export interface RefinementResult {
  originalRequest: string
  refinedRequest: string
  improvements: string[]
  clarifications: string[]
}

export interface DiscoveryOptions {
  maxFiles?: number
  excludePatterns?: string[]
  priorityThreshold?: 'low' | 'medium' | 'high' | 'critical'
}

export interface DiscoveryProgress {
  stage: 'scanning' | 'analyzing' | 'ranking'
  filesProcessed: number
  totalFiles: number
  currentFile?: string
}

export interface PlanningOptions {
  maxSteps?: number
  includeTests?: boolean
  detailLevel?: 'high' | 'medium' | 'low'
}

export interface PlanningProgress {
  stage: 'analyzing' | 'planning' | 'generating'
  stepsGenerated: number
  currentStep?: string
}
```

#### Implementation

```typescript
// services/agent-orchestration-service.ts
import { injectable, inject } from 'tsyringe'
import type { IAIService } from './ai-service.interface'
import type { IFileDiscoveryService } from './file-discovery-service.interface'
import { AIServiceError } from '@/lib/errors'
import { z } from 'zod'

@injectable()
export class AgentOrchestrationService
  implements IAgentOrchestrationService
{
  constructor(
    @inject('AIService') private aiService: IAIService,
    @inject('FileDiscoveryService')
    private fileDiscovery: IFileDiscoveryService
  ) {}

  async refineFeatureRequest(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options: RefinementOptions = {}
  ): Promise<RefinementResult> {
    const prompt = this.buildRefinementPrompt(
      request,
      projectContext,
      agentConfig,
      options
    )

    try {
      const response = await this.aiService.generateStructured({
        agentConfig,
        prompt,
        schema: RefinementResultSchema
      })

      return {
        originalRequest: request,
        ...response
      }
    } catch (error) {
      throw new AIServiceError('Failed to refine feature request', { error })
    }
  }

  async refineFeatureRequestStream(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onChunk: (chunk: string) => void,
    options: RefinementOptions = {}
  ): Promise<RefinementResult> {
    const prompt = this.buildRefinementPrompt(
      request,
      projectContext,
      agentConfig,
      options
    )

    try {
      const response = await this.aiService.generateStructuredStream({
        agentConfig,
        prompt,
        schema: RefinementResultSchema,
        onChunk
      })

      return {
        originalRequest: request,
        ...response
      }
    } catch (error) {
      throw new AIServiceError('Failed to refine feature request', { error })
    }
  }

  async discoverFiles(
    featureRequest: string,
    projectPath: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options: DiscoveryOptions = {}
  ): Promise<DiscoveredFile[]> {
    // First, scan the project directory
    const allFiles = await this.fileDiscovery.scanDirectory(projectPath, {
      excludePatterns: options.excludePatterns || [
        'node_modules',
        '.git',
        'dist',
        'build'
      ]
    })

    // Build prompt with file list
    const prompt = this.buildDiscoveryPrompt(
      featureRequest,
      allFiles,
      projectContext,
      agentConfig,
      options
    )

    try {
      const response = await this.aiService.generateStructured({
        agentConfig,
        prompt,
        schema: DiscoveryResultSchema
      })

      // Transform AI response to DiscoveredFile objects
      return response.files.map((file, index) => ({
        ...file,
        displayOrder: index,
        isManuallyAdded: false,
        isManuallyRemoved: false,
        createdAt: new Date()
      }))
    } catch (error) {
      throw new AIServiceError('Failed to discover files', { error })
    }
  }

  async discoverFilesStream(
    featureRequest: string,
    projectPath: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onProgress: (progress: DiscoveryProgress) => void,
    options: DiscoveryOptions = {}
  ): Promise<DiscoveredFile[]> {
    // Scan directory with progress
    onProgress({
      stage: 'scanning',
      filesProcessed: 0,
      totalFiles: 0
    })

    const allFiles = await this.fileDiscovery.scanDirectory(projectPath, {
      excludePatterns: options.excludePatterns || [
        'node_modules',
        '.git',
        'dist',
        'build'
      ],
      onProgress: (scanned, total) => {
        onProgress({
          stage: 'scanning',
          filesProcessed: scanned,
          totalFiles: total
        })
      }
    })

    onProgress({
      stage: 'analyzing',
      filesProcessed: 0,
      totalFiles: allFiles.length
    })

    const prompt = this.buildDiscoveryPrompt(
      featureRequest,
      allFiles,
      projectContext,
      agentConfig,
      options
    )

    try {
      const response = await this.aiService.generateStructuredStream({
        agentConfig,
        prompt,
        schema: DiscoveryResultSchema,
        onChunk: () => {
          // Update progress during generation
          onProgress({
            stage: 'ranking',
            filesProcessed: 0,
            totalFiles: allFiles.length
          })
        }
      })

      return response.files.map((file, index) => ({
        ...file,
        displayOrder: index,
        isManuallyAdded: false,
        isManuallyRemoved: false,
        createdAt: new Date()
      }))
    } catch (error) {
      throw new AIServiceError('Failed to discover files', { error })
    }
  }

  async generateImplementationPlan(
    featureRequest: string,
    discoveredFiles: DiscoveredFile[],
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options: PlanningOptions = {}
  ): Promise<ImplementationPlan> {
    const prompt = this.buildPlanningPrompt(
      featureRequest,
      discoveredFiles,
      projectContext,
      agentConfig,
      options
    )

    try {
      const response = await this.aiService.generateStructured({
        agentConfig,
        prompt,
        schema: ImplementationPlanSchema
      })

      return response
    } catch (error) {
      throw new AIServiceError('Failed to generate implementation plan', {
        error
      })
    }
  }

  async generateImplementationPlanStream(
    featureRequest: string,
    discoveredFiles: DiscoveredFile[],
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onProgress: (progress: PlanningProgress) => void,
    options: PlanningOptions = {}
  ): Promise<ImplementationPlan> {
    onProgress({
      stage: 'analyzing',
      stepsGenerated: 0
    })

    const prompt = this.buildPlanningPrompt(
      featureRequest,
      discoveredFiles,
      projectContext,
      agentConfig,
      options
    )

    try {
      let stepsGenerated = 0

      const response = await this.aiService.generateStructuredStream({
        agentConfig,
        prompt,
        schema: ImplementationPlanSchema,
        onChunk: (chunk) => {
          // Estimate progress based on chunk content
          if (chunk.includes('"stepNumber"')) {
            stepsGenerated++
            onProgress({
              stage: 'generating',
              stepsGenerated
            })
          }
        }
      })

      return response
    } catch (error) {
      throw new AIServiceError('Failed to generate implementation plan', {
        error
      })
    }
  }

  private buildRefinementPrompt(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options: RefinementOptions
  ): string {
    // Implementation details in AI Agent Specifications doc
    return agentConfig.userPromptTemplate
      .replace('{{REQUEST}}', request)
      .replace('{{CONTEXT}}', JSON.stringify(projectContext, null, 2))
  }

  private buildDiscoveryPrompt(
    featureRequest: string,
    files: FileInfo[],
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options: DiscoveryOptions
  ): string {
    // Implementation details in AI Agent Specifications doc
    return agentConfig.userPromptTemplate
      .replace('{{REQUEST}}', featureRequest)
      .replace('{{FILES}}', JSON.stringify(files, null, 2))
      .replace('{{CONTEXT}}', JSON.stringify(projectContext, null, 2))
  }

  private buildPlanningPrompt(
    featureRequest: string,
    discoveredFiles: DiscoveredFile[],
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    options: PlanningOptions
  ): string {
    // Implementation details in AI Agent Specifications doc
    return agentConfig.userPromptTemplate
      .replace('{{REQUEST}}', featureRequest)
      .replace('{{FILES}}', JSON.stringify(discoveredFiles, null, 2))
      .replace('{{CONTEXT}}', JSON.stringify(projectContext, null, 2))
  }
}

// Validation schemas
const RefinementResultSchema = z.object({
  refinedRequest: z.string(),
  improvements: z.array(z.string()),
  clarifications: z.array(z.string())
})

const DiscoveryResultSchema = z.object({
  files: z.array(
    z.object({
      filePath: z.string(),
      absolutePath: z.string(),
      priority: z.enum(['critical', 'high', 'medium', 'low']),
      relevanceDescription: z.string(),
      role: z.string(),
      currentFunctionality: z.string().optional(),
      keyExports: z.string().optional(),
      integrationPoints: z.string().optional(),
      featureRelationship: z.string().optional()
    })
  )
})

const ImplementationPlanSchema = z.object({
  steps: z.array(
    z.object({
      stepNumber: z.number(),
      title: z.string(),
      description: z.string(),
      detailedInstructions: z.string(),
      estimatedComplexity: z.enum(['low', 'medium', 'high']),
      estimatedTime: z.string().optional(),
      confidenceLevel: z.enum(['high', 'medium', 'low']),
      successCriteria: z.array(z.string()),
      qualityGates: z.array(z.string()),
      considerations: z.array(z.string()).optional(),
      assumptions: z.array(z.string()).optional(),
      warnings: z.array(z.string()).optional(),
      files: z.array(
        z.object({
          filePath: z.string(),
          action: z.enum(['create', 'modify', 'remove']),
          changeType: z.string().optional(),
          changeDescription: z.string(),
          specificChanges: z.record(z.unknown()).optional()
        })
      ),
      dependencies: z.array(
        z.object({
          dependsOnStepNumber: z.number(),
          dependencyType: z.enum(['required', 'recommended']),
          reason: z.string().optional()
        })
      ).optional()
    })
  )
})
```

---

### 2.4 FileDiscoveryService

**Purpose**: Scan and analyze project file system

#### Interface Definition

```typescript
// services/file-discovery-service.interface.ts
export interface IFileDiscoveryService {
  scanDirectory(
    path: string,
    options?: ScanOptions
  ): Promise<FileInfo[]>

  getFileTree(
    path: string,
    maxDepth?: number
  ): Promise<FileTree>

  getFileMetadata(filePath: string): Promise<FileMetadata>

  filterFiles(
    files: FileInfo[],
    criteria: FilterCriteria
  ): FileInfo[]

  readFileContent(filePath: string): Promise<string>

  getDirectoryStats(path: string): Promise<DirectoryStats>
}

export interface ScanOptions {
  excludePatterns?: string[]
  includeHidden?: boolean
  maxDepth?: number
  maxFiles?: number
  onProgress?: (scanned: number, total: number) => void
}

export interface FileInfo {
  path: string
  absolutePath: string
  name: string
  extension: string
  size: number
  modifiedAt: Date
  isDirectory: boolean
}

export interface FileTree {
  name: string
  path: string
  children: FileTree[]
  isDirectory: boolean
}

export interface FileMetadata {
  path: string
  size: number
  lines?: number
  language?: string
  imports?: string[]
  exports?: string[]
}

export interface FilterCriteria {
  extensions?: string[]
  patterns?: string[]
  excludePatterns?: string[]
  minSize?: number
  maxSize?: number
}

export interface DirectoryStats {
  totalFiles: number
  totalDirectories: number
  totalSize: number
  filesByExtension: Record<string, number>
}
```

---

### 2.5 ExportService

**Purpose**: Export implementation plans to various formats

#### Interface Definition

```typescript
// services/export-service.interface.ts
import type { ImplementationPlan } from '@/lib/db/schema'

export interface IExportService {
  exportToMarkdown(plan: CompletePlan): Promise<string>
  exportToJSON(plan: CompletePlan): Promise<string>
  exportToPlainText(plan: CompletePlan): Promise<string>
  exportToPDF(plan: CompletePlan): Promise<Buffer>

  saveExport(
    content: string | Buffer,
    filePath: string
  ): Promise<void>

  openFileDialog(
    defaultFileName: string,
    filters: FileFilter[]
  ): Promise<string | null>
}

export interface FileFilter {
  name: string
  extensions: string[]
}
```

#### Implementation Example

```typescript
// services/export-service.ts
import { injectable, inject } from 'tsyringe'
import { marked } from 'marked'
import { jsPDF } from 'jspdf'

@injectable()
export class ExportService implements IExportService {
  async exportToMarkdown(plan: CompletePlan): Promise<string> {
    const md: string[] = []

    // Header
    md.push(`# Implementation Plan: ${plan.plan.name}`)
    md.push('')
    md.push(`**Project**: ${plan.project.name}`)
    md.push(`**Created**: ${plan.plan.createdAt.toLocaleDateString()}`)
    md.push('')

    // Feature Request
    md.push(`## Feature Request`)
    md.push('')
    md.push(`### Original Request`)
    md.push(plan.plan.originalRequest)
    md.push('')

    if (plan.plan.refinedRequest) {
      md.push(`### Refined Request`)
      md.push(plan.plan.refinedRequest)
      md.push('')
    }

    // Discovered Files
    md.push(`## Relevant Files`)
    md.push('')
    plan.discoveredFiles.forEach((file) => {
      md.push(`### ${file.filePath}`)
      md.push(`- **Priority**: ${file.priority}`)
      md.push(`- **Role**: ${file.role}`)
      md.push(`- **Relevance**: ${file.relevanceDescription}`)
      md.push('')
    })

    // Implementation Steps
    md.push(`## Implementation Steps`)
    md.push('')

    plan.implementationSteps.forEach((step) => {
      md.push(`### Step ${step.stepNumber}: ${step.title}`)
      md.push('')
      md.push(`**Complexity**: ${step.estimatedComplexity}`)
      md.push(`**Confidence**: ${step.confidenceLevel}`)
      if (step.estimatedTime) {
        md.push(`**Estimated Time**: ${step.estimatedTime}`)
      }
      md.push('')
      md.push(`#### Description`)
      md.push(step.description)
      md.push('')
      md.push(`#### Detailed Instructions`)
      md.push(step.detailedInstructions)
      md.push('')

      // Files
      if (step.files.length > 0) {
        md.push(`#### Files to Modify`)
        step.files.forEach((file) => {
          md.push(`- **${file.action.toUpperCase()}**: ${file.filePath}`)
          md.push(`  - ${file.changeDescription}`)
        })
        md.push('')
      }

      // Success Criteria
      md.push(`#### Success Criteria`)
      JSON.parse(step.successCriteria as unknown as string).forEach(
        (criterion: string) => {
          md.push(`- ${criterion}`)
        }
      )
      md.push('')

      // Quality Gates
      md.push(`#### Quality Gates`)
      JSON.parse(step.qualityGates as unknown as string).forEach(
        (gate: string) => {
          md.push(`- ${gate}`)
        }
      )
      md.push('')
    })

    return md.join('\n')
  }

  async exportToJSON(plan: CompletePlan): Promise<string> {
    return JSON.stringify(plan, null, 2)
  }

  async exportToPlainText(plan: CompletePlan): Promise<string> {
    const markdown = await this.exportToMarkdown(plan)
    // Strip markdown formatting
    return markdown
      .replace(/[#*`]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  }

  async exportToPDF(plan: CompletePlan): Promise<Buffer> {
    const markdown = await this.exportToMarkdown(plan)
    const html = marked(markdown)

    const doc = new jsPDF()
    // PDF generation logic here
    // This is simplified - actual implementation would be more complex

    return Buffer.from(doc.output('arraybuffer'))
  }

  async saveExport(content: string | Buffer, filePath: string): Promise<void> {
    // Electron IPC call to save file
    await window.electron.writeFile(filePath, content)
  }

  async openFileDialog(
    defaultFileName: string,
    filters: FileFilter[]
  ): Promise<string | null> {
    // Electron IPC call to open save dialog
    return window.electron.showSaveDialog({
      defaultPath: defaultFileName,
      filters
    })
  }
}
```

---

## 3. Supporting Services

### 3.1 AIService

```typescript
// services/ai-service.interface.ts
import type { AgentConfig } from '@/lib/db/schema'
import type { z } from 'zod'

export interface IAIService {
  generateText(config: GenerationConfig): Promise<string>

  generateStructured<T>(
    config: StructuredGenerationConfig<T>
  ): Promise<T>

  generateStream(
    config: GenerationConfig,
    onChunk: (chunk: string) => void
  ): Promise<string>

  generateStructuredStream<T>(
    config: StructuredGenerationConfig<T> & {
      onChunk: (chunk: string) => void
    }
  ): Promise<T>
}

export interface GenerationConfig {
  agentConfig: AgentConfig
  prompt: string
  systemPrompt?: string
}

export interface StructuredGenerationConfig<T> extends GenerationConfig {
  schema: z.ZodSchema<T>
}
```

### 3.2 FileSystemService

```typescript
// services/file-system-service.interface.ts
export interface IFileSystemService {
  // Read operations
  readFile(path: string): Promise<string>
  exists(path: string): Promise<boolean>
  isDirectory(path: string): Promise<boolean>
  isFile(path: string): Promise<boolean>

  // Path operations
  resolve(...paths: string[]): string
  join(...paths: string[]): string
  basename(path: string): string
  dirname(path: string): string
  relative(from: string, to: string): string

  // Directory operations
  readDir(path: string): Promise<string[]>
  getDirectoryStats(path: string): Promise<DirectoryStats>

  // Write operations (for exports)
  writeFile(path: string, content: string | Buffer): Promise<void>

  // Dialog operations
  showSaveDialog(options: SaveDialogOptions): Promise<string | null>
  showOpenDialog(options: OpenDialogOptions): Promise<string[] | null>
}
```

---

## 4. Error Handling

### 4.1 Service-Level Error Handling

```typescript
// All services should follow this pattern
export class SomeService {
  async someMethod() {
    try {
      // Business logic
    } catch (error) {
      // Log error
      console.error('Error in someMethod:', error)

      // Transform to application error
      if (error instanceof DatabaseError) {
        throw new AppError('Database operation failed', 'DB_ERROR', 500, {
          originalError: error
        })
      }

      // Re-throw application errors
      if (error instanceof AppError) {
        throw error
      }

      // Wrap unknown errors
      throw new AppError(
        'Unexpected error occurred',
        'UNKNOWN_ERROR',
        500,
        { originalError: error }
      )
    }
  }
}
```

---

## 5. Service Registration (Dependency Injection)

```typescript
// lib/di/container.ts
import { container } from 'tsyringe'

// Repositories
container.register('ProjectRepository', { useClass: ProjectRepository })
container.register('FeaturePlanRepository', { useClass: FeaturePlanRepository })
// ... other repositories

// Services
container.register('ProjectService', { useClass: ProjectService })
container.register('FeaturePlanService', { useClass: FeaturePlanService })
container.register('AgentOrchestrationService', {
  useClass: AgentOrchestrationService
})
container.register('FileDiscoveryService', { useClass: FileDiscoveryService })
container.register('ExportService', { useClass: ExportService })
container.register('AIService', { useClass: AIService })
container.register('FileSystemService', { useClass: FileSystemService })

export { container }
```

---

**End of API & Service Layer Specifications Document**
