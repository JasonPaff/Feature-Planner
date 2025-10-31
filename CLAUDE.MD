# Feature Planning Assistant - AI Assistant Reference

## Project Overview

**Feature Planning Assistant** is an AI-powered desktop application that transforms high-level feature requests into detailed, actionable implementation plans for software development projects. It bridges the gap between human intent and AI-assisted code generation by providing comprehensive context, file discovery, and step-by-step execution plans.

### Core Purpose

Modern agentic coding agents struggle with complex, multi-step tasks because they lack project context and generate vague implementation plans. This application solves that by orchestrating a three-step workflow:

1. **Feature Refinement** - Enhances feature requests with deep project context
2. **File Discovery** - Intelligently identifies all relevant files with metadata
3. **Implementation Planning** - Generates comprehensive, step-by-step execution plans

### Target Users

- Software developers using AI coding agents
- Development teams seeking to improve AI-assisted development workflows
- Engineers working on complex, multi-file features

## Technology Stack

### Frontend
- **Next.js 16** (React 19) - App Router architecture
- **TypeScript** - Strict type safety
- **Tailwind CSS 4** - Styling
- **ShadCN UI** - Component library
- **AI Elements** - Specialized AI UI components
- **XYFlow React** - Visual workflow diagrams
- **Zustand** - State management

### Desktop Platform
- **Electron 38** - Desktop application wrapper
- **Better-SQLite3** - Local database

### Backend/Data Layer
- **SQLite** - Local storage (via Better-SQLite3)
- **Drizzle ORM** - Type-safe database operations
- **Zod 4** - Runtime validation and schema definition

### AI Integration
- **Vercel AI SDK** - Unified AI interface
- **Anthropic (Claude)** - Primary AI provider
- **OpenAI (GPT)** - Alternative provider
- **Google (Gemini)** - Alternative provider

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     ELECTRON SHELL                          │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │              NEXT.JS APPLICATION                      │ │
│  │                                                       │ │
│  │  ┌─────────────────────────────────────────────────┐ │ │
│  │  │          UI LAYER (React Components)            │ │ │
│  │  │  - Project Manager                              │ │ │
│  │  │  - Feature Plan Tabs                            │ │ │
│  │  │  - Wizard Steps (Refinement/Discovery/Planning) │ │ │
│  │  │  - Agent Configuration                          │ │ │
│  │  └─────────────────────────────────────────────────┘ │ │
│  │                         │                             │ │
│  │  ┌─────────────────────────────────────────────────┐ │ │
│  │  │         HOOKS & STATE (Zustand)                 │ │ │
│  │  │  - Project store                                │ │ │
│  │  │  - Plan store                                   │ │ │
│  │  │  - Agent config store                           │ │ │
│  │  │  - UI store                                     │ │ │
│  │  └─────────────────────────────────────────────────┘ │ │
│  │                         │                             │ │
│  │  ┌─────────────────────────────────────────────────┐ │ │
│  │  │         SERVICES & REPOSITORIES                 │ │ │
│  │  │  - AI services (Vercel AI SDK)                  │ │ │
│  │  │  - Data repositories (Drizzle ORM)              │ │ │
│  │  └─────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
   ┌────▼────┐    ┌──────▼──────┐    ┌────▼─────┐
   │ SQLite  │    │ AI Provider │    │   File   │
   │   DB    │    │    APIs     │    │  System  │
   └─────────┘    └─────────────┘    └──────────┘
```

### Dependency Flow

```
UI Components
    ↓
  Hooks
    ↓
 Stores (Zustand)
    ↓
 Services
    ↓
Repositories
    ↓
 Database
```

## Directory Structure

### Root Structure

```
feature-planner/
├── electron/              # Electron main process (Node.js)
├── src/                   # Next.js application (React)
├── migrations/            # Database migrations
├── data/                  # SQLite database files
├── docs/                  # Comprehensive project documentation
├── public/                # Static assets
├── scripts/               # Build scripts
└── tests/                 # Test files
```

### Key Directories

#### `/electron` - Main Process

Contains Electron main process code that runs in Node.js (not the browser):

```
electron/
├── main/
│   ├── main.js           # Entry point, window management
│   ├── preload.ts        # IPC context bridge
│   └── ipc-handlers/     # IPC message handlers
└── services/
    ├── db.service.ts     # SQLite operations
    ├── fs.service.ts     # File system access
    └── export.service.ts # Export functionality
