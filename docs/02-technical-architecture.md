# Technical Architecture Document

## Document Information
- **Project Name**: Feature Planning Assistant
- **Version**: 1.0.0
- **Last Updated**: 2025-10-26
- **Document Type**: Technical Architecture Specification

---

## 1. Architecture Overview

### 1.1 Architecture Style
The Feature Planning Assistant follows a **Layered Architecture** pattern with clear separation of concerns:

- **Presentation Layer**: React components (Next.js)
- **Application Layer**: Business logic services
- **Data Access Layer**: Drizzle ORM repositories
- **External Services Layer**: AI SDK, File System

### 1.2 Key Architectural Principles

1. **Separation of Concerns**: Each layer has a distinct responsibility
2. **Dependency Injection**: Services are injected where needed
3. **Single Responsibility**: Each service handles one domain
4. **Type Safety**: TypeScript throughout, Zod for runtime validation
5. **Immutability**: Use immutable data structures where possible
6. **Event-Driven**: React state management for UI updates

---

## 2. Technology Stack Deep Dive

### 2.1 Frontend Framework

#### Next.js 16+ (App Router)
**Rationale**:
- Server Components for better performance
- Built-in routing
- Excellent TypeScript support
- Large ecosystem

**Configuration**:
```typescript
// next.config.js
module.exports = {
  output: 'export', // Static export for Electron
  images: {
    unoptimized: true // Required for Electron
  },
  trailingSlash: true
}
```

#### React 19+
**Key Features Used**:
- Hooks for state management
- Context API for global state
- Suspense for async operations
- Error boundaries for error handling

#### TypeScript 5+
**Configuration Strategy**:
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### 2.2 Styling & UI Components

#### Tailwind CSS 4+
**Rationale**:
- Utility-first for rapid development
- Small bundle size with purging
- Excellent with component libraries

#### ShadCN UI
**Components to Use**:
- Dialog/Modal
- Tabs
- Button
- Input/Textarea
- Select/Dropdown
- Card
- Badge
- Progress
- Toast/Notification
- Accordion
- Separator
- ScrollArea
- Command Palette

#### AI Elements
**Purpose**:
- Pre-built components for AI interactions
- Streaming response handling
- Token counting displays
- Model selection UI

### 2.3 Desktop Platform

#### Electron
**Architecture Pattern**: Main Process + Renderer Process

**Main Process Responsibilities**:
- Window management
- File system access
- Native menu/dialogs
- IPC communication
- SQLite database access

**Renderer Process Responsibilities**:
- Next.js application
- UI rendering
- User interactions

**IPC Communication Pattern**:
```typescript
// Preload Script (contextBridge)
contextBridge.exposeInMainWorld('electron', {
  // File operations
  readFile: (path: string) => ipcRenderer.invoke('fs:readFile', path),
  writeFile: (path: string, data: string) => ipcRenderer.invoke('fs:writeFile', path, data),
  selectDirectory: () => ipcRenderer.invoke('dialog:selectDirectory'),

  // Database operations
  dbQuery: (query: string, params: unknown[]) => ipcRenderer.invoke('db:query', query, params),

  // Export operations
  exportPlan: (planId: string, format: string) => ipcRenderer.invoke('export:plan', planId, format)
})
```

### 2.4 Database Layer

#### SQLite
**Rationale**:
- Perfect for desktop apps
- No server required
- File-based (portable)
- Excellent performance for local data
- ACID compliant

**File Location**:
```
Windows: %APPDATA%/feature-planning-assistant/data.db
macOS: ~/Library/Application Support/feature-planning-assistant/data.db
Linux: ~/.config/feature-planning-assistant/data.db
```

#### Drizzle ORM
**Rationale**:
- TypeScript-first
- Excellent type inference
- Lightweight
- SQL-like query builder
- Migration support

**Example Schema Definition**:
```typescript
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  rootPath: text('root_path').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
})
```

### 2.5 AI Integration

#### Vercel AI SDK
**Rationale**:
- Unified interface for multiple providers
- Streaming support
- React hooks integration
- Type-safe responses
- Error handling built-in

