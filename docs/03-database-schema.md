# Database Schema & Data Models

## Document Information
- **Project Name**: Feature Planning Assistant
- **Version**: 1.0.0
- **Last Updated**: 2025-10-26
- **Database**: SQLite with Drizzle ORM

---

## 1. Schema Overview

### 1.1 Entity Relationship Diagram

```
┌──────────────┐
│   projects   │
└──────┬───────┘
       │
       │ 1:N
       │
       ├─────────────────┬────────────────────┬──────────────────┐
       │                 │                    │                  │
       ▼                 ▼                    ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  ┌─────────────┐
│feature_plans │  │project_context│  │  agent_configs  │  │api_settings │
└──────┬───────┘  │    _files    │  │  (user presets) │  └─────────────┘
       │          └──────────────┘  └─────────────────┘
       │ 1:N
       │
       ├────────────────┬─────────────────┬──────────────────┐
       │                │                 │                  │
       ▼                ▼                 ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│plan_versions │  │discovered_   │  │implementation│  │  step_files  │
│              │  │   files      │  │   _steps     │  │              │
└──────────────┘  └──────────────┘  └──────┬───────┘  └──────────────┘
                                            │
                                            │ M:N
                                            │
                                            ▼
                                    ┌──────────────┐
                                    │  step_       │
                                    │ dependencies │
                                    └──────────────┘
```

### 1.2 Tables Summary

| Table Name | Purpose | Row Estimate |
|------------|---------|--------------|
| projects | Store project configurations | 10-100 |
| project_context_files | Track selected context files per project | 10-50 per project |
| feature_plans | Store feature planning workflows | 50-500 per project |
| plan_versions | Version history for implementation plans | 5-20 per plan |
| discovered_files | AI-discovered relevant files | 10-100 per plan |
| implementation_steps | Detailed implementation steps | 5-30 per plan |
| step_files | Files affected by each step | 1-10 per step |
| step_dependencies | Dependencies between steps | 0-10 per step |
| agent_configs | User-defined agent presets | 5-20 total |
| api_settings | Encrypted API keys and settings | 3-5 total |

---

## 2. Complete Schema Definition (Drizzle ORM)

### 2.1 Projects Table

```typescript
// schema/projects.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  name: text('name').notNull(),
  description: text('description'),
  rootPath: text('root_path').notNull(),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
```

**Indexes**:
```typescript
export const projectsIndexes = {
  createdAtIdx: index('idx_projects_created_at').on(projects.createdAt),
  nameIdx: index('idx_projects_name').on(projects.name)
}
```

### 2.2 Project Context Files Table

```typescript
// schema/project-context-files.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { projects } from './projects'

export const projectContextFiles = sqliteTable('project_context_files', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),

  filePath: text('file_path').notNull(), // Relative to project root
  fileType: text('file_type').notNull(), // 'readme', 'package_json', 'config', 'other'
  displayName: text('display_name').notNull(),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type ProjectContextFile = typeof projectContextFiles.$inferSelect
export type NewProjectContextFile = typeof projectContextFiles.$inferInsert
```

**Indexes**:
```typescript
export const projectContextFilesIndexes = {
  projectIdIdx: index('idx_project_context_files_project_id')
    .on(projectContextFiles.projectId)
}
```

### 2.3 Feature Plans Table

```typescript
// schema/feature-plans.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { projects } from './projects'

export const featurePlans = sqliteTable('feature_plans', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),

  name: text('name').notNull(),
  description: text('description'),

  // Step 1: Feature Request
  originalRequest: text('original_request').notNull(),
  refinedRequest: text('refined_request'),
  refinementAgentConfigId: text('refinement_agent_config_id')
    .references(() => agentConfigs.id, { onDelete: 'set null' }),

  // Workflow state
  currentStep: integer('current_step').notNull().default(1), // 1, 2, or 3
  isCompleted: integer('is_completed', { mode: 'boolean' }).notNull().default(false),

  // Step-specific agent configs
  fileDiscoveryAgentConfigId: text('file_discovery_agent_config_id')
    .references(() => agentConfigs.id, { onDelete: 'set null' }),
  implementationAgentConfigId: text('implementation_agent_config_id')
    .references(() => agentConfigs.id, { onDelete: 'set null' }),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  completedAt: integer('completed_at', { mode: 'timestamp' })
})

export type FeaturePlan = typeof featurePlans.$inferSelect
export type NewFeaturePlan = typeof featurePlans.$inferInsert
```