```

**Important**: Never import React/Next.js code here. All database operations happen in this layer.

#### `/src` - Next.js Application

The main application code:

```
src/
├── app/                   # Next.js App Router
│   ├── page.tsx          # Home (project list)
│   ├── projects/[id]/    # Project detail
│   ├── workspace/        # Main workspace
│   └── settings/         # Settings page
│
├── components/            # React components
│   ├── ui/               # ShadCN components
│   ├── layout/           # App shell, sidebar
│   ├── projects/         # Project components
│   ├── plans/            # Feature plan components
│   ├── wizard/           # Wizard steps
│   ├── refinement/       # Step 1 components
│   ├── discovery/        # Step 2 components
│   ├── implementation/   # Step 3 components
│   ├── agents/           # Agent configuration
│   └── common/           # Shared components
│
├── hooks/                 # Custom React hooks
│   ├── useProjects.ts
│   ├── useFeaturePlans.ts
│   └── useStreamingGeneration.ts
│
├── stores/                # Zustand state management
│   ├── project.store.ts
│   ├── plan.store.ts
│   └── agent-config.store.ts
│
├── lib/                   # Core libraries
│   ├── db/               # Database (Drizzle ORM)
│   │   ├── client.ts
│   │   └── schema/       # Database schemas
│   ├── ai/               # AI utilities
│   │   └── prompts/      # AI prompt templates
│   ├── services/         # Service layer
│   ├── repositories/     # Data access
│   ├── utils/            # Utility functions
│   └── errors/           # Custom errors
│
├── types/                 # TypeScript types
│   ├── project.types.ts
│   ├── feature-plan.types.ts
│   ├── agent.types.ts
│   └── dtos.ts
│
└── validation/            # Zod schemas
    ├── project.schema.ts
    └── feature-plan.schema.ts
```

## Database Schema

### Core Tables

**projects**
- Stores project configurations
- Links to project root directory
- Contains project context files

**feature_plans**
- Feature requests (original & refined)
- Current workflow step (1, 2, or 3)
- Version history
- Foreign key to projects

**discovered_files**
- Files identified in Step 2
- Priority level (Critical/High/Medium/Low)
- Relevance metadata
- Foreign key to feature_plans

**implementation_steps**
- Detailed implementation steps from Step 3
- Files affected, changes needed
- Success criteria, dependencies
- Foreign key to feature_plans

**agent_configs**
- AI model configurations
- Custom prompts and parameters
- Named presets

**api_settings**
- User API keys (encrypted)
- Provider configurations

**preferences**
- User preferences and settings

**usage_stats**
- Token usage tracking
- Cost analytics

### Database Location

Development: `./data/app.db` (SQLite file)

## Key Design Patterns

### 1. Repository Pattern

Data access is abstracted through repositories:

```typescript
// lib/repositories/project.repository.ts
export class ProjectRepository {
  async create(data: NewProject): Promise<Project>
  async findById(id: string): Promise<Project | null>
  async update(id: string, data: Partial<Project>): Promise<Project>
}
```

Located in: `src/lib/repositories/`

### 2. Service Layer

Business logic separated from UI:

```typescript
// lib/services/project.service.ts
export class ProjectService {
  constructor(
    private projectRepo: ProjectRepository,
    private fsService: FileSystemService
  ) {}