**Provider Configuration**:
```typescript
import { createAnthropic } from '@ai-sdk/anthropic'
import { createOpenAI } from '@ai-sdk/openai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'

// Initialize providers
const anthropic = createAnthropic({ apiKey: userApiKey })
const openai = createOpenAI({ apiKey: userApiKey })
const google = createGoogleGenerativeAI({ apiKey: userApiKey })

// Use with generateText or streamText
const result = await generateText({
  model: anthropic('claude-3-5-sonnet-20241022'),
  prompt: '...',
  temperature: 0.7,
  maxTokens: 4000
})
```

**Streaming Pattern**:
```typescript
import { streamText } from 'ai'

const result = await streamText({
  model: selectedModel,
  prompt: constructedPrompt,
  onChunk: (chunk) => {
    // Update UI with streaming content
    updateStreamingContent(chunk.text)
  }
})
```

### 2.6 Validation & Type Safety

#### Zod
**Use Cases**:
- API response validation
- Form validation
- Configuration validation
- Database schema validation

**Example Schema**:
```typescript
import { z } from 'zod'

const FeatureRequestSchema = z.object({
  id: z.string().uuid(),
  originalRequest: z.string().min(10),
  refinedRequest: z.string().optional(),
  projectId: z.string().uuid(),
  createdAt: z.date()
})

type FeatureRequest = z.infer<typeof FeatureRequestSchema>
```

---

## 3. System Components

### 3.1 Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ App Shell (Layout, Navigation, Settings)              │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Project Management                                     │ │
│  │  - ProjectList                                         │ │
│  │  - ProjectDetail                                       │ │
│  │  - ProjectSettings                                     │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Feature Plan Management                                │ │
│  │  - PlanTabManager (multi-tab interface)               │ │
│  │  - PlanWizard (3-step workflow)                        │ │
│  │    ├─ StepOneRefinement                               │ │
│  │    ├─ StepTwoDiscovery                                │ │
│  │    └─ StepThreeImplementation                         │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Agent Configuration                                    │ │
│  │  - AgentPresetManager                                  │ │
│  │  - AgentConfigEditor                                   │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Business Logic Services                                │ │
│  │  - ProjectService                                      │ │
│  │  - FeaturePlanService                                  │ │
│  │  - AgentOrchestrationService                           │ │
│  │  - FileDiscoveryService                                │ │
│  │  - ExportService                                       │ │
│  │  - VersionControlService                               │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ State Management                                       │ │
│  │  - ProjectStore (Zustand/Context)                      │ │
│  │  - PlanStore (Zustand/Context)                         │ │
│  │  - AgentConfigStore                                    │ │
│  │  - UIStore                                             │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  DATA ACCESS LAYER                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Repositories (Drizzle ORM)                             │ │
│  │  - ProjectRepository                                   │ │
│  │  - FeaturePlanRepository                               │ │
│  │  - FileDiscoveryRepository                             │ │
│  │  - ImplementationPlanRepository                        │ │
│  │  - AgentConfigRepository                               │ │
│  │  - ProjectContextRepository                            │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│               EXTERNAL SERVICES LAYER                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   AI SDK     │  │  File System │  │   SQLite     │     │
│  │   Service    │  │   Service    │  │   Database   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Service Descriptions

#### ProjectService
**Responsibilities**:
- Create, read, update, delete projects
- Manage project settings
- Handle project context file selection
- Validate project root paths

**Key Methods**:
```typescript
interface ProjectService {
  createProject(data: CreateProjectDTO): Promise<Project>
  getProject(id: string): Promise<Project | null>
  updateProject(id: string, data: UpdateProjectDTO): Promise<Project>
  deleteProject(id: string): Promise<void>
  listProjects(): Promise<Project[]>
  setContextFiles(projectId: string, filePaths: string[]): Promise<void>
  getContextFiles(projectId: string): Promise<ProjectContextFile[]>
}
```

#### FeaturePlanService
**Responsibilities**:
- Create and manage feature plans
- Handle plan state (current step, completion status)
- Coordinate between workflow steps
- Manage plan versions