**Indexes**:
```typescript
export const featurePlansIndexes = {
  projectIdIdx: index('idx_feature_plans_project_id').on(featurePlans.projectId),
  createdAtIdx: index('idx_feature_plans_created_at').on(featurePlans.createdAt),
  currentStepIdx: index('idx_feature_plans_current_step').on(featurePlans.currentStep)
}
```

### 2.4 Plan Versions Table

```typescript
// schema/plan-versions.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { featurePlans } from './feature-plans'

export const planVersions = sqliteTable('plan_versions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  planId: text('plan_id')
    .notNull()
    .references(() => featurePlans.id, { onDelete: 'cascade' }),

  versionNumber: integer('version_number').notNull(),

  // Snapshot of plan state at this version
  snapshot: text('snapshot', { mode: 'json' }).notNull(), // JSON of full plan data

  // What triggered this version
  changeType: text('change_type').notNull(), // 'generation', 'manual_edit', 'regeneration'
  changeDescription: text('change_description'),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type PlanVersion = typeof planVersions.$inferSelect
export type NewPlanVersion = typeof planVersions.$inferInsert
```

**Indexes**:
```typescript
export const planVersionsIndexes = {
  planIdIdx: index('idx_plan_versions_plan_id').on(planVersions.planId),
  versionNumberIdx: index('idx_plan_versions_version_number')
    .on(planVersions.planId, planVersions.versionNumber)
}
```

### 2.5 Discovered Files Table

```typescript
// schema/discovered-files.ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'
import { featurePlans } from './feature-plans'

export const discoveredFiles = sqliteTable('discovered_files', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  planId: text('plan_id')
    .notNull()
    .references(() => featurePlans.id, { onDelete: 'cascade' }),

  // File information
  filePath: text('file_path').notNull(), // Relative to project root
  absolutePath: text('absolute_path').notNull(),

  // AI-generated metadata
  priority: text('priority').notNull(), // 'critical', 'high', 'medium', 'low'
  relevanceDescription: text('relevance_description').notNull(),
  role: text('role').notNull(), // 'data_model', 'api_endpoint', 'ui_component', etc.
  currentFunctionality: text('current_functionality'),
  keyExports: text('key_exports'), // Comma-separated or JSON array
  integrationPoints: text('integration_points'),
  featureRelationship: text('feature_relationship'),

  // User modifications
  isManuallyAdded: integer('is_manually_added', { mode: 'boolean' })
    .notNull()
    .default(false),
  isManuallyRemoved: integer('is_manually_removed', { mode: 'boolean' })
    .notNull()
    .default(false),

  // Ordering
  displayOrder: integer('display_order').notNull(),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type DiscoveredFile = typeof discoveredFiles.$inferSelect
export type NewDiscoveredFile = typeof discoveredFiles.$inferInsert
```

**Indexes**:
```typescript
export const discoveredFilesIndexes = {
  planIdIdx: index('idx_discovered_files_plan_id').on(discoveredFiles.planId),
  priorityIdx: index('idx_discovered_files_priority').on(discoveredFiles.priority),
  displayOrderIdx: index('idx_discovered_files_display_order')
    .on(discoveredFiles.planId, discoveredFiles.displayOrder)
}
```

### 2.6 Implementation Steps Table

```typescript
// schema/implementation-steps.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { featurePlans } from './feature-plans'

export const implementationSteps = sqliteTable('implementation_steps', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  planId: text('plan_id')
    .notNull()
    .references(() => featurePlans.id, { onDelete: 'cascade' }),

  // Step information
  stepNumber: integer('step_number').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  detailedInstructions: text('detailed_instructions').notNull(),

  // Complexity and confidence
  estimatedComplexity: text('estimated_complexity').notNull(), // 'low', 'medium', 'high'
  estimatedTime: text('estimated_time'), // e.g., '30 minutes', '2 hours'
  confidenceLevel: text('confidence_level').notNull(), // 'high', 'medium', 'low'

  // Success criteria
  successCriteria: text('success_criteria', { mode: 'json' }).notNull(), // Array of criteria
  qualityGates: text('quality_gates', { mode: 'json' }).notNull(), // Array of gates

  // Important information
  considerations: text('considerations', { mode: 'json' }), // Array of considerations
  assumptions: text('assumptions', { mode: 'json' }), // Array of assumptions
  warnings: text('warnings', { mode: 'json' }), // Array of warnings

  // User modifications
  isManuallyAdded: integer('is_manually_added', { mode: 'boolean' })
    .notNull()
    .default(false),
  isManuallyEdited: integer('is_manually_edited', { mode: 'boolean' })
    .notNull()
    .default(false),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type ImplementationStep = typeof implementationSteps.$inferSelect
export type NewImplementationStep = typeof implementationSteps.$inferInsert
```

