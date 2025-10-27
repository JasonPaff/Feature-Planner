import { safeStorage } from 'electron'
import Database from 'better-sqlite3'

export type AIProvider = 'anthropic' | 'openai' | 'google'

export interface ApiKeySetting {
  provider: AIProvider
  isConfigured: boolean
}

/**
 * Service for securely managing API keys using Electron's safeStorage
 * API keys are encrypted at rest using OS-level encryption
 */
export class ApiKeyService {
  private db: Database.Database

  constructor(db: Database.Database) {
    this.db = db
  }

  /**
   * Store an API key securely
   * @param provider The AI provider (anthropic, openai, google)
   * @param apiKey The API key to store (will be encrypted)
   */
  async setApiKey(provider: AIProvider, apiKey: string): Promise<void> {
    if (!safeStorage.isEncryptionAvailable()) {
      throw new Error('Encryption is not available on this system')
    }

    // Encrypt the API key
    const encryptedKey = safeStorage.encryptString(apiKey)
    const encryptedBase64 = encryptedKey.toString('base64')

    // Store in database
    const existing = this.db
      .prepare('SELECT id FROM api_settings WHERE provider = ?')
      .get(provider)

    if (existing) {
      // Update existing
      this.db
        .prepare(
          `UPDATE api_settings
           SET encrypted_api_key = ?,
               is_configured = 1,
               updated_at = unixepoch()
           WHERE provider = ?`
        )
        .run(encryptedBase64, provider)
    } else {
      // Insert new
      const id = Date.now().toString(36) + Math.random().toString(36).substring(2)
      this.db
        .prepare(
          `INSERT INTO api_settings (id, provider, encrypted_api_key, is_configured, updated_at)
           VALUES (?, ?, ?, 1, unixepoch())`
        )
        .run(id, provider, encryptedBase64)
    }
  }

  /**
   * Retrieve and decrypt an API key
   * @param provider The AI provider
   * @returns The decrypted API key, or null if not found
   */
  async getApiKey(provider: AIProvider): Promise<string | null> {
    const result = this.db
      .prepare('SELECT encrypted_api_key FROM api_settings WHERE provider = ? AND is_configured = 1')
      .get(provider) as { encrypted_api_key: string | null } | undefined

    if (!result || !result.encrypted_api_key) {
      return null
    }

    if (!safeStorage.isEncryptionAvailable()) {
      throw new Error('Encryption is not available on this system')
    }

    try {
      // Decrypt the API key
      const encryptedBuffer = Buffer.from(result.encrypted_api_key, 'base64')
      const decryptedKey = safeStorage.decryptString(encryptedBuffer)
      return decryptedKey
    } catch (error) {
      console.error('Failed to decrypt API key:', error)
      return null
    }
  }

  /**
   * Check if an API key is configured for a provider
   */
  async isConfigured(provider: AIProvider): Promise<boolean> {
    const result = this.db
      .prepare('SELECT is_configured FROM api_settings WHERE provider = ?')
      .get(provider) as { is_configured: number } | undefined

    return result?.is_configured === 1
  }

  /**
   * Get all configured providers
   */
  async getConfiguredProviders(): Promise<AIProvider[]> {
    const results = this.db
      .prepare('SELECT provider FROM api_settings WHERE is_configured = 1')
      .all() as { provider: string }[]

    return results.map((r) => r.provider as AIProvider)
  }

  /**
   * Get all API key settings (without the actual keys)
   */
  async getAllSettings(): Promise<ApiKeySetting[]> {
    const results = this.db
      .prepare('SELECT provider, is_configured FROM api_settings')
      .all() as { provider: string; is_configured: number }[]

    return results.map((r) => ({
      provider: r.provider as AIProvider,
      isConfigured: r.is_configured === 1,
    }))
  }

  /**
   * Delete an API key
   */
  async deleteApiKey(provider: AIProvider): Promise<void> {
    this.db
      .prepare(
        `UPDATE api_settings
         SET encrypted_api_key = NULL,
             is_configured = 0,
             updated_at = unixepoch()
         WHERE provider = ?`
      )
      .run(provider)
  }

  /**
   * Test if an API key is valid by attempting to decrypt it
   */
  async validateApiKey(provider: AIProvider): Promise<boolean> {
    try {
      const apiKey = await this.getApiKey(provider)
      return apiKey !== null && apiKey.length > 0
    } catch (error) {
      return false
    }
  }

  /**
   * Check if safeStorage is available on this system
   */
  isEncryptionAvailable(): boolean {
    return safeStorage.isEncryptionAvailable()
  }
}
