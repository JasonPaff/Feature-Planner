import { AIService, AIServiceConfig, StreamTextOptions } from './ai.service'

export type AgentStepType = 'refinement' | 'discovery' | 'planning'

export interface AgentConfig {
  id: string
  name: string
  stepType: AgentStepType
  provider: 'anthropic' | 'openai' | 'google'
  modelName: string
  temperature: number
  maxOutputTokens: number
  promptTemplate?: string
  isDefault: boolean
}

export interface RefinementInput {
  featureRequest: string
  projectContext?: string
}

export interface RefinementOutput {
  refinedRequest: string
  clarifications: string[]
  suggestedApproach: string
}

export interface DiscoveryInput {
  refinedRequest: string
  projectPath: string
  existingFiles?: string[]
}

export interface DiscoveredFile {
  filePath: string
  absolutePath: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  relevanceDescription: string
  role: string
  currentFunctionality: string
  keyExports: string
  integrationPoints: string
  featureRelationship: string
}

export interface DiscoveryOutput {
  files: DiscoveredFile[]
}

export interface PlanningInput {
  refinedRequest: string
  discoveredFiles: DiscoveredFile[]
  projectContext?: string
}

export interface ImplementationStep {
  order: number
  title: string
  description: string
  affectedFiles: string[]
  dependencies: number[]
  estimatedComplexity: 'low' | 'medium' | 'high'
  successCriteria: string[]
  qualityGates: string[]
}

export interface PlanningOutput {
  steps: ImplementationStep[]
  overallStrategy: string
  risks: string[]
}

/**
 * Agent Orchestration Service
 * Manages the AI agents for each step of the feature planning workflow
 */
export class AgentOrchestrationService {
  private aiServices: Map<string, AIService> = new Map()

  /**
   * Initialize an AI service for a specific agent configuration
   */
  async initializeAgent(config: AgentConfig, apiKey: string): Promise<void> {
    const aiServiceConfig: AIServiceConfig = {
      provider: config.provider,
      modelName: config.modelName,
      temperature: config.temperature,
      maxOutputTokens: config.maxOutputTokens,
      apiKey,
    }

    const aiService = new AIService(aiServiceConfig)
    this.aiServices.set(config.id, aiService)
  }

  /**
   * Get an AI service by agent config ID
   */
  private getAIService(agentId: string): AIService {
    const service = this.aiServices.get(agentId)
    if (!service) {
      throw new Error(`AI service not initialized for agent: ${agentId}`)
    }
    return service
  }

