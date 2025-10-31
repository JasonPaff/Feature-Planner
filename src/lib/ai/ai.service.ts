import { generateText, streamText, generateObject, streamObject, LanguageModel, DeepPartial } from 'ai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createOpenAI } from '@ai-sdk/openai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { retry } from '../utils/retry'
import { z } from 'zod'

export type AIProvider = 'anthropic' | 'openai' | 'google'

export interface AIServiceConfig {
  provider: AIProvider
  modelName: string
  temperature?: number
  maxOutputTokens?: number
  apiKey: string
}

export interface GenerateTextOptions {
  prompt: string
  systemPrompt?: string
  temperature?: number
  maxOutputTokens?: number
}

export interface StreamTextOptions extends GenerateTextOptions {
  onChunk?: (text: string) => void
  onFinish?: (result: { text: string; usage: any }) => void
  onError?: (error: Error) => void
}

/**
 * AI Service for interacting with different LLM providers
 * Supports Anthropic (Claude), OpenAI (GPT), and Google (Gemini)
 */
export class AIService {
  private provider: AIProvider
  private modelName: string
  private defaultTemperature: number
  private defaultMaxOutputTokens: number
  private model: LanguageModel

  constructor(config: AIServiceConfig) {
    this.provider = config.provider
    this.modelName = config.modelName
    this.defaultTemperature = config.temperature ?? 0.7
    this.defaultMaxOutputTokens = config.maxOutputTokens ?? 4000

    // Initialize the appropriate provider
    this.model = this.initializeModel(config.apiKey)
  }

  /**
   * Initialize the language model based on provider
   */
  private initializeModel(apiKey: string): LanguageModel {
    switch (this.provider) {
      case 'anthropic': {
        const anthropic = createAnthropic({ apiKey })
        return anthropic(this.modelName)
      }
      case 'openai': {
        const openai = createOpenAI({ apiKey })
        return openai(this.modelName)
      }
      case 'google': {
        const google = createGoogleGenerativeAI({ apiKey })
        return google(this.modelName)
      }
      default:
        throw new Error(`Unsupported provider: ${this.provider}`)
    }
  }

  /**
   * Generate text synchronously (waits for complete response)
   */
  async generateText(options: GenerateTextOptions): Promise<{
    text: string
    usage: {
      promptTokens: number
      completionTokens: number
      totalTokens: number
    }
    finishReason: string
  }> {
    return retry(
      async () => {
        try {
          const result = await generateText({
            model: this.model,
            prompt: options.prompt,
            system: options.systemPrompt,
            temperature: options.temperature ?? this.defaultTemperature,
            maxOutputTokens: options.maxOutputTokens ?? this.defaultMaxOutputTokens,
          })

          return {
            text: result.text,
            usage: {
              promptTokens: result.usage.inputTokens || 0,
              completionTokens: result.usage.outputTokens || 0,
              totalTokens: result.usage.totalTokens || 0,
            },
            finishReason: result.finishReason,
          }
        } catch (error) {
          throw this.handleError(error)
        }
      },
      {
        maxAttempts: 3,
        initialDelay: 1000,
        onRetry: (error, attempt) => {
          console.warn(
            `Retrying AI request (attempt ${attempt}):`,
            error.message
          )
        },
      }
    )
  }

