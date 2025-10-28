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
    id: 'claude-sonnet-4-5-20250929',
    name: 'Claude Sonnet 4.5',
    provider: 'anthropic',
    description: 'Most advanced coding model with superior agentic capabilities',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'claude-haiku-4-5-20251001',
    name: 'Claude Haiku 4.5',
    provider: 'anthropic',
    description: 'Fast, cost-effective model with Sonnet-4 level coding performance',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'claude-opus-4-1-20250805',
    name: 'Claude Opus 4.1',
    provider: 'anthropic',
    description: 'Most powerful Claude model for highly complex tasks',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-sonnet-4-20250514',
    name: 'Claude Sonnet 4',
    provider: 'anthropic',
    description: 'Previous Sonnet generation, balanced performance',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-3-7-sonnet-20250219',
    name: 'Claude 3.7 Sonnet',
    provider: 'anthropic',
    description: 'Earlier Sonnet variant, still performant',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-opus-4-20250514',
    name: 'Claude Opus 4',
    provider: 'anthropic',
    description: 'Previous Opus generation',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    description: 'Legacy fast model',
    maxTokens: 200000,
    supportsVision: true,
    supportsTools: true,
  },
]

export const OPENAI_MODELS: ModelInfo[] = [
  {
    id: 'gpt-5-pro',
    name: 'GPT-5 Pro',
    provider: 'openai',
    description: 'Most powerful reasoning model with configurable effort levels',
    maxTokens: 256000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gpt-5',
    name: 'GPT-5',
    provider: 'openai',
    description: 'Flagship model for general-purpose and agentic use',
    maxTokens: 256000,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gpt-5-codex',
    name: 'GPT-5 Codex',
    provider: 'openai',
    description: 'Specialized for code generation and software engineering',
    maxTokens: 256000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-5-mini',
    name: 'GPT-5 Mini',
    provider: 'openai',
    description: 'Faster, more cost-effective version of GPT-5',
    maxTokens: 256000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-5-nano',
    name: 'GPT-5 Nano',
    provider: 'openai',
    description: 'Ultra-fast model for simple tasks',
    maxTokens: 256000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-5-chat-latest',
    name: 'GPT-5 Chat',
    provider: 'openai',
    description: 'Chat-optimized model with latest updates',
    maxTokens: 256000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'openai',
    description: 'Previous generation flagship model',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-4.1-mini',
    name: 'GPT-4.1 Mini',
    provider: 'openai',
    description: 'Smaller GPT-4.1 variant',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'Optimized GPT-4 multimodal variant',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'Fast, cost-efficient GPT-4o variant',
    maxTokens: 128000,
    supportsVision: true,
    supportsTools: true,
  },
]

export const GOOGLE_MODELS: ModelInfo[] = [
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'google',
    description: 'State-of-the-art reasoning model for complex problems',
    maxTokens: 1048576,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'google',
    description: 'Best price-performance balance',
    maxTokens: 1048576,
    supportsVision: true,
    supportsTools: true,
    recommended: true,
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    provider: 'google',
    description: 'Fastest model optimized for cost-efficiency',
    maxTokens: 1048576,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'google',
    description: 'Previous generation Flash model',
    maxTokens: 1048576,
    supportsVision: true,
    supportsTools: true,
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro (Legacy)',
    provider: 'google',
    description: 'Legacy Pro model with 2M token context',
    maxTokens: 2000000,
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
    maxTokens: 8000,
    recommendedModel: 'claude-sonnet-4-5-20250929',
  },
  discovery: {
    temperature: 0.5,
    maxTokens: 8000,
    recommendedModel: 'gemini-2.5-flash',
  },
  planning: {
    temperature: 0.7,
    maxTokens: 16000,
    recommendedModel: 'claude-sonnet-4-5-20250929',
  },
}
