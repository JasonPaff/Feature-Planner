import Database from 'better-sqlite3'
import {
  FeaturePlanRepository,
  type CreateFeaturePlanInput,
  type UpdateFeaturePlanInput,
  type CreateDiscoveredFileInput,
  type CreateImplementationStepInput,
} from '../../src/lib/repositories'

export class FeaturePlanService {
  private repository: FeaturePlanRepository

  constructor(sqlite: Database.Database) {
    this.repository = new FeaturePlanRepository(sqlite)
  }

  // Feature Plan operations
  async createPlan(input: CreateFeaturePlanInput) {
    return this.repository.create(input)
  }

  async getPlan(id: string) {
    return this.repository.findById(id)
  }

  async getPlansByProject(projectId: string) {
    return this.repository.findByProjectId(projectId)
  }

  async updatePlan(id: string, input: UpdateFeaturePlanInput) {
    return this.repository.update(id, input)
  }

  async deletePlan(id: string) {
    return this.repository.delete(id)
  }

  // Version management
  async createVersion(planId: string, data: unknown) {
    return this.repository.createVersion(planId, data)
  }

  async getVersions(planId: string) {
    return this.repository.getVersions(planId)
  }

  async getVersion(planId: string, versionNumber: number) {
    return this.repository.getVersion(planId, versionNumber)
  }

  // Discovered files
  async addDiscoveredFile(input: CreateDiscoveredFileInput) {
    return this.repository.addDiscoveredFile(input)
  }

  async getDiscoveredFiles(planId: string) {
    return this.repository.getDiscoveredFiles(planId)
  }

  async removeDiscoveredFile(id: string) {
    return this.repository.removeDiscoveredFile(id)
  }

  async clearDiscoveredFiles(planId: string) {
    return this.repository.clearDiscoveredFiles(planId)
  }

  // Implementation steps
  async addImplementationStep(input: CreateImplementationStepInput) {
    return this.repository.addImplementationStep(input)
  }

  async getImplementationSteps(planId: string) {
    return this.repository.getImplementationSteps(planId)
  }

  async updateImplementationStep(
    id: string,
    input: Partial<CreateImplementationStepInput>
  ) {
    return this.repository.updateImplementationStep(id, input)
  }

  async deleteImplementationStep(id: string) {
    return this.repository.deleteImplementationStep(id)
  }

  async clearImplementationSteps(planId: string) {
    return this.repository.clearImplementationSteps(planId)
  }
}
