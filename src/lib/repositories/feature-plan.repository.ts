import { eq, desc, and } from 'drizzle-orm'
import type { Database } from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import {
  featurePlans,
  planVersions,
  discoveredFiles,
  implementationSteps,
} from '../db/schema'
import { nanoid } from 'nanoid'

export interface FeaturePlan {
  id: string
  projectId: string
  name: string
  originalRequest: string
  refinedRequest: string | null
  currentStep: number
  isCompleted: boolean
  createdAt: Date
  updatedAt: Date
}

export interface PlanVersion {
  id: string
  planId: string
  versionNumber: number
  data: string
  createdAt: Date
}

export interface DiscoveredFile {
  id: string
  planId: string
  filePath: string
  absolutePath: string | null
  priority: string
  role: string | null
  relevance: string | null
  currentFunctionality: string | null
  keyExports: string | null
  integrationPoints: string | null
  relationshipToFeature: string | null
  createdAt: Date
}

export interface ImplementationStep {
  id: string
  planId: string
  order: number
  title: string
  description: string
  detailedInstructions: string
  affectedFiles: string
  successCriteria: string | null
  qualityGates: string | null
  dependencies: string | null
  estimatedTime: string | null
  complexity: string | null
  confidence: string | null
  considerations: string | null
  assumptions: string | null
  warnings: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateFeaturePlanInput {
  projectId: string
  name: string
  originalRequest: string
}

export interface UpdateFeaturePlanInput {
  name?: string
  refinedRequest?: string
  currentStep?: number
  isCompleted?: boolean
}

export interface CreateDiscoveredFileInput {
  planId: string
  filePath: string
  absolutePath?: string
  priority: string
  role?: string
  relevance?: string
  currentFunctionality?: string
  keyExports?: string[]
  integrationPoints?: string[]
  relationshipToFeature?: string
}

export interface CreateImplementationStepInput {
  planId: string
  order: number
  title: string
  description: string
  detailedInstructions: string
  affectedFiles: Array<{ path: string; action: string; changes: string }>
  successCriteria?: string[]
  qualityGates?: string[]
  dependencies?: string[]
  estimatedTime?: string
  complexity?: 'low' | 'medium' | 'high'
  confidence?: 'low' | 'medium' | 'high'
  considerations?: string[]
  assumptions?: string[]
  warnings?: string[]
}

export class FeaturePlanRepository {
  private db: ReturnType<typeof drizzle>

  constructor(sqlite: Database) {
    this.db = drizzle(sqlite, {
      schema: {
        featurePlans,
        planVersions,
        discoveredFiles,
        implementationSteps,
      },
    })
  }

