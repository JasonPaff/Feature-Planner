/**
 * Supported AI models for different providers
 * Based on AI SDK v5 capabilities
 */

export type AIProvider = 'anthropic' | 'openai' | 'google'

export interface ModelInfo {
  id: string
  name: string
  provider: AIProvider
  description: string
  maxTokens: number
  supportsVision?: boolean
  supportsTools?: boolean
  recommended?: boolean
}

export const ANTHROPIC_MODELS: ModelInfo[] = [
  {
    id: 'claude-opus-4-1',
    name: 'Claude Opus 4.1',
    provider: 'anthropic',
    description: 'Most powerful Claude model, best for complex tasks',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'claude-opus-4-0',
    name: 'Claude Opus 4.0',
    provider: 'anthropic',
    description: 'Previous generation flagship model',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-sonnet-4-0',
    name: 'Claude Sonnet 4.0',
    provider: 'anthropic',
    description: 'Balanced performance and speed',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'claude-3-7-sonnet-latest',
    name: 'Claude 3.7 Sonnet',
    provider: 'anthropic',
    description: 'Latest Sonnet model with improved performance',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-3-5-haiku-latest',
    name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    description: 'Fast and efficient model',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet (Legacy)',
    provider: 'anthropic',
    description: 'Legacy version for compatibility',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
]

export const OPENAI_MODELS: ModelInfo[] = [
  {
    id: 'gpt-5',
    name: 'GPT-5',
    provider: 'openai',
    description: 'Most advanced OpenAI model',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gpt-5-mini',
    name: 'GPT-5 Mini',
    provider: 'openai',
    description: 'Smaller, faster version of GPT-5',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-5-nano',
    name: 'GPT-5 Nano',
    provider: 'openai',
    description: 'Ultra-fast model for simple tasks',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-5-codex',
    name: 'GPT-5 Codex',
    provider: 'openai',
    description: 'Specialized for code generation',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-5-chat-latest',
    name: 'GPT-5 Chat (Latest)',
    provider: 'openai',
    description: 'Latest chat-optimized model',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gpt-4-turbo-preview',
    name: 'GPT-4 Turbo',
    provider: 'openai',
    description: 'Previous generation turbo model',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'Optimized GPT-4 variant',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
]

export const GOOGLE_MODELS: ModelInfo[] = [
  {
    id: 'gemini-2.0-flash-exp',
    name: 'Gemini 2.0 Flash (Experimental)',
    provider: 'google',
    description: 'Latest experimental Gemini model',
    maxTokens: 100000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'google',
    description: 'Most capable Gemini model',
    maxTokens: 2000000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'google',
    description: 'Fast and efficient Gemini model',
    maxTokens: 1000000,
    supportsVision: true,
    supportsTools: true,
  },
]

export const ALL_MODELS: ModelInfo[] = [
  ...ANTHROPIC_MODELS,
  ...OPENAI_MODELS,
  ...GOOGLE_MODELS,
]

export function getModelsByProvider(provider: AIProvider): ModelInfo[] {
  switch (provider) {
    case 'anthropic':
      return ANTHROPIC_MODELS
    case 'openai':
      return OPENAI_MODELS
    case 'google':
      return GOOGLE_MODELS
    default:
      return []
  }
}

export function getModelInfo(modelId: string): ModelInfo | undefined {
  return ALL_MODELS.find((m) => m.id === modelId)
}

export function getRecommendedModel(provider: AIProvider): ModelInfo | undefined {
  const models = getModelsByProvider(provider)
  return models.find((m) => m.recommended) || models[0]
}

/**
 * Default agent configurations based on AI Agent Specifications document
 */
export const DEFAULT_AGENT_CONFIGS = {
  refinement: {
    temperature: 0.7,
    maxTokens: 4000,
    recommendedModel: 'claude-sonnet-4-0',
  },
  discovery: {
    temperature: 0.5,
    maxTokens: 8000,
    recommendedModel: 'gpt-5',
  },
  planning: {
    temperature: 0.7,
    maxTokens: 8000,
    recommendedModel: 'claude-sonnet-4-0',
  },
}
