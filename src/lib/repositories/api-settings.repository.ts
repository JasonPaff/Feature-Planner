import { eq } from 'drizzle-orm'
import { db } from '../db'
import { apiSettings } from '../db/schema'
import { nanoid } from 'nanoid'
import type { AIProvider } from '../ai/ai.service'

export interface ApiKeySettingRecord {
  id: string
  provider: AIProvider
  encryptedApiKey: string | null
  isConfigured: boolean
  updatedAt: Date
}

export interface CreateApiSettingInput {
  provider: AIProvider
  encryptedApiKey: string
}

export interface UpdateApiSettingInput {
  encryptedApiKey?: string
  isConfigured?: boolean
}

export class ApiSettingsRepository {
  /**
   * Get API settings for a specific provider
   */
  async getByProvider(provider: AIProvider): Promise<ApiKeySettingRecord | null> {
    const result = await db
      .select()
      .from(apiSettings)
      .where(eq(apiSettings.provider, provider))
      .limit(1)

    return result[0] as ApiKeySettingRecord || null
  }

  /**
   * Get all API settings
   */
  async getAll(): Promise<ApiKeySettingRecord[]> {
    return await db.select().from(apiSettings) as ApiKeySettingRecord[]
  }

  /**
   * Create or update API settings for a provider
   */
  async upsert(input: CreateApiSettingInput): Promise<ApiKeySettingRecord> {
    const existing = await this.getByProvider(input.provider)

    if (existing) {
      // Update existing
      const updated = await db
        .update(apiSettings)
        .set({
          encryptedApiKey: input.encryptedApiKey,
          isConfigured: true,
          updatedAt: new Date(),
        })
        .where(eq(apiSettings.provider, input.provider))
        .returning()

      return updated[0] as ApiKeySettingRecord
    } else {
      // Create new
      const created = await db
        .insert(apiSettings)
        .values({
          id: nanoid(),
          provider: input.provider,
          encryptedApiKey: input.encryptedApiKey,
          isConfigured: true,
          updatedAt: new Date(),
        })
        .returning()

      return created[0] as ApiKeySettingRecord
    }
  }

  /**
   * Update API settings
   */
  async update(
    provider: AIProvider,
    input: UpdateApiSettingInput
  ): Promise<ApiKeySettingRecord | null> {
    const updated = await db
      .update(apiSettings)
      .set({
        ...input,
        updatedAt: new Date(),
      })
      .where(eq(apiSettings.provider, provider))
      .returning()

    return (updated[0] as ApiKeySettingRecord) || null
  }

  /**
   * Delete API settings for a provider
   */
  async delete(provider: AIProvider): Promise<boolean> {
    const result = await db
      .delete(apiSettings)
      .where(eq(apiSettings.provider, provider))
      .returning()

    return result.length > 0
  }

  /**
   * Check if a provider is configured
   */
  async isConfigured(provider: AIProvider): Promise<boolean> {
    const setting = await this.getByProvider(provider)
    return setting?.isConfigured ?? false
  }

  /**
   * Get all configured providers
   */
  async getConfiguredProviders(): Promise<AIProvider[]> {
    const settings = await db
      .select()
      .from(apiSettings)
      .where(eq(apiSettings.isConfigured, true))

    return settings.map((s: any) => s.provider as AIProvider)
  }
}

// Export singleton instance
export const apiSettingsRepository = new ApiSettingsRepository()