**Indexes**:
```typescript
export const implementationStepsIndexes = {
  planIdIdx: index('idx_implementation_steps_plan_id')
    .on(implementationSteps.planId),
  stepNumberIdx: index('idx_implementation_steps_step_number')
    .on(implementationSteps.planId, implementationSteps.stepNumber)
}
```

### 2.7 Step Files Table

```typescript
// schema/step-files.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { implementationSteps } from './implementation-steps'

export const stepFiles = sqliteTable('step_files', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  stepId: text('step_id')
    .notNull()
    .references(() => implementationSteps.id, { onDelete: 'cascade' }),

  filePath: text('file_path').notNull(), // Relative to project root

  // File action
  action: text('action').notNull(), // 'create', 'modify', 'remove'

  // Change details
  changeType: text('change_type'), // 'add_function', 'modify_function', 'add_import', etc.
  changeDescription: text('change_description').notNull(),
  specificChanges: text('specific_changes', { mode: 'json' }), // Detailed changes

  // Ordering
  displayOrder: integer('display_order').notNull(),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type StepFile = typeof stepFiles.$inferSelect
export type NewStepFile = typeof stepFiles.$inferInsert
```

**Indexes**:
```typescript
export const stepFilesIndexes = {
  stepIdIdx: index('idx_step_files_step_id').on(stepFiles.stepId),
  displayOrderIdx: index('idx_step_files_display_order')
    .on(stepFiles.stepId, stepFiles.displayOrder)
}
```

### 2.8 Step Dependencies Table

```typescript
// schema/step-dependencies.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { implementationSteps } from './implementation-steps'

export const stepDependencies = sqliteTable('step_dependencies', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  stepId: text('step_id')
    .notNull()
    .references(() => implementationSteps.id, { onDelete: 'cascade' }),

  dependsOnStepId: text('depends_on_step_id')
    .notNull()
    .references(() => implementationSteps.id, { onDelete: 'cascade' }),

  dependencyType: text('dependency_type').notNull(), // 'required', 'recommended'
  reason: text('reason'),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type StepDependency = typeof stepDependencies.$inferSelect
export type NewStepDependency = typeof stepDependencies.$inferInsert
```

**Indexes**:
```typescript
export const stepDependenciesIndexes = {
  stepIdIdx: index('idx_step_dependencies_step_id').on(stepDependencies.stepId),
  dependsOnIdx: index('idx_step_dependencies_depends_on')
    .on(stepDependencies.dependsOnStepId)
}
```

### 2.9 Agent Configs Table

```typescript
// schema/agent-configs.ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const agentConfigs = sqliteTable('agent_configs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  name: text('name').notNull(), // User-friendly name
  description: text('description'),

  // Agent type
  agentType: text('agent_type').notNull(), // 'refinement', 'discovery', 'implementation'

  // Model configuration
  provider: text('provider').notNull(), // 'anthropic', 'openai', 'google'
  modelName: text('model_name').notNull(), // e.g., 'claude-3-5-sonnet-20241022'

  // Generation parameters
  temperature: real('temperature').notNull().default(0.7),
  maxTokens: integer('max_tokens').notNull().default(4000),
  topP: real('top_p'),
  topK: integer('top_k'),
  frequencyPenalty: real('frequency_penalty'),
  presencePenalty: real('presence_penalty'),

  // Prompt configuration
  systemPrompt: text('system_prompt').notNull(),
  userPromptTemplate: text('user_prompt_template').notNull(),

  // Additional settings
  additionalSettings: text('additional_settings', { mode: 'json' }),

  // Preset management
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  isUserDefined: integer('is_user_defined', { mode: 'boolean' })
    .notNull()
    .default(true),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type AgentConfig = typeof agentConfigs.$inferSelect
export type NewAgentConfig = typeof agentConfigs.$inferInsert
```

