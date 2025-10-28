import type { Database } from 'better-sqlite3'
import {
  AgentConfigRepository,
  type AgentConfig,
  type CreateAgentConfigInput,
  type UpdateAgentConfigInput,
} from '../../src/lib/repositories/agent-config.repository'

/**
 * Default agent configurations based on AI Agent Specifications
 */
const DEFAULT_AGENTS: CreateAgentConfigInput[] = [
  // Refinement Agent
  {
    name: 'Default Feature Refinement Agent',
    stepType: 'refinement',
    provider: 'anthropic',
    modelName: 'claude-sonnet-4-5-20250929',
    temperature: 0.7,
    maxTokens: 8000,
    isDefault: true,
  },
  // Discovery Agent
  {
    name: 'Default File Discovery Agent',
    stepType: 'discovery',
    provider: 'google',
    modelName: 'gemini-2.5-flash',
    temperature: 0.5,
    maxTokens: 8000,
    isDefault: true,
  },
  // Planning Agent
  {
    name: 'Default Implementation Planning Agent',
    stepType: 'planning',
    provider: 'anthropic',
    modelName: 'claude-sonnet-4-5-20250929',
    temperature: 0.7,
    maxTokens: 16000,
    isDefault: true,
  },
]

export class AgentConfigService {
  private repository: AgentConfigRepository
  private initialized = false

  constructor(db: Database) {
    this.repository = new AgentConfigRepository(db)
  }

  /**
   * Initialize default agent configurations if they don't exist
   */
  async initializeDefaults(): Promise<void> {
    if (this.initialized) return

    try {
      const existingConfigs = await this.repository.findAll()

      // If we have no configs, seed with defaults
      if (existingConfigs.length === 0) {
        console.log('Seeding default agent configurations...')
        for (const config of DEFAULT_AGENTS) {
          await this.repository.create(config)
        }
        console.log('Default agent configurations created successfully')
      }

      this.initialized = true
    } catch (error) {
      console.error('Failed to initialize default agent configurations:', error)
      throw error
    }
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