**Key Methods**:
```typescript
interface FeaturePlanService {
  createPlan(projectId: string, name: string): Promise<FeaturePlan>
  getPlan(id: string): Promise<FeaturePlan | null>
  updatePlan(id: string, data: UpdatePlanDTO): Promise<FeaturePlan>
  deletePlan(id: string): Promise<void>
  listPlans(projectId: string): Promise<FeaturePlan[]>

  // Step management
  completeStep(planId: string, step: number): Promise<void>
  getCurrentStep(planId: string): Promise<number>

  // Version management
  savePlanVersion(planId: string): Promise<PlanVersion>
  getPlanVersions(planId: string): Promise<PlanVersion[]>
  rollbackToVersion(planId: string, versionId: string): Promise<void>
}
```

#### AgentOrchestrationService
**Responsibilities**:
- Execute AI operations for each workflow step
- Manage streaming responses
- Handle errors and retries
- Parse and validate AI outputs

**Key Methods**:
```typescript
interface AgentOrchestrationService {
  refineFeatureRequest(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig
  ): Promise<RefinementResult>

  discoverFiles(
    featureRequest: string,
    projectPath: string,
    agentConfig: AgentConfig
  ): Promise<DiscoveredFile[]>

  generateImplementationPlan(
    featureRequest: string,
    discoveredFiles: DiscoveredFile[],
    agentConfig: AgentConfig
  ): Promise<ImplementationPlan>

  // Streaming variants
  refineFeatureRequestStream(
    request: string,
    projectContext: ProjectContext,
    agentConfig: AgentConfig,
    onChunk: (chunk: string) => void
  ): Promise<RefinementResult>
}
```

#### FileDiscoveryService
**Responsibilities**:
- Scan project file system
- Filter and categorize files
- Generate file metadata
- Handle large project optimization

**Key Methods**:
```typescript
interface FileDiscoveryService {
  scanProjectDirectory(rootPath: string): Promise<FileInfo[]>
  getFileContent(filePath: string): Promise<string>
  getFileMetadata(filePath: string): Promise<FileMetadata>
  filterFilesByPattern(files: FileInfo[], pattern: string): FileInfo[]

  // Performance optimizations
  getFileTree(rootPath: string, maxDepth: number): Promise<FileTree>
  getFilesModifiedSince(rootPath: string, date: Date): Promise<FileInfo[]>
}
```

#### ExportService
**Responsibilities**:
- Export implementation plans to various formats
- Format data appropriately for each export type
- Handle file generation

**Key Methods**:
```typescript
interface ExportService {
  exportToMarkdown(plan: ImplementationPlan): Promise<string>
  exportToJSON(plan: ImplementationPlan): Promise<string>
  exportToPDF(plan: ImplementationPlan): Promise<Buffer>
  exportToPlainText(plan: ImplementationPlan): Promise<string>

  saveExport(format: ExportFormat, content: string | Buffer, path: string): Promise<void>
}
```

#### VersionControlService
**Responsibilities**:
- Track changes to plans
- Store versions
- Enable rollback
- Calculate diffs (future feature)

**Key Methods**:
```typescript
interface VersionControlService {
  createVersion(planId: string, data: VersionData): Promise<Version>
  getVersions(planId: string): Promise<Version[]>
  getVersion(versionId: string): Promise<Version>
  rollback(planId: string, versionId: string): Promise<void>

  // Future features
  diffVersions(versionId1: string, versionId2: string): Promise<Diff>
}
```

---

## 4. Data Flow Architecture

### 4.1 Feature Request Refinement Flow

```
User Input (Feature Request)
        │
        ▼
┌───────────────────────┐
│ StepOneRefinement UI  │
└───────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ FeaturePlanService                │
│  - Validates input                │
│  - Saves original request         │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ AgentOrchestrationService         │
│  - Gets agent config              │
│  - Gathers project context        │
│  - Constructs prompt              │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Vercel AI SDK                     │
│  - Calls selected AI model        │
│  - Streams response               │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Response Processing               │
│  - Validates with Zod             │
│  - Parses structured output       │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ FeaturePlanRepository             │
│  - Saves refined request          │
│  - Updates plan step status       │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ UI Update                         │
│  - Displays refined request       │
│  - Enables "Next" button          │
└───────────────────────────────────┘
```

### 4.2 File Discovery Flow