**Indexes**:
```typescript
export const agentConfigsIndexes = {
  agentTypeIdx: index('idx_agent_configs_agent_type').on(agentConfigs.agentType),
  isDefaultIdx: index('idx_agent_configs_is_default').on(agentConfigs.isDefault)
}
```

### 2.10 API Settings Table

```typescript
// schema/api-settings.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const apiSettings = sqliteTable('api_settings', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),

  provider: text('provider').notNull().unique(), // 'anthropic', 'openai', 'google'

  // Encrypted API key (stored as base64 encrypted string)
  encryptedApiKey: text('encrypted_api_key').notNull(),

  // Additional provider-specific settings
  settings: text('settings', { mode: 'json' }),

  // Status
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),

  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
})

export type ApiSetting = typeof apiSettings.$inferSelect
export type NewApiSetting = typeof apiSettings.$inferInsert
```

**Indexes**:
```typescript
export const apiSettingsIndexes = {
  providerIdx: index('idx_api_settings_provider').on(apiSettings.provider)
}
```

---

## 3. Relationships Definition

```typescript
// schema/relations.ts
import { relations } from 'drizzle-orm'
import * as schema from './index'

export const projectsRelations = relations(schema.projects, ({ many }) => ({
  featurePlans: many(schema.featurePlans),
  contextFiles: many(schema.projectContextFiles)
}))

export const featurePlansRelations = relations(schema.featurePlans, ({ one, many }) => ({
  project: one(schema.projects, {
    fields: [schema.featurePlans.projectId],
    references: [schema.projects.id]
  }),
  discoveredFiles: many(schema.discoveredFiles),
  implementationSteps: many(schema.implementationSteps),
  versions: many(schema.planVersions),
  refinementAgentConfig: one(schema.agentConfigs, {
    fields: [schema.featurePlans.refinementAgentConfigId],
    references: [schema.agentConfigs.id]
  }),
  fileDiscoveryAgentConfig: one(schema.agentConfigs, {
    fields: [schema.featurePlans.fileDiscoveryAgentConfigId],
    references: [schema.agentConfigs.id]
  }),
  implementationAgentConfig: one(schema.agentConfigs, {
    fields: [schema.featurePlans.implementationAgentConfigId],
    references: [schema.agentConfigs.id]
  })
}))

export const discoveredFilesRelations = relations(schema.discoveredFiles, ({ one }) => ({
  plan: one(schema.featurePlans, {
    fields: [schema.discoveredFiles.planId],
    references: [schema.featurePlans.id]
  })
}))

export const implementationStepsRelations = relations(
  schema.implementationSteps,
  ({ one, many }) => ({
    plan: one(schema.featurePlans, {
      fields: [schema.implementationSteps.planId],
      references: [schema.featurePlans.id]
    }),
    files: many(schema.stepFiles),
    dependencies: many(schema.stepDependencies, {
      relationName: 'step_dependencies'
    }),
    dependents: many(schema.stepDependencies, {
      relationName: 'depends_on_step'
    })
  })
)

export const stepFilesRelations = relations(schema.stepFiles, ({ one }) => ({
  step: one(schema.implementationSteps, {
    fields: [schema.stepFiles.stepId],
    references: [schema.implementationSteps.id]
  })
}))

export const stepDependenciesRelations = relations(
  schema.stepDependencies,
  ({ one }) => ({
    step: one(schema.implementationSteps, {
      fields: [schema.stepDependencies.stepId],
      references: [schema.implementationSteps.id],
      relationName: 'step_dependencies'
    }),
    dependsOnStep: one(schema.implementationSteps, {
      fields: [schema.stepDependencies.dependsOnStepId],
      references: [schema.implementationSteps.id],
      relationName: 'depends_on_step'
    })
  })
)

export const planVersionsRelations = relations(schema.planVersions, ({ one }) => ({
  plan: one(schema.featurePlans, {
    fields: [schema.planVersions.planId],
    references: [schema.featurePlans.id]
  })
}))

export const projectContextFilesRelations = relations(
  schema.projectContextFiles,
  ({ one }) => ({
    project: one(schema.projects, {
      fields: [schema.projectContextFiles.projectId],
      references: [schema.projects.id]
    })
  })
)
```

---

## 4. Type Definitions & DTOs

### 4.1 Aggregate Types

