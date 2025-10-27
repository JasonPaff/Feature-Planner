# File Structure & Code Organization

## Document Information
- **Project Name**: Feature Planning Assistant
- **Version**: 1.0.0
- **Last Updated**: 2025-10-26
- **Document Type**: Project Structure & Organization

---

## 1. Overview

This document defines the complete file structure and organization for the Feature Planning Assistant application. The project uses a modular, feature-based architecture within a Next.js 14+ App Router structure running in Electron.

---

## 2. Complete Directory Structure

```
feature-planning-assistant/
├── electron/                      # Electron main process code
│   ├── main/
│   │   ├── main.ts               # Electron entry point
│   │   ├── preload.ts            # Context bridge (IPC)
│   │   ├── window.ts             # Window management
│   │   ├── menu.ts               # Application menu
│   │   └── ipc-handlers/
│   │       ├── fs-handlers.ts    # File system IPC handlers
│   │       ├── db-handlers.ts    # Database IPC handlers
│   │       └── dialog-handlers.ts # Dialog IPC handlers
│   └── services/
│       ├── db.service.ts         # SQLite database service
│       ├── fs.service.ts         # File system service
│       └── export.service.ts     # Export service
│
├── src/                          # Next.js application source
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Home page (project list)
│   │   ├── globals.css           # Global styles
│   │   ├── projects/
│   │   │   └── [id]/
│   │   │       ├── page.tsx      # Project detail page
│   │   │       └── plans/
│   │   │           └── [planId]/
│   │   │               └── page.tsx # Plan workspace
│   │   └── settings/
│   │       └── page.tsx          # Settings page
│   │
│   ├── components/               # React components
│   │   ├── ui/                   # ShadCN UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── accordion.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── select.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── checkbox.tsx
│   │   │   └── ... (other ShadCN components)
│   │   │
│   │   ├── layout/               # Layout components
│   │   │   ├── AppShell.tsx      # Main application shell
│   │   │   ├── Sidebar.tsx       # Navigation sidebar
│   │   │   ├── Header.tsx        # Header/title bar
│   │   │   └── MainContent.tsx   # Content area wrapper
│   │   │
│   │   ├── projects/             # Project-related components
│   │   │   ├── ProjectList.tsx
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── CreateProjectDialog.tsx
│   │   │   ├── ProjectSettings.tsx
│   │   │   └── ContextFileSelector.tsx
│   │   │
│   │   ├── plans/                # Feature plan components
│   │   │   ├── PlanList.tsx
│   │   │   ├── PlanCard.tsx
│   │   │   ├── CreatePlanDialog.tsx
│   │   │   ├── PlanTabManager.tsx
│   │   │   └── PlanWorkspace.tsx
│   │   │
│   │   ├── wizard/               # Wizard step components
│   │   │   ├── WizardContainer.tsx
│   │   │   ├── StepIndicator.tsx
│   │   │   ├── steps/
│   │   │   │   ├── StepOneRefinement.tsx
│   │   │   │   ├── StepTwoDiscovery.tsx
│   │   │   │   └── StepThreeImplementation.tsx
│   │   │   └── navigation/
│   │   │       └── WizardNavigation.tsx
│   │   │
│   │   ├── refinement/           # Step 1 components
│   │   │   ├── FeatureRequestInput.tsx
│   │   │   ├── RefinedRequestDisplay.tsx
│   │   │   ├── RefinementComparison.tsx
│   │   │   └── AgentSelector.tsx
│   │   │
│   │   ├── discovery/            # Step 2 components
│   │   │   ├── FileDiscoveryList.tsx
│   │   │   ├── DiscoveredFileCard.tsx
│   │   │   ├── FileDetailsPanel.tsx
│   │   │   ├── PriorityBadge.tsx
│   │   │   └── ManualFileSelector.tsx
│   │   │
│   │   ├── implementation/       # Step 3 components
│   │   │   ├── ImplementationPlanView.tsx
│   │   │   ├── StepCard.tsx
│   │   │   ├── StepDetails.tsx
│   │   │   ├── EditStepDialog.tsx
│   │   │   ├── StepReorderDrag.tsx
│   │   │   └── ExportDialog.tsx
│   │   │
│   │   ├── agents/               # Agent configuration components
│   │   │   ├── AgentConfigList.tsx
│   │   │   ├── AgentConfigCard.tsx
│   │   │   ├── AgentConfigEditor.tsx
│   │   │   └── ModelSelector.tsx
│   │   │
│   │   ├── settings/             # Settings components
│   │   │   ├── SettingsTabs.tsx
│   │   │   ├── ApiKeySettings.tsx
│   │   │   ├── GeneralSettings.tsx
│   │   │   └── AboutSection.tsx
│   │   │
│   │   ├── common/               # Shared components
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── StreamingText.tsx
│   │   │
│   │   └── providers/            # Context providers
│   │       ├── ThemeProvider.tsx
│   │       └── ToastProvider.tsx
│   │
│   ├── hooks/                    # Custom React hooks
│   │   ├── useProjects.ts
│   │   ├── useFeaturePlans.ts
│   │   ├── useAgentOrchestration.ts
│   │   ├── useFileDiscovery.ts
│   │   ├── useStreamingGeneration.ts
│   │   ├── useAgentConfigs.ts
│   │   ├── useExport.ts
│   │   ├── useLocalStorage.ts
│   │   └── useDebounce.ts
│   │
│   ├── services/                 # Business logic services
│   │   ├── project.service.ts
│   │   ├── feature-plan.service.ts
│   │   ├── agent-orchestration.service.ts
│   │   ├── file-discovery.service.ts
│   │   ├── export.service.ts
│   │   ├── version-control.service.ts
│   │   ├── ai/
│   │   │   ├── ai.service.ts
│   │   │   ├── providers/
│   │   │   │   ├── anthropic.provider.ts
│   │   │   │   ├── openai.provider.ts
│   │   │   │   └── google.provider.ts
│   │   │   └── prompt-builder.ts
│   │   └── file-system/
│   │       └── file-system.service.ts
│   │
│   ├── repositories/             # Data access layer
│   │   ├── project.repository.ts
│   │   ├── feature-plan.repository.ts
│   │   ├── discovered-file.repository.ts
│   │   ├── implementation-step.repository.ts
│   │   ├── agent-config.repository.ts
│   │   └── api-settings.repository.ts
│   │
│   ├── lib/                      # Utilities & core libraries
│   │   ├── db/                   # Database setup
│   │   │   ├── index.ts          # Drizzle DB instance
│   │   │   ├── client.ts         # Database client
│   │   │   ├── schema/           # Database schemas
│   │   │   │   ├── index.ts
│   │   │   │   ├── projects.ts
│   │   │   │   ├── feature-plans.ts
│   │   │   │   ├── discovered-files.ts
│   │   │   │   ├── implementation-steps.ts
│   │   │   │   ├── agent-configs.ts
│   │   │   │   └── api-settings.ts
│   │   │   └── relations.ts      # Schema relations
│   │   │
│   │   ├── ai/                   # AI utilities
│   │   │   ├── models.ts         # Model configurations
│   │   │   ├── prompts/          # Prompt templates
│   │   │   │   ├── refinement.ts
│   │   │   │   ├── discovery.ts
│   │   │   │   └── planning.ts
│   │   │   └── streaming.ts      # Streaming utilities
│   │   │
│   │   ├── utils/                # Utility functions
│   │   │   ├── cn.ts             # Class name utility
│   │   │   ├── date.ts           # Date formatting
│   │   │   ├── string.ts         # String utilities
│   │   │   ├── file.ts           # File utilities
│   │   │   └── validation.ts     # Validation helpers
│   │   │
│   │   ├── errors/               # Error classes
│   │   │   ├── base-error.ts
│   │   │   ├── database-error.ts
│   │   │   ├── ai-service-error.ts
│   │   │   ├── validation-error.ts
│   │   │   └── file-system-error.ts
│   │   │
│   │   └── constants.ts          # Application constants
│   │
│   ├── stores/                   # State management (Zustand)
│   │   ├── project.store.ts
│   │   ├── plan.store.ts
│   │   ├── agent-config.store.ts
│   │   └── ui.store.ts
│   │
│   ├── types/                    # TypeScript types
│   │   ├── index.ts
│   │   ├── project.types.ts
│   │   ├── feature-plan.types.ts
│   │   ├── agent.types.ts
│   │   ├── discovery.types.ts
│   │   ├── implementation.types.ts
│   │   ├── dtos.ts               # Data transfer objects
│   │   └── electron.d.ts         # Electron type declarations
│   │
│   └── validation/               # Zod validation schemas
│       ├── project.schema.ts
│       ├── feature-plan.schema.ts
│       ├── agent-config.schema.ts
│       └── common.schema.ts
│
├── migrations/                   # Database migrations
│   ├── 0000_initial.sql
│   ├── 0001_add_indexes.sql
│   └── meta/
│       └── _journal.json
│
├── public/                       # Static assets
│   ├── icons/                    # Application icons
│   │   ├── icon.png
│   │   ├── icon.icns            # macOS icon
│   │   └── icon.ico             # Windows icon
│   └── images/
│
├── scripts/                      # Build & utility scripts
│   ├── build-electron.js
│   ├── dev-electron.js
│   └── postinstall.js
│
├── tests/                        # Test files
│   ├── unit/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── utils/
│   ├── integration/
│   │   └── workflows/
│   └── e2e/
│       └── app.spec.ts
│
├── .env.example                  # Environment variables template
├── .eslintrc.json               # ESLint configuration
├── .gitignore                   # Git ignore rules
├── .prettierrc                  # Prettier configuration
├── components.json              # ShadCN configuration
├── drizzle.config.ts            # Drizzle Kit configuration
├── electron-builder.json        # Electron Builder configuration
├── next.config.js               # Next.js configuration
├── package.json                 # Dependencies & scripts
├── postcss.config.js            # PostCSS configuration
├── README.md                    # Project documentation
├── tailwind.config.ts           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── tsconfig.electron.json       # Electron TypeScript config
```

