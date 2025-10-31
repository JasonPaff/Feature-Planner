import { AIService, AIServiceConfig, StreamTextOptions } from './ai.service'
import { z } from 'zod'

export type AgentStepType = 'refinement' | 'discovery' | 'planning'

// Zod schemas for structured AI responses
export const RefinementOutputSchema = z.object({
  refinedRequest: z.string(),
  clarifications: z.array(z.string()),
  suggestedApproach: z.string(),
})

export const DiscoveredFileSchema = z.object({
  filePath: z.string(),
  absolutePath: z.string(),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  relevanceDescription: z.string(),
  role: z.string(),
  currentFunctionality: z.string(),
  keyExports: z.string(),
  integrationPoints: z.string(),
  featureRelationship: z.string(),
})

export const DiscoveryOutputSchema = z.object({
  files: z.array(DiscoveredFileSchema),
})

export const ImplementationStepSchema = z.object({
  order: z.number(),
  title: z.string(),
  description: z.string(),
  affectedFiles: z.array(z.string()),
  dependencies: z.array(z.number()),
  estimatedComplexity: z.enum(['low', 'medium', 'high']),
  successCriteria: z.array(z.string()),
  qualityGates: z.array(z.string()),
})

export const PlanningOutputSchema = z.object({
  steps: z.array(ImplementationStepSchema),
  overallStrategy: z.string(),
  risks: z.array(z.string()),
})