```typescript
// types/aggregates.ts

export interface ProjectWithPlans extends Project {
  featurePlans: FeaturePlan[]
  contextFiles: ProjectContextFile[]
}

export interface FeaturePlanWithDetails extends FeaturePlan {
  project: Project
  discoveredFiles: DiscoveredFile[]
  implementationSteps: ImplementationStepWithDetails[]
  versions: PlanVersion[]
}

export interface ImplementationStepWithDetails extends ImplementationStep {
  files: StepFile[]
  dependencies: StepDependency[]
}

export interface CompletePlan {
  plan: FeaturePlan
  project: Project
  discoveredFiles: DiscoveredFile[]
  implementationSteps: ImplementationStepWithDetails[]
  versions: PlanVersion[]
  agentConfigs: {
    refinement?: AgentConfig
    fileDiscovery?: AgentConfig
    implementation?: AgentConfig
  }
}
```

### 4.2 Data Transfer Objects (DTOs)

```typescript
// types/dtos.ts

// Project DTOs
export interface CreateProjectDTO {
  name: string
  description?: string
  rootPath: string
  contextFilePaths?: string[]
}

export interface UpdateProjectDTO {
  name?: string
  description?: string
  rootPath?: string
}

// Feature Plan DTOs
export interface CreateFeaturePlanDTO {
  projectId: string
  name: string
  description?: string
  originalRequest: string
}

export interface UpdateFeaturePlanDTO {
  name?: string
  description?: string
  refinedRequest?: string
  currentStep?: number
  isCompleted?: boolean
  refinementAgentConfigId?: string
  fileDiscoveryAgentConfigId?: string
  implementationAgentConfigId?: string
}

// Discovered File DTOs
export interface CreateDiscoveredFileDTO {
  planId: string
  filePath: string
  absolutePath: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  relevanceDescription: string
  role: string
  currentFunctionality?: string
  keyExports?: string
  integrationPoints?: string
  featureRelationship?: string
  isManuallyAdded?: boolean
  displayOrder: number
}

// Implementation Step DTOs
export interface CreateImplementationStepDTO {
  planId: string
  stepNumber: number
  title: string
  description: string
  detailedInstructions: string
  estimatedComplexity: 'low' | 'medium' | 'high'
  estimatedTime?: string
  confidenceLevel: 'high' | 'medium' | 'low'
  successCriteria: string[]
  qualityGates: string[]
  considerations?: string[]
  assumptions?: string[]
  warnings?: string[]
  files: CreateStepFileDTO[]
  dependencies?: CreateStepDependencyDTO[]
}

export interface CreateStepFileDTO {
  filePath: string
  action: 'create' | 'modify' | 'remove'
  changeType?: string
  changeDescription: string
  specificChanges?: Record<string, unknown>
  displayOrder: number
}

export interface CreateStepDependencyDTO {
  dependsOnStepId: string
  dependencyType: 'required' | 'recommended'
  reason?: string
}

// Agent Config DTOs
export interface CreateAgentConfigDTO {
  name: string
  description?: string
  agentType: 'refinement' | 'discovery' | 'implementation'
  provider: 'anthropic' | 'openai' | 'google'
  modelName: string
  temperature?: number
  maxTokens?: number
  topP?: number
  topK?: number
  frequencyPenalty?: number
  presencePenalty?: number
  systemPrompt: string
  userPromptTemplate: string
  additionalSettings?: Record<string, unknown>
  isDefault?: boolean
}

export interface UpdateAgentConfigDTO {
  name?: string
  description?: string
  temperature?: number
  maxTokens?: number
  topP?: number
  topK?: number
  frequencyPenalty?: number
  presencePenalty?: number
  systemPrompt?: string
  userPromptTemplate?: string
  additionalSettings?: Record<string, unknown>
}
```

---

## 5. Migrations

### 5.1 Initial Migration

