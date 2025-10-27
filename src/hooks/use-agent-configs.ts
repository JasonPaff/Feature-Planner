import { useState, useEffect, useCallback } from 'react'
import type { AgentConfig } from '@/lib/repositories/agent-config.repository'

export function useAgentConfigs(stepType?: 'refinement' | 'discovery' | 'planning') {
  const [agents, setAgents] = useState<AgentConfig[]>([])
  const [defaultAgent, setDefaultAgent] = useState<AgentConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAgents = useCallback(async () => {
    if (!stepType) return

    setLoading(true)
    setError(null)
    try {
      const result = await window.electron.agentConfig.getByStepType(stepType)
      setAgents(result as AgentConfig[])

      // Get default agent
      const defaultResult = await window.electron.agentConfig.getDefault(stepType)
      setDefaultAgent(defaultResult as AgentConfig | null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch agent configs')
    } finally {
      setLoading(false)
    }
  }, [stepType])

  useEffect(() => {
    fetchAgents()
  }, [fetchAgents])

  return {
    agents,
    defaultAgent,
    loading,
    error,
    refetch: fetchAgents,
  }
}