```
Refined Feature Request
        │
        ▼
┌───────────────────────────────────┐
│ StepTwoDiscovery UI               │
│  - Displays loading state         │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ FileDiscoveryService              │
│  - Scans project directory        │
│  - Builds file tree               │
│  - Generates file list            │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ AgentOrchestrationService         │
│  - Gets agent config              │
│  - Sends file list + request      │
│  - Constructs discovery prompt    │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Vercel AI SDK                     │
│  - Analyzes files                 │
│  - Returns relevant files         │
│  - Includes metadata              │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Response Parsing & Validation     │
│  - Validates structure            │
│  - Parses priority levels         │
│  - Extracts metadata              │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ FileDiscoveryRepository           │
│  - Saves discovered files         │
│  - Links to feature plan          │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ UI Update                         │
│  - Displays file list with        │
│    metadata                       │
│  - Enables manual editing         │
└───────────────────────────────────┘
```

### 4.3 Implementation Planning Flow

```
Refined Request + Discovered Files
        │
        ▼
┌───────────────────────────────────┐
│ StepThreeImplementation UI        │
│  - Shows generation progress      │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ AgentOrchestrationService         │
│  - Gets agent config              │
│  - Gathers all context            │
│  - Constructs planning prompt     │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Vercel AI SDK                     │
│  - Generates detailed plan        │
│  - Streams steps                  │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Streaming Response Handler        │
│  - Parses step-by-step            │
│  - Updates UI progressively       │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ Validation & Enrichment           │
│  - Validates step structure       │
│  - Ensures all required fields    │
│  - Assigns step IDs               │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ VersionControlService             │
│  - Creates version snapshot       │
│  - Auto-saves                     │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ ImplementationPlanRepository      │
│  - Saves plan and steps           │
│  - Links to feature plan          │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│ UI Update                         │
│  - Displays complete plan         │
│  - Enables editing and export     │
└───────────────────────────────────┘
```

---

## 5. Integration Patterns

### 5.1 Electron-Next.js Integration

**Pattern**: Electron Main Process serves Next.js exported static build

**Directory Structure**:
```
/app
  /electron
    /main
      main.ts          # Main process entry
      preload.ts       # Preload script (contextBridge)
      ipc-handlers.ts  # IPC handlers
    /services
      db.service.ts    # SQLite service
      fs.service.ts    # File system service
  /src
    /app               # Next.js app directory
    /components        # React components
    /services          # Business logic
```

**Build Process**:
1. Build Next.js app (`next build` → static export)
2. Build Electron main process (TypeScript → JavaScript)
3. Package with electron-builder

**Configuration**:
```typescript
// electron/main/main.ts
import path from 'path'
import { app, BrowserWindow } from 'electron'

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:3000')
  } else {
    win.loadFile(path.join(__dirname, '../out/index.html'))
  }
}
```

### 5.2 AI SDK Integration Pattern

**Centralized AI Service**:
```typescript
// services/ai/ai-service.ts
import { generateText, streamText } from 'ai'

export class AIService {
  private models: Map<string, AIModel>

  constructor(apiKeys: APIKeys) {
    this.initializeModels(apiKeys)
  }

  async generateText(config: GenerationConfig) {
    const model = this.getModel(config.provider, config.modelName)

    try {
      const result = await generateText({
        model,
        prompt: config.prompt,
        temperature: config.temperature,
        maxTokens: config.maxTokens,
        // ... other parameters
      })

      return result.text
    } catch (error) {
      throw new AIServiceError('Generation failed', error)
    }
  }

  async streamText(config: GenerationConfig, onChunk: (chunk: string) => void) {
    const model = this.getModel(config.provider, config.modelName)

    const result = await streamText({
      model,
      prompt: config.prompt,
      temperature: config.temperature,
      maxTokens: config.maxTokens,
    })

    for await (const chunk of result.textStream) {
      onChunk(chunk)
    }

    return result.text
  }
}
```

### 5.3 State Management Pattern

**Recommendation**: Zustand for simplicity and performance

