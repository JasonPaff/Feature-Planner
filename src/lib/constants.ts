// Application constants
export const APP_NAME = 'Feature Planning Assistant'
export const APP_VERSION = '1.0.0'

// Database
export const DEFAULT_DATABASE_PATH = './data/app.db'

// Priority levels
export const PRIORITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
} as const

// Complexity levels
export const COMPLEXITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const

// Confidence levels
export const CONFIDENCE_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const

// Workflow steps
export const WORKFLOW_STEPS = {
  REFINEMENT: 1,
  DISCOVERY: 2,
  PLANNING: 3,
} as const

// AI Providers
export const AI_PROVIDERS = {
  ANTHROPIC: 'anthropic',
  OPENAI: 'openai',
  GOOGLE: 'google',
} as const
