import { eq, and, desc } from 'drizzle-orm'
import type { Database } from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { agentConfigs, apiSettings } from '../db/schema'
import { nanoid } from 'nanoid'

export interface AgentConfig {
  id: string
  name: string
  stepType: 'refinement' | 'discovery' | 'planning'
  provider: 'anthropic' | 'openai' | 'google'
  modelName: string
  temperature: number
  maxTokens: number
  promptTemplate: string | null
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ApiSetting {
  id: string
  provider: 'anthropic' | 'openai' | 'google'
  encryptedApiKey: string | null
  isConfigured: boolean
  updatedAt: Date
}

export interface CreateAgentConfigInput {
  name: string
  stepType: 'refinement' | 'discovery' | 'planning'
  provider: 'anthropic' | 'openai' | 'google'
  modelName: string
  temperature?: number
  maxTokens?: number
  promptTemplate?: string
  isDefault?: boolean
}

export interface UpdateAgentConfigInput {
  name?: string
  provider?: 'anthropic' | 'openai' | 'google'
  modelName?: string
  temperature?: number
  maxTokens?: number
  promptTemplate?: string
  isDefault?: boolean
}

export class AgentConfigRepository {
  private db: ReturnType<typeof drizzle>

  constructor(sqlite: Database) {
    this.db = drizzle(sqlite, { schema: { agentConfigs, apiSettings } })
  }

  // Agent Config CRUD
  async create(input: CreateAgentConfigInput): Promise<AgentConfig> {
    const id = nanoid()
    const now = new Date()

    // If this is set as default, unset any other defaults for this step type
    if (input.isDefault) {
      await this.db
        .update(agentConfigs)
        .set({ isDefault: false })
        .where(eq(agentConfigs.stepType, input.stepType))
    }

    const [config] = await this.db
      .insert(agentConfigs)
      .values({
        id,
        name: input.name,
        stepType: input.stepType,
        provider: input.provider,
        modelName: input.modelName,
        temperature: input.temperature ?? 0.7,
        maxTokens: input.maxTokens ?? 4000,
        promptTemplate: input.promptTemplate || null,
        isDefault: input.isDefault ?? false,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    return config as AgentConfig
  }

  async findById(id: string): Promise<AgentConfig | null> {
    const [config] = await this.db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.id, id))
      .limit(1)

    return (config as AgentConfig) || null
  }

  async findByStepType(
    stepType: 'refinement' | 'discovery' | 'planning'
  ): Promise<AgentConfig[]> {
    const configs = await this.db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.stepType, stepType))
      .orderBy(desc(agentConfigs.isDefault), desc(agentConfigs.updatedAt))

    return configs as AgentConfig[]
  }

  async findDefault(
    stepType: 'refinement' | 'discovery' | 'planning'
  ): Promise<AgentConfig | null> {
    const [config] = await this.db
      .select()
      .from(agentConfigs)
      .where(
        and(
          eq(agentConfigs.stepType, stepType),
          eq(agentConfigs.isDefault, true)
        )
      )
      .limit(1)

    return (config as AgentConfig) || null
  }

  async findAll(): Promise<AgentConfig[]> {
    const configs = await this.db
      .select()
      .from(agentConfigs)
      .orderBy(agentConfigs.stepType, desc(agentConfigs.isDefault))

    return configs as AgentConfig[]
  }

  async update(id: string, input: UpdateAgentConfigInput): Promise<AgentConfig | null> {
    const now = new Date()

    // If setting as default, get the stepType first and unset other defaults
    if (input.isDefault) {
      const existing = await this.findById(id)
      if (existing) {
        await this.db
          .update(agentConfigs)
          .set({ isDefault: false })
          .where(eq(agentConfigs.stepType, existing.stepType))
      }
    }

    const [updated] = await this.db
      .update(agentConfigs)
      .set({
        ...input,
        updatedAt: now,
      })
      .where(eq(agentConfigs.id, id))
      .returning()

    return (updated as AgentConfig) || null
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(agentConfigs).where(eq(agentConfigs.id, id))
    return result.changes > 0
  }

  async setAsDefault(id: string): Promise<AgentConfig | null> {
    const existing = await this.findById(id)
    if (!existing) return null

    // Unset all other defaults for this step type
    await this.db
      .update(agentConfigs)
      .set({ isDefault: false })
      .where(eq(agentConfigs.stepType, existing.stepType))

    // Set this as default
    return this.update(id, { isDefault: true })
  }

  // API Settings
  async getApiSetting(provider: 'anthropic' | 'openai' | 'google'): Promise<ApiSetting | null> {
    const [setting] = await this.db
      .select()
      .from(apiSettings)
      .where(eq(apiSettings.provider, provider))
      .limit(1)

    return (setting as ApiSetting) || null
  }

  async getAllApiSettings(): Promise<ApiSetting[]> {
    const settings = await this.db.select().from(apiSettings)
    return settings as ApiSetting[]
  }

  async upsertApiSetting(
    provider: 'anthropic' | 'openai' | 'google',
    encryptedApiKey: string
  ): Promise<ApiSetting> {
    const now = new Date()
    const existing = await this.getApiSetting(provider)

    if (existing) {
      const [updated] = await this.db
        .update(apiSettings)
        .set({
          encryptedApiKey,
          isConfigured: true,
          updatedAt: now,
        })
        .where(eq(apiSettings.provider, provider))
        .returning()

      return updated as ApiSetting
    } else {
      const id = nanoid()
      const [created] = await this.db
        .insert(apiSettings)
        .values({
          id,
          provider,
          encryptedApiKey,
          isConfigured: true,
          updatedAt: now,
        })
        .returning()

      return created as ApiSetting
    }
  }

  async removeApiSetting(provider: 'anthropic' | 'openai' | 'google'): Promise<boolean> {
    const now = new Date()

    const result = await this.db
      .update(apiSettings)
      .set({
        encryptedApiKey: null,
        isConfigured: false,
        updatedAt: now,
      })
      .where(eq(apiSettings.provider, provider))

    return result.changes > 0
  }
}