```typescript
// stores/project-store.ts
import { create } from 'zustand'

interface ProjectStore {
  currentProject: Project | null
  projects: Project[]

  setCurrentProject: (project: Project) => void
  addProject: (project: Project) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
  loadProjects: () => Promise<void>
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  currentProject: null,
  projects: [],

  setCurrentProject: (project) => set({ currentProject: project }),

  addProject: (project) => set((state) => ({
    projects: [...state.projects, project]
  })),

  updateProject: (id, updates) => set((state) => ({
    projects: state.projects.map(p =>
      p.id === id ? { ...p, ...updates } : p
    ),
    currentProject: state.currentProject?.id === id
      ? { ...state.currentProject, ...updates }
      : state.currentProject
  })),

  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter(p => p.id !== id),
    currentProject: state.currentProject?.id === id ? null : state.currentProject
  })),

  loadProjects: async () => {
    const projects = await projectService.listProjects()
    set({ projects })
  }
}))
```

### 5.4 Database Access Pattern

**Repository Pattern with Drizzle**:

```typescript
// repositories/project-repository.ts
import { db } from '@/lib/db'
import { projects, projectContextFiles } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export class ProjectRepository {
  async create(data: CreateProjectData): Promise<Project> {
    const [project] = await db.insert(projects)
      .values({
        id: crypto.randomUUID(),
        name: data.name,
        rootPath: data.rootPath,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning()

    return project
  }

  async findById(id: string): Promise<Project | null> {
    const [project] = await db.select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1)

    return project || null
  }

  async findAll(): Promise<Project[]> {
    return db.select().from(projects)
  }

  async update(id: string, data: UpdateProjectData): Promise<Project> {
    const [updated] = await db.update(projects)
      .set({
        ...data,
        updatedAt: new Date()
      })
      .where(eq(projects.id, id))
      .returning()

    return updated
  }

  async delete(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id))
  }

  async getContextFiles(projectId: string): Promise<ProjectContextFile[]> {
    return db.select()
      .from(projectContextFiles)
      .where(eq(projectContextFiles.projectId, projectId))
  }
}
```

---

## 6. Error Handling Strategy

### 6.1 Error Hierarchy

```typescript
// errors/base-error.ts
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public context?: Record<string, unknown>
  ) {
    super(message)
    this.name = this.constructor.name
    Error.captureStackTrace(this, this.constructor)
  }
}

// Specific error types
export class DatabaseError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'DATABASE_ERROR', 500, context)
  }
}

export class AIServiceError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'AI_SERVICE_ERROR', 500, context)
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, context)
  }
}

export class FileSystemError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'FILE_SYSTEM_ERROR', 500, context)
  }
}
```

### 6.2 Error Handling Pattern

**Service Layer**:
```typescript
async generatePlan(data: GeneratePlanInput): Promise<ImplementationPlan> {
  try {
    // Validate input
    const validated = GeneratePlanInputSchema.parse(data)

    // Call AI service
    const result = await this.aiService.generateText(config)

    // Parse and validate response
    const plan = ImplementationPlanSchema.parse(JSON.parse(result))

    // Save to database
    await this.planRepository.save(plan)

    return plan
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ValidationError('Invalid input data', { errors: error.errors })
    }

    if (error instanceof AIServiceError) {
      throw new AIServiceError('Failed to generate plan', { originalError: error })
    }

    throw new AppError('Unexpected error during plan generation', 'UNKNOWN_ERROR')
  }
}
```

**React Error Boundaries**:
```typescript
// components/error-boundary.tsx
import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback: (error: Error) => ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
    // Log to error tracking service
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return this.props.fallback(this.state.error)
    }

    return this.props.children
  }
}
```

---

## 7. Performance Considerations

### 7.1 Large Project Handling

**Strategies**:
1. **Lazy Loading**: Load file trees on demand
2. **Pagination**: Paginate file lists
3. **Filtering**: Allow users to filter by directory
4. **Caching**: Cache file metadata
5. **Background Processing**: Use Web Workers for file scanning

**Example**:
```typescript
// services/file-discovery/file-scanner.ts
export class FileScanner {
  async scanDirectory(
    rootPath: string,
    options: ScanOptions = {}
  ): Promise<FileInfo[]> {
    const {
      maxFiles = 10000,
      excludePatterns = ['node_modules', '.git', 'dist'],
      maxDepth = 10
    } = options

    // Use worker for large operations
    if (await this.estimateFileCount(rootPath) > 1000) {
      return this.scanWithWorker(rootPath, options)
    }

    return this.scanSync(rootPath, options)
  }

  private async scanWithWorker(
    rootPath: string,
    options: ScanOptions
  ): Promise<FileInfo[]> {
    return new Promise((resolve, reject) => {
      const worker = new Worker('./file-scanner.worker.ts')

      worker.postMessage({ rootPath, options })

      worker.onmessage = (e) => {
        resolve(e.data)
        worker.terminate()
      }

      worker.onerror = (error) => {
        reject(error)
        worker.terminate()
      }
    })
  }
}
```