  /**
   * Step 1: Refine the feature request
   */
  async refineFeatureRequest(
    agentId: string,
    input: RefinementInput,
    onChunk?: (text: string) => void
  ): Promise<RefinementOutput> {
    const aiService = this.getAIService(agentId)

    const systemPrompt = `You are an expert software architect helping to refine feature requests.
Your goal is to:
1. Clarify vague or ambiguous requirements
2. Identify potential edge cases or concerns
3. Suggest a high-level technical approach

Respond in JSON format with this structure:
{
  "refinedRequest": "Clear, detailed description of the feature",
  "clarifications": ["Question or clarification 1", "Question 2"],
  "suggestedApproach": "High-level technical approach"
}`

    const prompt = `Project Context:
${input.projectContext || 'No additional context provided'}

Original Feature Request:
${input.featureRequest}

Please analyze this feature request and provide a refined version with clarifications and suggested approach.`

    try {
      const result = await aiService.streamText({
        prompt,
        systemPrompt,
        onChunk,
      })

      // Parse the JSON response
      const parsed = this.parseJSONResponse<RefinementOutput>(result.text)
      return parsed
    } catch (error) {
      throw new Error(
        `Failed to refine feature request: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  /**
   * Step 2: Discover relevant files
   */
  async discoverFiles(
    agentId: string,
    input: DiscoveryInput,
    onChunk?: (text: string) => void
  ): Promise<DiscoveryOutput> {
    const aiService = this.getAIService(agentId)

    const systemPrompt = `You are an expert code analyst specializing in codebase navigation and file dependency analysis. Your role is to identify all files in a project that are relevant to implementing a specific feature.

When analyzing files, you should:

1. **Prioritize by Relevance**: Assign each file a priority level (critical, high, medium, low) based on how central it is to the feature implementation.

2. **Identify Roles**: Determine each file's role in the feature (e.g., data model, API endpoint, UI component, service layer, utility, test file, configuration).

3. **Explain Relevance**: Clearly describe WHY each file is relevant and how it relates to the feature.

4. **Analyze Current State**: Describe what the file currently does and what functionality it provides.

5. **Identify Key Exports**: List the main exports, classes, functions, or components from each file.

6. **Map Integration Points**: Identify how each file integrates with other parts of the system.

7. **Consider Dependencies**: Think about files that may not be directly modified but are dependencies or are depended upon.

Priority Guidelines:
- **Critical**: Files that MUST be modified for core feature functionality
- **High**: Files that should be modified for complete feature implementation
- **Medium**: Files that may need modification or should be reviewed
- **Low**: Files that provide context but likely won't need changes

Output Format:
Return a JSON object with the following structure:
{
  "files": [
    {
      "filePath": "string - relative path from project root",
      "absolutePath": "string - absolute file path",
      "priority": "critical|high|medium|low",
      "relevanceDescription": "string - why this file is relevant",
      "role": "string - the file's role in the feature",
      "currentFunctionality": "string - what the file currently does",
      "keyExports": "string - main exports, classes, functions",
      "integrationPoints": "string - how it integrates with other files",
      "featureRelationship": "string - specific relationship to this feature"
    }
  ]
}`

    const existingFilesList =
      input.existingFiles && input.existingFiles.length > 0
        ? `\n\n### File List\n${input.existingFiles.slice(0, 500).join('\n')}${input.existingFiles.length > 500 ? '\n\n(List truncated - showing first 500 files)' : ''}`
        : ''

    const prompt = `Analyze the following project and identify all files relevant to implementing this feature.

## Feature Request
${input.refinedRequest}

## Project Structure

### Project Root
${input.projectPath}${existingFilesList}

## Instructions

Please analyze the project and identify ALL relevant files for implementing this feature. For each file, provide:
1. Priority level (critical/high/medium/low)
2. Role in the feature implementation
3. Why it's relevant
4. Current functionality
5. Key exports/components
6. Integration points
7. Relationship to the feature

Focus on:
- Files that will need to be modified
- Files that will need to be created (if pattern is clear)
- Files that provide important context
- Dependencies and related files

Return your response as a JSON object following the specified format.`

    try {
      const result = await aiService.streamText({
        prompt,
        systemPrompt,
        onChunk,
      })

      // Parse the JSON response
      const parsed = this.parseJSONResponse<DiscoveryOutput>(result.text)
      return parsed
    } catch (error) {
      throw new Error(
        `Failed to discover files: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  /**
   * Step 3: Generate implementation plan
   */
  async generateImplementationPlan(
    agentId: string,
    input: PlanningInput,
    onChunk?: (text: string) => void
  ): Promise<PlanningOutput> {
    const aiService = this.getAIService(agentId)

    const systemPrompt = `You are an expert software architect creating detailed implementation plans.
Your goal is to:
1. Break down the feature into clear, sequential steps
2. Identify dependencies between steps
3. Specify files affected by each step
4. Define success criteria and quality gates
5. Estimate complexity for each step

Respond in JSON format with this structure:
{
  "steps": [
    {
      "order": 1,
      "title": "Brief step title",
      "description": "Detailed description of what to do",
      "affectedFiles": ["file1.ts", "file2.ts"],
      "dependencies": [],
      "estimatedComplexity": "low|medium|high",
      "successCriteria": ["Criterion 1", "Criterion 2"],
      "qualityGates": ["Gate 1", "Gate 2"]
    }
  ],
  "overallStrategy": "High-level strategy explanation",
  "risks": ["Risk 1", "Risk 2"]
}`

    const filesContext = input.discoveredFiles
      .map(
        (f) =>
          `- ${f.path} (${f.priority} priority): ${f.role}`
      )
      .join('\n')

    const prompt = `Feature Request:
${input.refinedRequest}

Relevant Files:
${filesContext}

Project Context:
${input.projectContext || 'No additional context provided'}

Please create a detailed implementation plan with clear steps, dependencies, and success criteria.`

    try {
      const result = await aiService.streamText({
        prompt,
        systemPrompt,
        onChunk,
      })

      // Parse the JSON response
      const parsed = this.parseJSONResponse<PlanningOutput>(result.text)
      return parsed
    } catch (error) {
      throw new Error(
        `Failed to generate plan: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  /**
   * Parse JSON response from AI, handling markdown code blocks
   */
  private parseJSONResponse<T>(text: string): T {
    try {
      // Remove markdown code blocks if present
      let cleaned = text.trim()

      // Check for markdown code blocks
      const codeBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
      if (codeBlockMatch && codeBlockMatch[1]) {
        cleaned = codeBlockMatch[1].trim()
      }

      // Parse the JSON
      return JSON.parse(cleaned) as T
    } catch (error) {
      throw new Error(
        `Failed to parse AI response as JSON: ${error instanceof Error ? error.message : 'Unknown error'}\n\nResponse:\n${text}`
      )
    }
  }

  /**
   * Test an agent configuration
   */
  async testAgent(agentId: string): Promise<boolean> {
    try {
      const aiService = this.getAIService(agentId)
      return await aiService.testConnection()
    } catch (error) {
      return false
    }
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.aiServices.clear()
  }
}