```typescript
// migrations/0000_initial.sql

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- Projects table
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  root_path TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX idx_projects_created_at ON projects(created_at);
CREATE INDEX idx_projects_name ON projects(name);

-- Project context files
CREATE TABLE project_context_files (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE INDEX idx_project_context_files_project_id ON project_context_files(project_id);

-- Agent configs
CREATE TABLE agent_configs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  agent_type TEXT NOT NULL,
  provider TEXT NOT NULL,
  model_name TEXT NOT NULL,
  temperature REAL NOT NULL DEFAULT 0.7,
  max_tokens INTEGER NOT NULL DEFAULT 4000,
  top_p REAL,
  top_k INTEGER,
  frequency_penalty REAL,
  presence_penalty REAL,
  system_prompt TEXT NOT NULL,
  user_prompt_template TEXT NOT NULL,
  additional_settings TEXT,
  is_default INTEGER NOT NULL DEFAULT 0,
  is_user_defined INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX idx_agent_configs_agent_type ON agent_configs(agent_type);
CREATE INDEX idx_agent_configs_is_default ON agent_configs(is_default);

-- Feature plans
CREATE TABLE feature_plans (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  original_request TEXT NOT NULL,
  refined_request TEXT,
  refinement_agent_config_id TEXT,
  current_step INTEGER NOT NULL DEFAULT 1,
  is_completed INTEGER NOT NULL DEFAULT 0,
  file_discovery_agent_config_id TEXT,
  implementation_agent_config_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (refinement_agent_config_id) REFERENCES agent_configs(id) ON DELETE SET NULL,
  FOREIGN KEY (file_discovery_agent_config_id) REFERENCES agent_configs(id) ON DELETE SET NULL,
  FOREIGN KEY (implementation_agent_config_id) REFERENCES agent_configs(id) ON DELETE SET NULL
);

CREATE INDEX idx_feature_plans_project_id ON feature_plans(project_id);
CREATE INDEX idx_feature_plans_created_at ON feature_plans(created_at);
CREATE INDEX idx_feature_plans_current_step ON feature_plans(current_step);

-- Plan versions
CREATE TABLE plan_versions (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  snapshot TEXT NOT NULL,
  change_type TEXT NOT NULL,
  change_description TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (plan_id) REFERENCES feature_plans(id) ON DELETE CASCADE
);

CREATE INDEX idx_plan_versions_plan_id ON plan_versions(plan_id);
CREATE INDEX idx_plan_versions_version_number ON plan_versions(plan_id, version_number);

-- Discovered files
CREATE TABLE discovered_files (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  file_path TEXT NOT NULL,
  absolute_path TEXT NOT NULL,
  priority TEXT NOT NULL,
  relevance_description TEXT NOT NULL,
  role TEXT NOT NULL,
  current_functionality TEXT,
  key_exports TEXT,
  integration_points TEXT,
  feature_relationship TEXT,
  is_manually_added INTEGER NOT NULL DEFAULT 0,
  is_manually_removed INTEGER NOT NULL DEFAULT 0,
  display_order INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (plan_id) REFERENCES feature_plans(id) ON DELETE CASCADE
);

CREATE INDEX idx_discovered_files_plan_id ON discovered_files(plan_id);
CREATE INDEX idx_discovered_files_priority ON discovered_files(priority);
CREATE INDEX idx_discovered_files_display_order ON discovered_files(plan_id, display_order);

-- Implementation steps
CREATE TABLE implementation_steps (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  step_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  detailed_instructions TEXT NOT NULL,
  estimated_complexity TEXT NOT NULL,
  estimated_time TEXT,
  confidence_level TEXT NOT NULL,
  success_criteria TEXT NOT NULL,
  quality_gates TEXT NOT NULL,
  considerations TEXT,
  assumptions TEXT,
  warnings TEXT,
  is_manually_added INTEGER NOT NULL DEFAULT 0,
  is_manually_edited INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (plan_id) REFERENCES feature_plans(id) ON DELETE CASCADE
);

CREATE INDEX idx_implementation_steps_plan_id ON implementation_steps(plan_id);
CREATE INDEX idx_implementation_steps_step_number ON implementation_steps(plan_id, step_number);

-- Step files
CREATE TABLE step_files (
  id TEXT PRIMARY KEY,
  step_id TEXT NOT NULL,
  file_path TEXT NOT NULL,
  action TEXT NOT NULL,
  change_type TEXT,
  change_description TEXT NOT NULL,
  specific_changes TEXT,
  display_order INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (step_id) REFERENCES implementation_steps(id) ON DELETE CASCADE
);

CREATE INDEX idx_step_files_step_id ON step_files(step_id);
CREATE INDEX idx_step_files_display_order ON step_files(step_id, display_order);

-- Step dependencies
CREATE TABLE step_dependencies (
  id TEXT PRIMARY KEY,
  step_id TEXT NOT NULL,
  depends_on_step_id TEXT NOT NULL,
  dependency_type TEXT NOT NULL,
  reason TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (step_id) REFERENCES implementation_steps(id) ON DELETE CASCADE,
  FOREIGN KEY (depends_on_step_id) REFERENCES implementation_steps(id) ON DELETE CASCADE
);

CREATE INDEX idx_step_dependencies_step_id ON step_dependencies(step_id);
CREATE INDEX idx_step_dependencies_depends_on ON step_dependencies(depends_on_step_id);

-- API settings
CREATE TABLE api_settings (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL UNIQUE,
  encrypted_api_key TEXT NOT NULL,
  settings TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX idx_api_settings_provider ON api_settings(provider);
```