### 7.2 AI Response Streaming

**Benefits**:
- Better user experience (progressive loading)
- Lower perceived latency
- Ability to cancel long-running operations

**Implementation**:
```typescript
// hooks/use-streaming-generation.ts
export function useStreamingGeneration() {
  const [content, setContent] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const abortController = useRef<AbortController | null>(null)

  const startStreaming = async (config: GenerationConfig) => {
    setIsStreaming(true)
    setContent('')
    abortController.current = new AbortController()

    try {
      await aiService.streamText(
        config,
        (chunk) => {
          setContent(prev => prev + chunk)
        },
        abortController.current.signal
      )
    } finally {
      setIsStreaming(false)
    }
  }

  const cancel = () => {
    abortController.current?.abort()
    setIsStreaming(false)
  }

  return { content, isStreaming, startStreaming, cancel }
}
```

### 7.3 Database Optimization

**Indexing Strategy**:
```sql
-- Critical indexes for performance
CREATE INDEX idx_projects_created_at ON projects(created_at);
CREATE INDEX idx_feature_plans_project_id ON feature_plans(project_id);
CREATE INDEX idx_feature_plans_created_at ON feature_plans(created_at);
CREATE INDEX idx_discovered_files_plan_id ON discovered_files(plan_id);
CREATE INDEX idx_implementation_steps_plan_id ON implementation_steps(plan_id);
CREATE INDEX idx_plan_versions_plan_id ON plan_versions(plan_id);
```

**Query Optimization**:
```typescript
// Use joins to avoid N+1 queries
async getPlanWithAllData(planId: string): Promise<CompletePlan> {
  const plan = await db.query.featurePlans.findFirst({
    where: eq(featurePlans.id, planId),
    with: {
      project: true,
      discoveredFiles: true,
      implementationSteps: {
        orderBy: (steps, { asc }) => [asc(steps.order)]
      },
      versions: {
        orderBy: (versions, { desc }) => [desc(versions.createdAt)],
        limit: 10
      }
    }
  })

  return plan
}
```

---

## 8. Security Considerations

### 8.1 API Key Storage

**Strategy**: Encrypt and store in secure location

```typescript
// services/security/key-storage.ts
import { safeStorage } from 'electron'

export class KeyStorage {
  private static readonly KEY_PREFIX = 'api_key_'

  static async storeKey(provider: string, apiKey: string): Promise<void> {
    const encrypted = safeStorage.encryptString(apiKey)
    const key = `${this.KEY_PREFIX}${provider}`

    // Store encrypted key in database or secure storage
    await db.insert(secureSettings)
      .values({ key, value: encrypted.toString('base64') })
  }

  static async retrieveKey(provider: string): Promise<string | null> {
    const key = `${this.KEY_PREFIX}${provider}`
    const record = await db.query.secureSettings.findFirst({
      where: eq(secureSettings.key, key)
    })

    if (!record) return null

    const encrypted = Buffer.from(record.value, 'base64')
    return safeStorage.decryptString(encrypted)
  }
}
```

### 8.2 File System Access

**Validation**:
```typescript
// services/file-system/path-validator.ts
export class PathValidator {
  static isValidProjectPath(path: string): boolean {
    // Prevent access to system directories
    const forbiddenPaths = [
      '/System',
      '/Windows',
      'C:\\Windows',
      '/usr/bin',
      '/etc'
    ]

    return !forbiddenPaths.some(forbidden =>
      path.toLowerCase().startsWith(forbidden.toLowerCase())
    )
  }

  static isSafeRelativePath(basePath: string, relativePath: string): boolean {
    const resolved = path.resolve(basePath, relativePath)
    return resolved.startsWith(basePath)
  }
}
```

### 8.3 Input Sanitization