  /**
   * Stream text with real-time updates
   */
  async streamText(options: StreamTextOptions): Promise<{
    text: string
    usage: {
      promptTokens: number
      completionTokens: number
      totalTokens: number
    }
    finishReason: string
  }> {
    try {
      const result = streamText({
        model: this.model,
        prompt: options.prompt,
        system: options.systemPrompt,
        temperature: options.temperature ?? this.defaultTemperature,
        maxOutputTokens: options.maxOutputTokens ?? this.defaultMaxOutputTokens,
        onChunk: options.onChunk
          ? ({ chunk }) => {
              if (chunk.type === 'text-delta') {
                options.onChunk!(chunk.text)
              }
            }
          : undefined,
        onFinish: options.onFinish
          ? ({ text, usage }) => {
              options.onFinish!({ text, usage })
            }
          : undefined,
        onError: options.onError
          ? ({ error }) => {
              options.onError!(error as Error)
            }
          : undefined,
      })

      // Wait for the stream to complete and return the final result
      const text = await result.text
      const usage = await result.usage
      const finishReason = await result.finishReason

      return {
        text,
        usage: {
          promptTokens: usage.inputTokens || 0,
          completionTokens: usage.outputTokens || 0,
          totalTokens: usage.totalTokens || 0,
        },
        finishReason,
      }
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Get the readable stream for custom handling
   */
  async getTextStream(options: GenerateTextOptions): Promise<ReadableStream<string>> {
    try {
      const result = streamText({
        model: this.model,
        prompt: options.prompt,
        system: options.systemPrompt,
        temperature: options.temperature ?? this.defaultTemperature,
        maxOutputTokens: options.maxOutputTokens ?? this.defaultMaxOutputTokens,
      })

      return result.textStream
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Handle and transform errors into meaningful messages
   */
  private handleError(error: unknown): Error {
    if (error instanceof Error) {
      // Check for common API errors
      if (error.message.includes('API key')) {
        return new Error(`Invalid API key for ${this.provider}`)
      }
      if (error.message.includes('rate limit')) {
        return new Error(`Rate limit exceeded for ${this.provider}`)
      }
      if (error.message.includes('quota')) {
        return new Error(`Quota exceeded for ${this.provider}`)
      }
      if (error.message.includes('model')) {
        return new Error(`Model ${this.modelName} not found or not available`)
      }
      return error
    }
    return new Error(`Unknown error occurred: ${String(error)}`)
  }

  /**
   * Generate a structured object using Zod schema validation
   */
  async generateObject<T extends z.ZodTypeAny>(options: {
    prompt: string
    systemPrompt?: string
    schema: T
    schemaName?: string
    schemaDescription?: string
    temperature?: number
    maxOutputTokens?: number
  }): Promise<z.infer<T>> {
    return retry<z.infer<T>>(
      async () => {
        try {
          const result = await generateObject({
            model: this.model,
            schema: options.schema,
            schemaName: options.schemaName,
            schemaDescription: options.schemaDescription,
            prompt: options.prompt,
            system: options.systemPrompt,
            temperature: options.temperature ?? this.defaultTemperature,
            maxOutputTokens: options.maxOutputTokens ?? this.defaultMaxOutputTokens,
          })

          return result.object as z.infer<T>
        } catch (error) {
          throw this.handleError(error)
        }
      },
      {
        maxAttempts: 3,
        initialDelay: 1000,
        onRetry: (error, attempt) => {
          console.warn(
            `Retrying AI object generation (attempt ${attempt}):`,
            error.message
          )
        },
      }
    )
  }

  /**
   * Stream a structured object using Zod schema validation
   */
  async streamObject<T extends z.ZodTypeAny>(options: {
    prompt: string
    systemPrompt?: string
    schema: T
    schemaName?: string
    schemaDescription?: string
    temperature?: number
    maxOutputTokens?: number
    onPartialObject?: (partialObject: DeepPartial<z.infer<T>>) => void
    onFinish?: (result: { object: z.infer<T>; usage: any }) => void
    onError?: (error: Error) => void
  }): Promise<z.infer<T>> {
    try {
      const result = streamObject({
        model: this.model,
        schema: options.schema,
        schemaName: options.schemaName,
        schemaDescription: options.schemaDescription,
        prompt: options.prompt,
        system: options.systemPrompt,
        temperature: options.temperature ?? this.defaultTemperature,
        maxOutputTokens: options.maxOutputTokens ?? this.defaultMaxOutputTokens,
        onFinish: options.onFinish
          ? ({ object, usage }) => {
              if (object) {
                options.onFinish!({ object: object as z.infer<T>, usage })
              }
            }
          : undefined,
        onError: options.onError
          ? ({ error }) => {
              options.onError!(error as Error)
            }
          : undefined,
      })

      // Consume the partial object stream if callback provided
      // This runs in parallel with waiting for the final object
      const streamConsumptionPromise = options.onPartialObject
        ? (async () => {
            try {
              for await (const partialObject of result.partialObjectStream) {
                options.onPartialObject!(partialObject as DeepPartial<z.infer<T>>)
              }
            } catch (error) {
              console.error('Error in partial object stream:', error)
              // Don't rethrow - we still want to return the final object if possible
            }
          })()
        : Promise.resolve()

      // Wait for both the final object and stream consumption
      const [finalObject] = await Promise.all([
        result.object,
        streamConsumptionPromise,
      ])

      if (!finalObject) {
        throw new Error('No object generated from stream')
      }

      return finalObject as z.infer<T>
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Test the connection with a simple prompt
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.generateText({
        prompt: 'Say "OK" if you can read this.',
        maxOutputTokens: 10,
      })
      return true
    } catch (error) {
      return false
    }
  }

  /**
   * Get provider info
   */
  getProviderInfo(): {
    provider: AIProvider
    modelName: string
    temperature: number
    maxOutputTokens: number
  } {
    return {
      provider: this.provider,
      modelName: this.modelName,
      temperature: this.defaultTemperature,
      maxOutputTokens: this.defaultMaxOutputTokens,
    }
  }
}

/**
 * Factory function to create an AI service instance
 */
export async function createAIService(
  config: AIServiceConfig
): Promise<AIService> {
  return new AIService(config)
}