---

## 3. Key Directory Explanations

### 3.1 `/electron` - Electron Main Process

**Purpose**: Contains all Electron main process code that runs in Node.js

**Key Files**:
- `main/main.ts`: Application entry point, window creation, lifecycle management
- `main/preload.ts`: Context bridge for secure IPC communication
- `main/ipc-handlers/`: Handler functions for IPC messages from renderer
- `services/`: Backend services only available in main process (DB, FS)

**Architecture Notes**:
- Never import Next.js or React code here
- All database operations happen here
- File system access happens here
- Exposes safe APIs to renderer via IPC

### 3.2 `/src/app` - Next.js App Router

**Purpose**: Next.js 14+ App Router directory structure

**Routing**:
- `/` → Project list (home)
- `/projects/[id]` → Project detail with plans
- `/projects/[id]/plans/[planId]` → Plan workspace
- `/settings` → Application settings

**Key Files**:
- `layout.tsx`: Root layout with providers, global components
- `page.tsx`: Page components for each route
- `globals.css`: Global styles, CSS variables

### 3.3 `/src/components` - React Components

**Organization Strategy**: Feature-based grouping with shared UI components

**Directory Structure**:
- `ui/`: ShadCN components (installed via CLI)
- `layout/`: App shell, sidebar, header
- `projects/`, `plans/`, `wizard/`: Feature-specific components
- `common/`: Truly shared components used everywhere
- `providers/`: React context providers