### 5.2 Migration Management with Drizzle Kit

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/lib/db/schema/index.ts',
  out: './migrations',
  driver: 'better-sqlite3',
  dbCredentials: {
    url: './data/app.db'
  }
})
```

---

## 6. Query Examples

### 6.1 Common Queries

```typescript
// Get project with all plans
async function getProjectWithPlans(projectId: string) {
  return db.query.projects.findFirst({
    where: eq(projects.id, projectId),
    with: {
      featurePlans: {
        orderBy: (plans, { desc }) => [desc(plans.createdAt)]
      },
      contextFiles: true
    }
  })
}

// Get complete feature plan
async function getCompletePlan(planId: string) {
  return db.query.featurePlans.findFirst({
    where: eq(featurePlans.id, planId),
    with: {
      project: true,
      discoveredFiles: {
        where: eq(discoveredFiles.isManuallyRemoved, false),
        orderBy: (files, { asc }) => [asc(files.displayOrder)]
      },
      implementationSteps: {
        orderBy: (steps, { asc }) => [asc(steps.stepNumber)],
        with: {
          files: {
            orderBy: (files, { asc }) => [asc(files.displayOrder)]
          },
          dependencies: true
        }
      },
      versions: {
        orderBy: (versions, { desc }) => [desc(versions.versionNumber)],
        limit: 10
      },
      refinementAgentConfig: true,
      fileDiscoveryAgentConfig: true,
      implementationAgentConfig: true
    }
  })
}

// Get default agent configs
async function getDefaultAgentConfigs() {
  return db.query.agentConfigs.findMany({
    where: eq(agentConfigs.isDefault, true)
  })
}

// Get agent configs by type
async function getAgentConfigsByType(type: string) {
  return db.query.agentConfigs.findMany({
    where: eq(agentConfigs.agentType, type),
    orderBy: (configs, { desc, asc }) => [
      desc(configs.isDefault),
      asc(configs.name)
    ]
  })
}
```

---

## 7. Data Validation

### 7.1 Zod Schemas

```typescript
// validation/schemas.ts
import { z } from 'zod'

export const ProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  rootPath: z.string().min(1),
  createdAt: z.date(),
  updatedAt: z.date()
})

export const PriorityEnum = z.enum(['critical', 'high', 'medium', 'low'])
export const ComplexityEnum = z.enum(['low', 'medium', 'high'])
export const ConfidenceLevelEnum = z.enum(['high', 'medium', 'low'])
export const FileActionEnum = z.enum(['create', 'modify', 'remove'])

export const DiscoveredFileSchema = z.object({
  id: z.string().uuid(),
  planId: z.string().uuid(),
  filePath: z.string().min(1),
  absolutePath: z.string().min(1),
  priority: PriorityEnum,
  relevanceDescription: z.string().min(1),
  role: z.string().min(1),
  currentFunctionality: z.string().optional(),
  keyExports: z.string().optional(),
  integrationPoints: z.string().optional(),
  featureRelationship: z.string().optional(),
  isManuallyAdded: z.boolean(),
  isManuallyRemoved: z.boolean(),
  displayOrder: z.number().int().min(0),
  createdAt: z.date()
})

export const ImplementationStepSchema = z.object({
  id: z.string().uuid(),
  planId: z.string().uuid(),
  stepNumber: z.number().int().min(1),
  title: z.string().min(1).max(500),
  description: z.string().min(1),
  detailedInstructions: z.string().min(1),
  estimatedComplexity: ComplexityEnum,
  estimatedTime: z.string().optional(),
  confidenceLevel: ConfidenceLevelEnum,
  successCriteria: z.array(z.string()),
  qualityGates: z.array(z.string()),
  considerations: z.array(z.string()).optional(),
  assumptions: z.array(z.string()).optional(),
  warnings: z.array(z.string()).optional(),
  isManuallyAdded: z.boolean(),
  isManuallyEdited: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date()
})
```

---

**End of Database Schema Document**