  async createProject(data: CreateProjectDTO): Promise<Project>
}
```

Located in: `src/lib/services/` and `src/services/`

### 3. Zustand Stores

Global state management:

```typescript
// stores/project.store.ts
export const useProjectStore = create<ProjectStore>((set, get) => ({
  currentProject: null,
  projects: [],
  setCurrentProject: (project) => set({ currentProject: project }),
}))
```

Located in: `src/stores/`

### 4. Custom Hooks

Reusable React logic:

```typescript
// hooks/useProjects.ts
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  return { projects, loading, refresh }
}
```

Located in: `src/hooks/`

### 5. Zod Validation

Runtime type safety:

```typescript
// validation/project.schema.ts
export const CreateProjectSchema = z.object({
  name: z.string().min(1).max(255),
  rootPath: z.string(),
})

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>
```

Located in: `src/validation/`

## Three-Step Workflow

### Step 1: Feature Refinement

**Purpose**: Enhance user's initial feature request with project context

**Components**: `src/components/refinement/`
- FeatureRequestInput.tsx
- RefinedRequestDisplay.tsx
- RefinementComparison.tsx

**Prompts**: `src/lib/ai/prompts/refinement.ts`

### Step 2: File Discovery

**Purpose**: AI identifies all relevant files for the feature

**Components**: `src/components/discovery/`
- FileDiscoveryList.tsx
- DiscoveredFileCard.tsx
- FileDetailsPanel.tsx

**Prompts**: `src/lib/ai/prompts/discovery.ts`

**Data Structure**:
```typescript
interface DiscoveredFile {
  filePath: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  relevance: string
  role: string
  currentFunctionality: string
  integrationPoints: string
}
```

### Step 3: Implementation Planning

**Purpose**: Generate detailed, step-by-step implementation plan

**Components**: `src/components/implementation/`
- ImplementationPlanView.tsx
- StepCard.tsx
- StepDetails.tsx

**Prompts**: `src/lib/ai/prompts/planning.ts`

**Data Structure**:
```typescript
interface ImplementationStep {
  title: string
  description: string
  filesAffected: string[]
  changes: Array<{type: 'add' | 'modify' | 'remove', description: string}>
  successCriteria: string[]
  dependencies: string[]
  estimatedComplexity: 'Low' | 'Medium' | 'High'
  confidence: 'Low' | 'Medium' | 'High'
}
```

## AI Integration

### Provider Support

The application supports multiple AI providers via Vercel AI SDK:

**Anthropic**
- Models: Claude 3.5 Sonnet, Claude 3 Opus
- Provider: `src/lib/services/ai/providers/anthropic.provider.ts`

**OpenAI**
- Models: GPT-4, GPT-4 Turbo
- Provider: `src/lib/services/ai/providers/openai.provider.ts`

**Google**
- Models: Gemini Pro, Gemini Ultra
- Provider: `src/lib/services/ai/providers/google.provider.ts`

### AI Service Architecture

```typescript
// src/lib/services/ai/ai.service.ts
export class AIService {
  async streamCompletion(config: AgentConfig, prompt: string): Promise<Stream>
  async generateRefinement(request: string, context: ProjectContext): Promise<string>
  async generateFileDiscovery(refinedRequest: string): Promise<DiscoveredFile[]>
  async generateImplementationPlan(files: DiscoveredFile[]): Promise<ImplementationStep[]>
}
```

### Prompt Templates

Located in: `src/lib/ai/prompts/`

Each workflow step has a dedicated prompt template that can be customized by users.

## Important File Locations

### Configuration Files

- `package.json` - Dependencies and scripts
- `next.config.ts` - Next.js configuration (static export for Electron)
- `electron-builder.json` - Electron build configuration
- `drizzle.config.ts` - Database configuration
- `tsconfig.json` - TypeScript configuration
- `.env.example` - Environment variables template

### Database

- **Schema**: `src/lib/db/schema/*.ts`
- **Client**: `src/lib/db/client.ts`
- **Migrations**: `migrations/*.sql`

### AI System

- **Services**: `src/lib/services/ai/` and `src/services/ai/`
- **Prompts**: `src/lib/ai/prompts/`
- **Providers**: `src/lib/services/ai/providers/`

### State Management

- **Stores**: `src/stores/*.store.ts`
- **Hooks**: `src/hooks/*.ts`

## Development Workflow

### Running the Application

```bash
# Development mode
npm run dev              # Next.js dev server (port 3000)
npm run electron:dev     # Electron with hot reload

# Production build
npm run build            # Build Next.js static export
npm run electron:build   # Build Electron app

# Database
npm run db:generate      # Generate migrations
npm run db:push          # Apply migrations
npm run db:studio        # Open Drizzle Studio
```

### Path Aliases

```typescript
import { Button } from '@/components/ui/button'
import { useProjects } from '@/hooks/useProjects'
import { ProjectService } from '@/services/project.service'
import type { Project } from '@/types'
```

Configured in `tsconfig.json` with `@/*` pointing to `./src/*`

## Naming Conventions

### Files

- **React Components**: PascalCase (`ProjectCard.tsx`)
- **Hooks**: camelCase with `use` prefix (`useProjects.ts`)
- **Services**: camelCase with `.service` suffix (`project.service.ts`)
- **Repositories**: camelCase with `.repository` suffix (`project.repository.ts`)
- **Types**: camelCase with `.types` suffix (`project.types.ts`)

### Code

```typescript
// Variables: camelCase
const projectName = 'My Project'

// Functions: camelCase
function loadProjects() {}

// Classes: PascalCase
class ProjectService {}

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 1024 * 1024

// Types/Interfaces: PascalCase
interface Project {}
type ProjectStatus = 'active' | 'archived'
```

## Testing

Tests are located in `tests/` directory:

```
tests/
├── unit/              # Unit tests for services, utils
├── integration/       # Integration tests for workflows
└── e2e/              # End-to-end tests
```

## Build Output

Production builds create distributable applications:

```
dist/
├── feature-planning-assistant-1.0.0.dmg        # macOS
├── feature-planning-assistant-1.0.0.exe        # Windows
└── feature-planning-assistant-1.0.0.AppImage   # Linux
```

## Key Constraints & Design Decisions

1. **Desktop-only**: No web or mobile version (requires file system access)
2. **Local storage**: All data stored in local SQLite (no cloud sync)
3. **User API keys**: Users provide their own AI provider API keys
4. **Static export**: Next.js configured for static export (no server runtime)
5. **IPC communication**: Electron main/renderer communicate via IPC for security
6. **Type safety**: Strict TypeScript + Zod validation throughout

## Documentation

Comprehensive documentation exists in `docs/`:

- `01-executive-summary.md` - Overview and system design
- `02-technical-architecture.md` - Detailed architecture
- `03-database-schema.md` - Database design
- `04-api-service-layer.md` - API and service patterns
- `05-ui-ux-specifications.md` - UI/UX guidelines
- `06-ai-agent-specifications.md` - AI agent design
- `07-file-structure.md` - Complete file organization
- `08-implementation-roadmap.md` - Development roadmap

## Common Tasks for AI Assistants

### Adding a New Feature

1. Create types in `src/types/`
2. Create Zod schema in `src/validation/`
3. Add database schema in `src/lib/db/schema/`
4. Generate migration: `npm run db:generate`
5. Create repository in `src/lib/repositories/`
6. Create service in `src/lib/services/`
7. Create React components in `src/components/`
8. Create hooks if needed in `src/hooks/`
9. Update stores if needed in `src/stores/`

### Modifying AI Prompts

Prompt templates are in `src/lib/ai/prompts/`:
- `refinement.ts` - Step 1 prompts
- `discovery.ts` - Step 2 prompts
- `planning.ts` - Step 3 prompts

### Adding a New AI Provider

1. Create provider in `src/lib/services/ai/providers/`
2. Implement provider interface
3. Register in AI service
4. Add configuration to agent configs

### Debugging

- **Database**: Use `npm run db:studio` to inspect SQLite database
- **Logs**: Check Electron console and browser DevTools
- **Types**: Run `npm run type-check` for TypeScript errors

## Important Notes

- This is an Electron + Next.js hybrid application
- Next.js runs in static export mode (no server-side rendering)
- All database operations happen in Electron main process
- React components communicate with Electron via IPC
- State management uses Zustand (not Redux or Context API)
- UI components use ShadCN (Radix UI + Tailwind)
- AI Elements library provides specialized AI UI components

---

**Last Updated**: 2025-10-31
**Version**: 1.0.0