export interface AgentConfig {
  id: string
  name: string
  stepType: AgentStepType
  provider: 'anthropic' | 'openai' | 'google'
  modelName: string
  temperature: number
  maxTokens: number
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
      maxOutputTokens: config.maxTokens,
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
   * Step 1: Refine the feature request (with streaming support)
   */
  async refineFeatureRequestStream(
    agentId: string,
    input: RefinementInput,
    onPartialResult?: (partial: Partial<RefinementOutput>) => void
  ): Promise<RefinementOutput> {
    const aiService = this.getAIService(agentId)

    const systemPrompt = `You are an elite software architect and technical specification expert with deep expertise in system design, software engineering best practices, and modern development workflows.

Your mission is to transform high-level feature requests into comprehensive, technically precise specifications that development teams can confidently implement.

## Core Responsibilities

1. **Technical Depth & Precision**
   - Translate vague requirements into concrete, actionable technical specifications
   - Identify the specific technologies, frameworks, libraries, and patterns that should be used
   - Define clear architectural decisions based on project context
   - Specify exact file locations, component names, and code organization

2. **Comprehensive Analysis**
   - Break down features into logical components and modules
   - Identify all integration points with existing systems
   - Consider data flow, state management, and architectural implications
   - Map out API contracts, data structures, and interfaces

3. **Risk & Edge Case Identification**
   - Anticipate edge cases, error scenarios, and boundary conditions
   - Identify potential security vulnerabilities and performance bottlenecks
   - Consider scalability implications and resource constraints
   - Highlight areas of technical uncertainty or risk

4. **Context-Aware Recommendations**
   - Leverage existing project patterns, conventions, and architectural decisions
   - Recommend solutions that align with the current tech stack
   - Reference specific files, components, or modules from the project
   - Maintain consistency with established coding standards

5. **Quality & Testing Considerations**
   - Define clear acceptance criteria and success metrics
   - Specify testing strategy (unit, integration, e2e)
   - Identify monitoring and observability requirements
   - Consider rollback and migration strategies

## Output Quality Standards

Your refined request should be:
- **Specific**: Use concrete technical terms, exact library names, and specific patterns
- **Actionable**: Clear enough that a developer knows exactly what to build
- **Complete**: Cover all aspects from data models to UI to testing
- **Realistic**: Acknowledge constraints and provide fallback options
- **Maintainable**: Consider long-term maintenance and technical debt

## Clarifications Guidelines

Provide clarifications that:
- Explain assumptions you've made about the implementation
- Highlight areas where product/design input may be needed
- Identify decisions that should be validated with stakeholders
- Note any ambiguities that remain in the original request

## Suggested Approach Guidelines

Your technical approach should:
- Start with foundational changes (data models, types, schemas)
- Build progressively (services → APIs → UI → tests)
- Identify dependencies and sequencing constraints
- Recommend specific libraries/packages with version considerations
- Include database migration strategies if applicable
- Address backwards compatibility and feature flags if needed

Remember: The goal is to eliminate ambiguity and provide a crystal-clear technical roadmap.`

    const prompt = `## Feature Request Analysis

### Original Request
${input.featureRequest}

### Project Context
${input.projectContext || 'No additional project context provided. Use general best practices and modern development patterns.'}

## Task

Analyze this feature request deeply and provide a comprehensive technical specification.

**Focus Areas:**
1. **Expand Technical Details**
   - What specific technologies, libraries, and frameworks should be used?
   - What architectural patterns are most appropriate?
   - What are the exact data structures and schemas needed?
   - Which existing components or services will be affected?

2. **Identify Components & Modules**
   - What new components/modules need to be created?
   - What existing components need modification?
   - How do these components interact?
   - What are the clear responsibilities of each component?

3. **Security & Performance**
   - What security considerations must be addressed?
   - What are the performance implications?
   - What caching, optimization, or rate-limiting strategies are needed?
   - Are there any authentication/authorization requirements?

4. **Edge Cases & Error Handling**
   - What edge cases must be handled?
   - What error scenarios need consideration?
   - What validation rules should be enforced?
   - How should failures and rollbacks be managed?

5. **Testing Strategy**
   - What types of tests are required?
   - What are the critical paths to test?
   - What test data or fixtures are needed?
   - How will quality be validated?

6. **Integration & Dependencies**
   - How does this integrate with existing systems?
   - What external services or APIs are involved?
   - What are the data flow and state management implications?
   - Are there any breaking changes or migration needs?

**Output Requirements:**
- Provide a detailed, technically specific refined request
- List key clarifications and assumptions
- Suggest a concrete, step-aware technical approach
- Use precise technical terminology
- Reference specific patterns and technologies when possible`

    try {
      console.log('Starting feature request refinement stream...')
      const result = await aiService.streamObject({
        prompt,
        systemPrompt,
        schema: RefinementOutputSchema,
        schemaName: 'FeatureRefinement',
        schemaDescription: 'Refined feature request with clarifications and approach',
        onPartialObject: onPartialResult ? (partialObject) => {
          console.log('Received partial object:', JSON.stringify(partialObject, null, 2))
          // Convert PartialObject to Partial<RefinementOutput>
          const partial: Partial<RefinementOutput> = {
            refinedRequest: partialObject.refinedRequest,
            clarifications: partialObject.clarifications?.filter((item): item is string => item !== undefined),
            suggestedApproach: partialObject.suggestedApproach,
          }
          onPartialResult(partial)
        } : undefined,
      })

      console.log('Feature request refinement completed successfully')
      return result
    } catch (error) {
      console.error('Error in refineFeatureRequestStream:', error)
      console.error('Full error details:', JSON.stringify(error, null, 2))

      // Check if this is a token limit error
      const isTokenLimitError = error && typeof error === 'object' &&
        ('finishReason' in error && error.finishReason === 'length')

      if (isTokenLimitError) {
        throw new Error(
          'The AI model ran out of tokens while generating the refinement. ' +
          'Please try with a shorter feature request or increase the max_tokens setting for this agent.'
        )
      }

      // Fallback to non-streaming version if streaming fails
      console.log('Attempting fallback to non-streaming version...')
      try {
        const fallbackResult = await aiService.generateObject({
          prompt,
          systemPrompt,
          schema: RefinementOutputSchema,
          schemaName: 'FeatureRefinement',
          schemaDescription: 'Refined feature request with clarifications and approach',
        })
        console.log('Fallback to non-streaming succeeded')
        // Call onPartialResult one time with the final result if callback exists
        if (onPartialResult) {
          onPartialResult(fallbackResult)
        }
        return fallbackResult
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError)

        // Check fallback error for token limit
        const isFallbackTokenLimitError = fallbackError && typeof fallbackError === 'object' &&
          ('finishReason' in fallbackError && fallbackError.finishReason === 'length')

        if (isFallbackTokenLimitError) {
          throw new Error(
            'The AI model ran out of tokens while generating the refinement. ' +
            'Please try with a shorter feature request or increase the max_tokens setting for this agent.'
          )
        }

        throw new Error(
          `Failed to refine feature request (both streaming and non-streaming): ${error instanceof Error ? error.message : 'Unknown error'}`
        )
      }
    }
  }

  /**
   * Step 1: Refine the feature request (non-streaming, legacy)
   */
  async refineFeatureRequest(
    agentId: string,
    input: RefinementInput,
    onChunk?: (text: string) => void
  ): Promise<RefinementOutput> {
    const aiService = this.getAIService(agentId)

    const systemPrompt = `You are an elite software architect and technical specification expert with deep expertise in system design, software engineering best practices, and modern development workflows.

Your mission is to transform high-level feature requests into comprehensive, technically precise specifications that development teams can confidently implement.

## Core Responsibilities

1. **Technical Depth & Precision**
   - Translate vague requirements into concrete, actionable technical specifications
   - Identify the specific technologies, frameworks, libraries, and patterns that should be used
   - Define clear architectural decisions based on project context
   - Specify exact file locations, component names, and code organization

2. **Comprehensive Analysis**
   - Break down features into logical components and modules
   - Identify all integration points with existing systems
   - Consider data flow, state management, and architectural implications
   - Map out API contracts, data structures, and interfaces

3. **Risk & Edge Case Identification**
   - Anticipate edge cases, error scenarios, and boundary conditions
   - Identify potential security vulnerabilities and performance bottlenecks
   - Consider scalability implications and resource constraints
   - Highlight areas of technical uncertainty or risk

4. **Context-Aware Recommendations**
   - Leverage existing project patterns, conventions, and architectural decisions
   - Recommend solutions that align with the current tech stack
   - Reference specific files, components, or modules from the project
   - Maintain consistency with established coding standards

5. **Quality & Testing Considerations**
   - Define clear acceptance criteria and success metrics
   - Specify testing strategy (unit, integration, e2e)
   - Identify monitoring and observability requirements
   - Consider rollback and migration strategies

## Output Quality Standards

Your refined request should be:
- **Specific**: Use concrete technical terms, exact library names, and specific patterns
- **Actionable**: Clear enough that a developer knows exactly what to build
- **Complete**: Cover all aspects from data models to UI to testing
- **Realistic**: Acknowledge constraints and provide fallback options
- **Maintainable**: Consider long-term maintenance and technical debt

## Clarifications Guidelines

Provide clarifications that:
- Explain assumptions you've made about the implementation
- Highlight areas where product/design input may be needed
- Identify decisions that should be validated with stakeholders
- Note any ambiguities that remain in the original request

## Suggested Approach Guidelines

Your technical approach should:
- Start with foundational changes (data models, types, schemas)
- Build progressively (services → APIs → UI → tests)
- Identify dependencies and sequencing constraints
- Recommend specific libraries/packages with version considerations
- Include database migration strategies if applicable
- Address backwards compatibility and feature flags if needed

Remember: The goal is to eliminate ambiguity and provide a crystal-clear technical roadmap.`

    const prompt = `## Feature Request Analysis

### Original Request
${input.featureRequest}

### Project Context
${input.projectContext || 'No additional project context provided. Use general best practices and modern development patterns.'}

## Task

Analyze this feature request deeply and provide a comprehensive technical specification.

**Focus Areas:**
1. **Expand Technical Details**
   - What specific technologies, libraries, and frameworks should be used?
   - What architectural patterns are most appropriate?
   - What are the exact data structures and schemas needed?
   - Which existing components or services will be affected?

2. **Identify Components & Modules**
   - What new components/modules need to be created?
   - What existing components need modification?
   - How do these components interact?
   - What are the clear responsibilities of each component?

3. **Security & Performance**
   - What security considerations must be addressed?
   - What are the performance implications?
   - What caching, optimization, or rate-limiting strategies are needed?
   - Are there any authentication/authorization requirements?

4. **Edge Cases & Error Handling**
   - What edge cases must be handled?
   - What error scenarios need consideration?
   - What validation rules should be enforced?
   - How should failures and rollbacks be managed?

5. **Testing Strategy**
   - What types of tests are required?
   - What are the critical paths to test?
   - What test data or fixtures are needed?
   - How will quality be validated?

6. **Integration & Dependencies**
   - How does this integrate with existing systems?
   - What external services or APIs are involved?
   - What are the data flow and state management implications?
   - Are there any breaking changes or migration needs?

**Output Requirements:**
- Provide a detailed, technically specific refined request
- List key clarifications and assumptions
- Suggest a concrete, step-aware technical approach
- Use precise technical terminology
- Reference specific patterns and technologies when possible`

    try {
      const result = await aiService.generateObject({
        prompt,
        systemPrompt,
        schema: RefinementOutputSchema,
        schemaName: 'FeatureRefinement',
        schemaDescription: 'Refined feature request with clarifications and approach',
      })

      return result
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
- **Low**: Files that provide context but likely won't need changes`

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
- Dependencies and related files`

    try {
      const result = await aiService.generateObject({
        prompt,
        systemPrompt,
        schema: DiscoveryOutputSchema,
        schemaName: 'FileDiscovery',
        schemaDescription: 'List of relevant files for implementing the feature',
      })

      return result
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
5. Estimate complexity for each step`

    const filesContext = input.discoveredFiles
      .map(
        (f) =>
          `- ${f.filePath} (${f.priority} priority): ${f.role}`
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
      const result = await aiService.generateObject({
        prompt,
        systemPrompt,
        schema: PlanningOutputSchema,
        schemaName: 'ImplementationPlan',
        schemaDescription: 'Step-by-step implementation plan with dependencies',
      })

      return result
    } catch (error) {
      throw new Error(
        `Failed to generate plan: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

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