**Naming Conventions**:
- PascalCase for component files: `ProjectCard.tsx`
- Co-locate styles if needed: `ProjectCard.module.css` (though we use Tailwind)
- Props interfaces: `export interface ProjectCardProps { }`

### 3.4 `/src/hooks` - Custom React Hooks

**Purpose**: Reusable React hooks for common functionality

**Examples**:
```typescript
// useProjects.ts
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    const data = await projectService.listProjects()
    setProjects(data)
    setLoading(false)
  }

  return { projects, loading, refresh: loadProjects }
}
```

**Guidelines**:
- One hook per file
- Export interface for hook options and return type
- Handle loading and error states
- Provide refresh/refetch capabilities

### 3.5 `/src/services` - Business Logic

**Purpose**: Core business logic separated from UI

**Service Pattern**:
```typescript
export class ProjectService {
  constructor(
    private projectRepo: ProjectRepository,
    private fsService: FileSystemService
  ) {}

  async createProject(data: CreateProjectDTO): Promise<Project> {
    // Validation
    // Business logic
    // Call repository
    // Return result
  }
}
```

**Guidelines**:
- Services are stateless (don't store data)
- Services orchestrate repositories and other services
- Services contain business logic and validation
- Services throw domain-specific errors

### 3.6 `/src/repositories` - Data Access

**Purpose**: Abstract database operations

**Repository Pattern**:
```typescript
export class ProjectRepository {
  async create(data: NewProject): Promise<Project> {
    const [project] = await db.insert(projects)
      .values(data)
      .returning()
    return project
  }

  async findById(id: string): Promise<Project | null> {
    const [project] = await db.select()
      .from(projects)
      .where(eq(projects.id, id))
    return project || null
  }
}
```

**Guidelines**:
- One repository per main entity
- Only data access logic, no business rules
- Return domain types, not raw database rows
- Use Drizzle ORM query builder

### 3.7 `/src/lib` - Core Libraries & Utilities

**Subdirectories**:
- `db/`: Database setup, schemas, client
- `ai/`: AI-related utilities, prompts, models
- `utils/`: General utility functions
- `errors/`: Custom error classes

**Guidelines**:
- Pure functions when possible
- Well-documented utilities
- Unit tested
- No UI/React dependencies

### 3.8 `/src/stores` - State Management

**Purpose**: Global application state (Zustand)

**Store Pattern**:
```typescript
export const useProjectStore = create<ProjectStore>((set, get) => ({
  currentProject: null,
  projects: [],

  setCurrentProject: (project) => set({ currentProject: project }),
  loadProjects: async () => {
    const projects = await projectService.listProjects()
    set({ projects })
  }
}))
```

**When to Use Stores**:
- Global state needed across many components
- State that persists across route changes
- Complex state logic that benefits from separation

**When to Use React State**:
- Local component state
- Form inputs
- UI-only state (modals, dropdowns)

### 3.9 `/src/types` - TypeScript Types

**Purpose**: Centralized type definitions

**Organization**:
- Domain types: `project.types.ts`, `feature-plan.types.ts`
- DTOs: `dtos.ts`
- Shared types: `index.ts`
- Third-party augmentation: `electron.d.ts`

**Export Strategy**:
```typescript
// project.types.ts
export interface Project {
  id: string
  name: string
  rootPath: string
}

// index.ts
export * from './project.types'
export * from './feature-plan.types'
// etc.
```

### 3.10 `/src/validation` - Zod Schemas

**Purpose**: Runtime validation schemas

**Pattern**:
```typescript
// project.schema.ts
import { z } from 'zod'

export const CreateProjectSchema = z.object({
  name: z.string().min(1).max(255),
  rootPath: z.string(),
  description: z.string().optional()
})

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>
```

**Usage**:
```typescript
const result = CreateProjectSchema.safeParse(input)
if (!result.success) {
  throw new ValidationError('Invalid input', result.error)
}
```

---

## 4. Naming Conventions

### 4.1 Files

| Type | Convention | Example |
|------|-----------|---------|
| React Components | PascalCase | `ProjectCard.tsx` |
| Hooks | camelCase, prefix `use` | `useProjects.ts` |
| Services | camelCase, suffix `.service` | `project.service.ts` |
| Repositories | camelCase, suffix `.repository` | `project.repository.ts` |
| Types | camelCase, suffix `.types` | `project.types.ts` |
| Utilities | camelCase | `validation.ts` |
| Constants | camelCase or UPPER_CASE | `constants.ts` |

### 4.2 Exports

```typescript
// Named exports (preferred)
export function createProject() { }
export class ProjectService { }
export const PROJECT_STATUS = { }

// Default exports (for React components only)
export default function ProjectCard() { }
```

### 4.3 Variables & Functions

```typescript
// Variables: camelCase
const projectName = 'My Project'
const isLoading = true

// Functions: camelCase
function loadProjects() { }
const handleClick = () => { }

// Classes: PascalCase
class ProjectService { }

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 1024 * 1024
const API_BASE_URL = 'https://api.example.com'

// Interfaces/Types: PascalCase
interface Project { }
type ProjectStatus = 'active' | 'archived'
```

---

## 5. Import Organization

### 5.1 Import Order

```typescript
// 1. External libraries
import React, { useState, useEffect } from 'react'
import { create } from 'zustand'

// 2. Internal aliases (@/)
import { Button } from '@/components/ui/button'
import { ProjectService } from '@/services/project.service'
import type { Project } from '@/types'

// 3. Relative imports
import { ProjectCard } from './ProjectCard'
import styles from './styles.module.css'
```

### 5.2 Path Aliases

Configure in `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/services/*": ["./src/services/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/types/*": ["./src/types/*"]
    }
  }
}
```

**Usage**:
```typescript
// ✅ Good
import { Button } from '@/components/ui/button'
import { useProjects } from '@/hooks/useProjects'

// ❌ Avoid
import { Button } from '../../../components/ui/button'
```

---

## 6. Code Organization Principles

### 6.1 Single Responsibility

Each file should have one clear purpose:
```typescript
// ✅ Good: project.service.ts
export class ProjectService {
  createProject() { }
  updateProject() { }
  deleteProject() { }
}

// ❌ Bad: services.ts
export class Services {
  createProject() { }
  createFeaturePlan() { }
  generateImplementation() { }
}
```

### 6.2 Dependency Direction

Dependencies should flow in one direction:
```
UI Components
    ↓
  Hooks
    ↓
 Services
    ↓
Repositories
    ↓
 Database
```

**Never**:
- Repositories import services
- Services import hooks
- Hooks import components (except for composition)

### 6.3 Feature Isolation

Features should be self-contained where possible:
```
components/
  projects/           # Project feature
    - ProjectList.tsx
    - ProjectCard.tsx
    - CreateProjectDialog.tsx
  plans/              # Plans feature
    - PlanList.tsx
    - PlanCard.tsx
```

---

## 7. Configuration Files

### 7.1 `package.json`

```json
{
  "name": "feature-planning-assistant",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "electron:dev": "node scripts/dev-electron.js",
    "electron:build": "node scripts/build-electron.js",
    "db:generate": "drizzle-kit generate:sqlite",
    "db:push": "drizzle-kit push:sqlite",
    "db:studio": "drizzle-kit studio",
    "lint": "next lint",
    "test": "jest",
    "test:e2e": "playwright test"
  }
}
```

### 7.2 `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "preserve",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules", "electron", "dist"]
}
```

### 7.3 `next.config.js`

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // Static export for Electron
  images: {
    unoptimized: true
  },
  transpilePackages: ['ai']
}

module.exports = nextConfig
```

