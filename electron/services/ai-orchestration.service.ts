import type { Database } from 'better-sqlite3'
import {
  AgentOrchestrationService,
  type AgentConfig,
  type RefinementInput,
  type RefinementOutput,
  type DiscoveryInput,
  type DiscoveryOutput,
  type PlanningInput,
  type PlanningOutput,
} from '../../src/lib/ai/agent-orchestration.service'
import { AgentConfigRepository } from '../../src/lib/repositories/agent-config.repository'
import { getApiKeyService } from './index'

export class AIOrchestrationServiceWrapper {
  private orchestrationService: AgentOrchestrationService
  private agentConfigRepository: AgentConfigRepository
  private apiKeyService: ReturnType<typeof getApiKeyService>

  constructor(db: Database) {
    this.orchestrationService = new AgentOrchestrationService()
    this.agentConfigRepository = new AgentConfigRepository(db)
    this.apiKeyService = getApiKeyService()
  }

  /**
   * Initialize an agent with its configuration and API key
   */
  async initializeAgent(agentId: string): Promise<void> {
    const config = await this.agentConfigRepository.findById(agentId)
    if (!config) {
      throw new Error(`Agent configuration not found: ${agentId}`)
    }

    const apiKey = await this.apiKeyService.getApiKey(config.provider)
    if (!apiKey) {
      throw new Error(`API key not configured for provider: ${config.provider}`)
    }

    await this.orchestrationService.initializeAgent(config as AgentConfig, apiKey)
  }

  /**
   * Refine a feature request using the specified agent (with streaming)
   */
  async refineFeatureRequestStream(
    agentId: string,
    input: RefinementInput,
    onPartialResult?: (partial: Partial<RefinementOutput>) => void
  ): Promise<RefinementOutput> {
    await this.initializeAgent(agentId)
    return this.orchestrationService.refineFeatureRequestStream(agentId, input, onPartialResult)
  }

  /**
   * Refine a feature request using the specified agent (non-streaming, legacy)
   */
  async refineFeatureRequest(
    agentId: string,
    input: RefinementInput,
    onChunk?: (text: string) => void
  ): Promise<RefinementOutput> {
    await this.initializeAgent(agentId)
    return this.orchestrationService.refineFeatureRequest(agentId, input, onChunk)
  }

  /**
   * Discover relevant files using the specified agent
   */
  async discoverFiles(
    agentId: string,
    input: DiscoveryInput,
    onChunk?: (text: string) => void
  ): Promise<DiscoveryOutput> {
    await this.initializeAgent(agentId)
    return this.orchestrationService.discoverFiles(agentId, input, onChunk)
  }

  /**
   * Generate an implementation plan using the specified agent
   */
  async generateImplementationPlan(
    agentId: string,
    input: PlanningInput,
    onChunk?: (text: string) => void
  ): Promise<PlanningOutput> {
    await this.initializeAgent(agentId)
    return this.orchestrationService.generateImplementationPlan(agentId, input, onChunk)
  }

  /**
   * Test an agent configuration
   */
  async testAgent(agentId: string): Promise<boolean> {
    await this.initializeAgent(agentId)
    return this.orchestrationService.testAgent(agentId)
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.orchestrationService.dispose()
  }
}