**Zod Validation**:
```typescript
// Always validate user inputs
const CreateProjectSchema = z.object({
  name: z.string().min(1).max(255).regex(/^[a-zA-Z0-9-_ ]+$/),
  rootPath: z.string().refine(PathValidator.isValidProjectPath, {
    message: 'Invalid project path'
  })
})
```

---

## 9. Testing Strategy

### 9.1 Testing Pyramid

```
        ┌─────────────┐
        │   E2E Tests │  ← Playwright (Electron)
        └─────────────┘
       ┌───────────────┐
       │Integration Tests│ ← Jest + Testing Library
       └───────────────┘
     ┌───────────────────┐
     │   Unit Tests      │ ← Jest + Vitest
     └───────────────────┘
```

### 9.2 Unit Testing

```typescript
// __tests__/services/project-service.test.ts
import { ProjectService } from '@/services/project-service'
import { ProjectRepository } from '@/repositories/project-repository'

jest.mock('@/repositories/project-repository')

describe('ProjectService', () => {
  let service: ProjectService
  let mockRepo: jest.Mocked<ProjectRepository>

  beforeEach(() => {
    mockRepo = new ProjectRepository() as jest.Mocked<ProjectRepository>
    service = new ProjectService(mockRepo)
  })

  describe('createProject', () => {
    it('should create a project with valid data', async () => {
      const projectData = {
        name: 'Test Project',
        rootPath: '/path/to/project'
      }

      mockRepo.create.mockResolvedValue({
        id: '123',
        ...projectData,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      const result = await service.createProject(projectData)

      expect(result).toHaveProperty('id')
      expect(result.name).toBe(projectData.name)
      expect(mockRepo.create).toHaveBeenCalledWith(projectData)
    })

    it('should throw error for invalid project name', async () => {
      await expect(
        service.createProject({ name: '', rootPath: '/path' })
      ).rejects.toThrow(ValidationError)
    })
  })
})
```

### 9.3 Integration Testing

```typescript
// __tests__/integration/feature-plan-workflow.test.ts
import { FeaturePlanService } from '@/services/feature-plan-service'
import { AgentOrchestrationService } from '@/services/agent-orchestration-service'

describe('Feature Plan Workflow', () => {
  it('should complete full workflow', async () => {
    // Create project
    const project = await projectService.createProject({
      name: 'Test Project',
      rootPath: '/test/path'
    })

    // Create plan
    const plan = await featurePlanService.createPlan(
      project.id,
      'Test Feature'
    )

    // Step 1: Refinement
    const refined = await agentService.refineFeatureRequest(
      'Add user authentication',
      project.context,
      defaultAgentConfig
    )

    expect(refined.refinedRequest).toBeDefined()

    // Step 2: File Discovery
    const files = await agentService.discoverFiles(
      refined.refinedRequest,
      project.rootPath,
      defaultAgentConfig
    )

    expect(files.length).toBeGreaterThan(0)

    // Step 3: Implementation Planning
    const implementationPlan = await agentService.generateImplementationPlan(
      refined.refinedRequest,
      files,
      defaultAgentConfig
    )

    expect(implementationPlan.steps.length).toBeGreaterThan(0)
  })
})
```

---

## 10. Deployment & Distribution

### 10.1 Build Configuration

```json
// electron-builder.json
{
  "appId": "com.featureplanning.assistant",
  "productName": "Feature Planning Assistant",
  "directories": {
    "output": "dist",
    "buildResources": "build"
  },
  "files": [
    "electron/**/*",
    "out/**/*"
  ],
  "mac": {
    "category": "public.app-category.developer-tools",
    "target": ["dmg", "zip"]
  },
  "win": {
    "target": ["nsis", "portable"]
  },
  "linux": {
    "target": ["AppImage", "deb"]
  }
}
```

### 10.2 Update Strategy

**Electron Auto-Updater**:
```typescript
// electron/main/auto-updater.ts
import { autoUpdater } from 'electron-updater'

export function initAutoUpdater() {
  autoUpdater.checkForUpdatesAndNotify()

  autoUpdater.on('update-available', () => {
    // Notify user of available update
  })

  autoUpdater.on('update-downloaded', () => {
    // Prompt user to restart and install
  })
}
```

---

**End of Technical Architecture Document**