### 7.4 `tailwind.config.ts`

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        // ... other colors
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
```

---

## 8. Environment Variables

### 8.1 `.env.example`

```bash
# Application
NODE_ENV=development
APP_NAME=Feature Planning Assistant

# Database
DATABASE_PATH=./data/app.db

# API Keys (stored encrypted in app)
# These are managed through the settings UI
# ANTHROPIC_API_KEY=
# OPENAI_API_KEY=
# GOOGLE_API_KEY=

# JWT (for future auth features)
# JWT_SECRET=your-secret-key-here

# Logging
LOG_LEVEL=info
```

---

## 9. Build & Development Scripts

### 9.1 Development Mode

```bash
# Terminal 1: Next.js dev server
npm run dev

# Terminal 2: Electron with hot reload
npm run electron:dev
```

### 9.2 Production Build

```bash
# Build Next.js static export
npm run build

# Build Electron app
npm run electron:build

# Output: dist/
#   - feature-planning-assistant-1.0.0.dmg (macOS)
#   - feature-planning-assistant-1.0.0.exe (Windows)
#   - feature-planning-assistant-1.0.0.AppImage (Linux)
```

---

## 10. Best Practices Summary

1. **Use TypeScript strict mode**: Catch errors early
2. **Follow the import order**: External → Internal → Relative
3. **Use path aliases**: Cleaner imports with `@/`
4. **Keep components small**: 200-300 lines max
5. **Extract hooks**: Reuse logic across components
6. **Services for logic**: Keep components thin
7. **Repositories for data**: Abstract database access
8. **Validate with Zod**: Runtime type safety
9. **Error handling**: Use custom error classes
10. **Test coverage**: Unit tests for services, integration tests for workflows

---

**End of File Structure & Code Organization Document**