  // Feature Plan CRUD
  async create(input: CreateFeaturePlanInput): Promise<FeaturePlan> {
    const id = nanoid()
    const now = new Date()

    const [plan] = await this.db
      .insert(featurePlans)
      .values({
        id,
        projectId: input.projectId,
        name: input.name,
        originalRequest: input.originalRequest,
        refinedRequest: null,
        currentStep: 1,
        isCompleted: false,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    return plan as FeaturePlan
  }

  async findById(id: string): Promise<FeaturePlan | null> {
    const [plan] = await this.db
      .select()
      .from(featurePlans)
      .where(eq(featurePlans.id, id))
      .limit(1)

    return (plan as FeaturePlan) || null
  }

  async findByProjectId(projectId: string): Promise<FeaturePlan[]> {
    const plans = await this.db
      .select()
      .from(featurePlans)
      .where(eq(featurePlans.projectId, projectId))
      .orderBy(desc(featurePlans.updatedAt))

    return plans as FeaturePlan[]
  }

  async update(id: string, input: UpdateFeaturePlanInput): Promise<FeaturePlan | null> {
    const now = new Date()

    const [updated] = await this.db
      .update(featurePlans)
      .set({
        ...input,
        updatedAt: now,
      })
      .where(eq(featurePlans.id, id))
      .returning()

    return (updated as FeaturePlan) || null
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(featurePlans).where(eq(featurePlans.id, id))
    return result.changes > 0
  }

  // Plan Versions
  async createVersion(planId: string, data: unknown): Promise<PlanVersion> {
    const id = nanoid()
    const now = new Date()

    // Get the latest version number
    const latestVersions = await this.db
      .select()
      .from(planVersions)
      .where(eq(planVersions.planId, planId))
      .orderBy(desc(planVersions.versionNumber))
      .limit(1)

    const versionNumber = latestVersions.length > 0
      ? (latestVersions[0] as PlanVersion).versionNumber + 1
      : 1

    const [version] = await this.db
      .insert(planVersions)
      .values({
        id,
        planId,
        versionNumber,
        data: JSON.stringify(data),
        createdAt: now,
      })
      .returning()

    return version as PlanVersion
  }

  async getVersions(planId: string): Promise<PlanVersion[]> {
    const versions = await this.db
      .select()
      .from(planVersions)
      .where(eq(planVersions.planId, planId))
      .orderBy(desc(planVersions.versionNumber))

    return versions as PlanVersion[]
  }

  async getVersion(planId: string, versionNumber: number): Promise<PlanVersion | null> {
    const [version] = await this.db
      .select()
      .from(planVersions)
      .where(
        and(
          eq(planVersions.planId, planId),
          eq(planVersions.versionNumber, versionNumber)
        )
      )
      .limit(1)

    return (version as PlanVersion) || null
  }

  // Discovered Files
  async addDiscoveredFile(input: CreateDiscoveredFileInput): Promise<DiscoveredFile> {
    const id = nanoid()
    const now = new Date()

    const [file] = await this.db
      .insert(discoveredFiles)
      .values({
        id,
        planId: input.planId,
        filePath: input.filePath,
        absolutePath: input.absolutePath || null,
        priority: input.priority,
        role: input.role || null,
        relevance: input.relevance || null,
        currentFunctionality: input.currentFunctionality || null,
        keyExports: input.keyExports ? JSON.stringify(input.keyExports) : null,
        integrationPoints: input.integrationPoints
          ? JSON.stringify(input.integrationPoints)
          : null,
        relationshipToFeature: input.relationshipToFeature || null,
        createdAt: now,
      })
      .returning()

    return file as DiscoveredFile
  }

  async getDiscoveredFiles(planId: string): Promise<DiscoveredFile[]> {
    const files = await this.db
      .select()
      .from(discoveredFiles)
      .where(eq(discoveredFiles.planId, planId))

    return files as DiscoveredFile[]
  }

  async removeDiscoveredFile(id: string): Promise<boolean> {
    const result = await this.db
      .delete(discoveredFiles)
      .where(eq(discoveredFiles.id, id))
    return result.changes > 0
  }

  async clearDiscoveredFiles(planId: string): Promise<boolean> {
    const result = await this.db
      .delete(discoveredFiles)
      .where(eq(discoveredFiles.planId, planId))
    return result.changes > 0
  }

  // Implementation Steps
  async addImplementationStep(
    input: CreateImplementationStepInput
  ): Promise<ImplementationStep> {
    const id = nanoid()
    const now = new Date()

    const [step] = await this.db
      .insert(implementationSteps)
      .values({
        id,
        planId: input.planId,
        order: input.order,
        title: input.title,
        description: input.description,
        detailedInstructions: input.detailedInstructions,
        affectedFiles: JSON.stringify(input.affectedFiles),
        successCriteria: input.successCriteria
          ? JSON.stringify(input.successCriteria)
          : null,
        qualityGates: input.qualityGates ? JSON.stringify(input.qualityGates) : null,
        dependencies: input.dependencies ? JSON.stringify(input.dependencies) : null,
        estimatedTime: input.estimatedTime || null,
        complexity: input.complexity || null,
        confidence: input.confidence || null,
        considerations: input.considerations
          ? JSON.stringify(input.considerations)
          : null,
        assumptions: input.assumptions ? JSON.stringify(input.assumptions) : null,
        warnings: input.warnings ? JSON.stringify(input.warnings) : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    return step as ImplementationStep
  }

  async getImplementationSteps(planId: string): Promise<ImplementationStep[]> {
    const steps = await this.db
      .select()
      .from(implementationSteps)
      .where(eq(implementationSteps.planId, planId))
      .orderBy(implementationSteps.order)

    return steps as ImplementationStep[]
  }

  async updateImplementationStep(
    id: string,
    input: Partial<CreateImplementationStepInput>
  ): Promise<ImplementationStep | null> {
    const now = new Date()

    const updateData: any = {
      updatedAt: now,
    }

    if (input.order !== undefined) updateData.order = input.order
    if (input.title !== undefined) updateData.title = input.title
    if (input.description !== undefined) updateData.description = input.description
    if (input.detailedInstructions !== undefined)
      updateData.detailedInstructions = input.detailedInstructions
    if (input.affectedFiles !== undefined)
      updateData.affectedFiles = JSON.stringify(input.affectedFiles)
    if (input.successCriteria !== undefined)
      updateData.successCriteria = JSON.stringify(input.successCriteria)
    if (input.qualityGates !== undefined)
      updateData.qualityGates = JSON.stringify(input.qualityGates)
    if (input.dependencies !== undefined)
      updateData.dependencies = JSON.stringify(input.dependencies)
    if (input.estimatedTime !== undefined)
      updateData.estimatedTime = input.estimatedTime
    if (input.complexity !== undefined) updateData.complexity = input.complexity
    if (input.confidence !== undefined) updateData.confidence = input.confidence
    if (input.considerations !== undefined)
      updateData.considerations = JSON.stringify(input.considerations)
    if (input.assumptions !== undefined)
      updateData.assumptions = JSON.stringify(input.assumptions)
    if (input.warnings !== undefined)
      updateData.warnings = JSON.stringify(input.warnings)

    const [updated] = await this.db
      .update(implementationSteps)
      .set(updateData)
      .where(eq(implementationSteps.id, id))
      .returning()

    return (updated as ImplementationStep) || null
  }

  async deleteImplementationStep(id: string): Promise<boolean> {
    const result = await this.db
      .delete(implementationSteps)
      .where(eq(implementationSteps.id, id))
    return result.changes > 0
  }

  async clearImplementationSteps(planId: string): Promise<boolean> {
    const result = await this.db
      .delete(implementationSteps)
      .where(eq(implementationSteps.planId, planId))
    return result.changes > 0
  }
}
