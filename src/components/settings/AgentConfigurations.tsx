'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus } from 'lucide-react'
import { AgentConfigCard } from './AgentConfigCard'
import { AgentConfigDialog } from './AgentConfigDialog'
import { useAgentConfigs } from '@/hooks/use-agent-configs'
import { EmptyState } from '@/components/ui/empty-state'
import { ListSkeleton } from '@/components/ui/loading-skeletons'
import type { AgentConfig } from '@/lib/repositories/agent-config.repository'

type StepType = 'refinement' | 'discovery' | 'planning'

export function AgentConfigurations() {
  const [selectedStepType, setSelectedStepType] = useState<StepType>('refinement')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAgent, setEditingAgent] = useState<AgentConfig | null>(null)

  const { agents, loading, error, refetch } = useAgentConfigs(selectedStepType)

  const handleCreate = () => {
    setEditingAgent(null)
    setDialogOpen(true)
  }

  const handleEdit = (agent: AgentConfig) => {
    setEditingAgent(agent)
    setDialogOpen(true)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setEditingAgent(null)
    void refetch()
  }

  const getStepTypeTitle = (type: StepType) => {
    switch (type) {
      case 'refinement':
        return 'Feature Refinement Agents'
      case 'discovery':
        return 'File Discovery Agents'
      case 'planning':
        return 'Implementation Planning Agents'
    }
  }

  const getStepTypeDescription = (type: StepType) => {
    switch (type) {
      case 'refinement':
        return 'Agents that enhance feature requests with technical details'
      case 'discovery':
        return 'Agents that identify relevant files in your codebase'
      case 'planning':
        return 'Agents that generate step-by-step implementation plans'
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Agent Configurations</CardTitle>
          <CardDescription>
            Customize agent behavior for refinement, discovery, and planning steps.
            Each step type can have multiple agent configurations with different models and
            parameters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={selectedStepType}
            onValueChange={(value) => setSelectedStepType(value as StepType)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="refinement">Refinement</TabsTrigger>
              <TabsTrigger value="discovery">Discovery</TabsTrigger>
              <TabsTrigger value="planning">Planning</TabsTrigger>
            </TabsList>

            {(['refinement', 'discovery', 'planning'] as StepType[]).map((stepType) => (
              <TabsContent key={stepType} value={stepType} className="space-y-4 mt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{getStepTypeTitle(stepType)}</h3>
                    <p className="text-sm text-muted-foreground">
                      {getStepTypeDescription(stepType)}
                    </p>
                  </div>
                  <Button onClick={handleCreate} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    New Agent
                  </Button>
                </div>

                {loading && <ListSkeleton count={3} />}

                {error && (
                  <div className="text-sm text-destructive bg-destructive/10 p-4 rounded-md">
                    {error}
                  </div>
                )}

                {!loading && !error && agents.length === 0 && (
                  <EmptyState
                    title="No agent configurations"
                    description={`Create your first ${stepType} agent configuration to get started.`}
                    action={{
                      label: 'Create Agent',
                      onClick: handleCreate,
                    }}
                  />
                )}

                {!loading && !error && agents.length > 0 && (
                  <div className="grid gap-4">
                    {agents.map((agent) => (
                      <AgentConfigCard
                        key={agent.id}
                        agent={agent}
                        onEdit={() => handleEdit(agent)}
                        onRefetch={refetch}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <AgentConfigDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        stepType={selectedStepType}
        editingAgent={editingAgent}
      />
    </div>
  )
}
