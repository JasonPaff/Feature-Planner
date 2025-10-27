import type { Database } from 'better-sqlite3'
import {
  AgentConfigRepository,
  type AgentConfig,
  type CreateAgentConfigInput,
  type UpdateAgentConfigInput,
} from '../../src/lib/repositories/agent-config.repository'

export class AgentConfigService {
  private repository: AgentConfigRepository

  constructor(db: Database) {
    this.repository = new AgentConfigRepository(db)
  }

  async createConfig(input: CreateAgentConfigInput): Promise<AgentConfig> {
    return this.repository.create(input)
  }

  async getConfig(id: string): Promise<AgentConfig | null> {
    return this.repository.findById(id)
  }

  async getConfigsByStepType(
    stepType: 'refinement' | 'discovery' | 'planning'
  ): Promise<AgentConfig[]> {
    return this.repository.findByStepType(stepType)
  }

  async getDefaultConfig(
    stepType: 'refinement' | 'discovery' | 'planning'
  ): Promise<AgentConfig | null> {
    return this.repository.findDefault(stepType)
  }

  async getAllConfigs(): Promise<AgentConfig[]> {
    return this.repository.findAll()
  }

  async updateConfig(id: string, input: UpdateAgentConfigInput): Promise<AgentConfig | null> {
    return this.repository.update(id, input)
  }

  async deleteConfig(id: string): Promise<boolean> {
    return this.repository.delete(id)
  }

  async setAsDefault(id: string): Promise<AgentConfig | null> {
    return this.repository.setAsDefault(id)
  }
}
