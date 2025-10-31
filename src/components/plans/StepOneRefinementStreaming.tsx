'use client'

import { useState, useRef, useEffect } from 'react'
import { Loader2, Sparkles, RotateCcw, Edit, Save, X } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { useAgentConfigs } from '@/hooks/use-agent-configs'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'
import type { RefinementOutput } from '@/lib/ai/agent-orchestration.service'
import { Conversation, ConversationContent } from '@/components/ai-elements/conversation'
import { Message, MessageContent } from '@/components/ai-elements/message'
import { Response } from '@/components/ai-elements/response'
import { Shimmer } from '@/components/ai-elements/shimmer'

interface StepOneRefinementStreamingProps {
  plan: FeaturePlan
  onComplete: () => void
  onUpdate: (plan: FeaturePlan) => void
}

export function StepOneRefinementStreaming({ plan, onComplete, onUpdate }: StepOneRefinementStreamingProps) {
  const { toast } = useToast()
  const { agents, defaultAgent, loading: agentsLoading } = useAgentConfigs('refinement')

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(
    defaultAgent?.id || null
  )
  const [isRefining, setIsRefining] = useState(false)
  const [streamingPartial, setStreamingPartial] = useState<Partial<RefinementOutput> | null>(null)
  const [refinementResult, setRefinementResult] = useState<RefinementOutput | null>(() => {
    // Initialize refinement result from plan if it exists
    if (plan.refinedRequest) {
      try {
        return JSON.parse(plan.refinedRequest)
      } catch {
        return {
          refinedRequest: plan.refinedRequest,
          clarifications: [],
          suggestedApproach: '',
        }
      }
    }
    return null
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editedRequest, setEditedRequest] = useState('')
  const originalRequestRef = useRef(plan.refinedRequest)
  const streamingContainerRef = useRef<HTMLDivElement>(null)

  // Update selected agent when default agent loads
  useEffect(() => {
    if (defaultAgent && !selectedAgentId) {
      setSelectedAgentId(defaultAgent.id)
    }
  }, [defaultAgent, selectedAgentId])

  // Auto-scroll to bottom when streaming content updates
  useEffect(() => {
    if (isRefining && streamingPartial && streamingContainerRef.current) {
      streamingContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [isRefining, streamingPartial])

  const handleRefineStreaming = async () => {
    if (!selectedAgentId) {
      toast({
        title: 'Error',
        description: 'Please select an AI agent',
        variant: 'destructive',
      })
      return
    }

    setIsRefining(true)
    setStreamingPartial(null)

    try {
      await window.electron.ai.refineFeatureRequestStream(
        selectedAgentId,
        {
          featureRequest: plan.originalRequest,
          projectContext: '', // TODO: Load project context
        },
        // onStream callback
        (partial: unknown) => {
          setStreamingPartial(partial as Partial<RefinementOutput>)
        },
        // onComplete callback
        async (result: unknown) => {
          const refinementOutput = result as RefinementOutput
          setRefinementResult(refinementOutput)
          setStreamingPartial(null)

          // Save to database
          const updatedPlan = await window.electron.featurePlan.update(plan.id, {
            refinedRequest: JSON.stringify(refinementOutput),
          })

          if (updatedPlan) {
            onUpdate(updatedPlan as FeaturePlan)
            originalRequestRef.current = JSON.stringify(refinementOutput)
          }

          setIsRefining(false)

          toast({
            title: 'Success',
            description: 'Feature request refined successfully',
          })
        },
        // onError callback
        (error: string) => {
          console.error('Error refining request:', error)
          setIsRefining(false)
          setStreamingPartial(null)

          toast({
            title: 'Error',
            description: error || 'Failed to refine request',
            variant: 'destructive',
          })
        }
      )
    } catch (error) {
      console.error('Error starting refinement:', error)
      setIsRefining(false)
      setStreamingPartial(null)

      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to start refinement',
        variant: 'destructive',
      })
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
    setEditedRequest(refinementResult?.refinedRequest || '')
  }

  const handleSaveEdit = async () => {
    if (!refinementResult) return

    const updated: RefinementOutput = {
      ...refinementResult,
      refinedRequest: editedRequest,
    }

    try {
      const updatedPlan = await window.electron.featurePlan.update(plan.id, {
        refinedRequest: JSON.stringify(updated),
      })

      if (updatedPlan) {
        setRefinementResult(updated)
        setIsEditing(false)
        onUpdate(updatedPlan as FeaturePlan)
        originalRequestRef.current = JSON.stringify(updated)

        toast({
          title: 'Success',
          description: 'Changes saved successfully',
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save changes',
        variant: 'destructive',
      })
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditedRequest('')
  }

  const handleRevert = async () => {
    try {
      const updatedPlan = await window.electron.featurePlan.update(plan.id, {
        refinedRequest: null,
      })

      if (updatedPlan) {
        setRefinementResult(null)
        setIsEditing(false)
        onUpdate(updatedPlan as FeaturePlan)

        toast({
          title: 'Success',
          description: 'Reverted to original request',
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to revert changes',
        variant: 'destructive',
      })
    }
  }

  const hasRefinement = !!refinementResult

  return (
    <Card className="p-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Step 1: Feature Refinement</h2>
            <p className="text-muted-foreground mt-1">
              Enhance your feature request with AI-powered analysis
            </p>
          </div>

          {/* Agent Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Agent:</span>
            <Select
              value={selectedAgentId || undefined}
              onValueChange={setSelectedAgentId}
              disabled={isRefining || agentsLoading}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select agent..." />
              </SelectTrigger>
              <SelectContent>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name}
                    {agent.isDefault && ' (Default)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Original Request */}
        <div>
          <label className="text-sm font-medium block mb-2">Original Feature Request</label>
          <Textarea
            value={plan.originalRequest}
            readOnly
            className="min-h-[120px] resize-none bg-muted"
          />
        </div>

        {/* Streaming UI with AI Elements */}
        {isRefining && (
          <Card className="p-6 bg-secondary/50 border-2 border-blue-200 dark:border-blue-800" ref={streamingContainerRef}>
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <Shimmer duration={1.5}>AI is analyzing your feature request...</Shimmer>
              </div>

              {streamingPartial && (
                <div className="space-y-4 animate-in fade-in-50 duration-300">
                  {streamingPartial.refinedRequest && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Refined Request
                      </h4>
                      <div className="p-4 bg-background/80 rounded-lg border">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <pre className="whitespace-pre-wrap font-sans text-sm">
                            {streamingPartial.refinedRequest}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}

                  {streamingPartial.clarifications && streamingPartial.clarifications.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Clarifications ({streamingPartial.clarifications.length})
                      </h4>
                      <div className="p-4 bg-background/80 rounded-lg border">
                        <ul className="space-y-2">
                          {streamingPartial.clarifications.map((clarification, index) => (
                            <li key={`${index}-${clarification?.substring(0, 20)}`} className="text-sm text-muted-foreground flex gap-2">
                              <span className="text-blue-500">•</span>
                              <span>{clarification}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {streamingPartial.suggestedApproach && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Suggested Approach
                      </h4>
                      <div className="p-4 bg-background/80 rounded-lg border">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <pre className="whitespace-pre-wrap font-sans text-sm">
                            {streamingPartial.suggestedApproach}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!streamingPartial && (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">Waiting for AI response...</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Refine Button / Refined Output */}
        {!hasRefinement && !isRefining && (
          <div className="space-y-4">
            <Button
              onClick={handleRefineStreaming}
              disabled={isRefining || !selectedAgentId}
              size="lg"
              className="w-full"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Refine with AI
            </Button>

            {/* Tip Card */}
            <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
              <div className="flex gap-2">
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                    AI will enhance your request with:
                  </p>
                  <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Technical implementation details</li>
                    <li>• Relevant project context</li>
                    <li>• Potential edge cases and considerations</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        )}

        {hasRefinement && !isRefining && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Refined Request</label>
              <div className="flex gap-2">
                {!isEditing && (
                  <>
                    <Button variant="outline" size="sm" onClick={handleEdit}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleRevert}>
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Revert
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleRefineStreaming}>
                      <Sparkles className="h-4 w-4 mr-1" />
                      Regenerate
                    </Button>
                  </>
                )}
                {isEditing && (
                  <>
                    <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                      <X className="h-4 w-4 mr-1" />
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleSaveEdit}>
                      <Save className="h-4 w-4 mr-1" />
                      Save
                    </Button>
                  </>
                )}
              </div>
            </div>

            {isEditing ? (
              <Textarea
                value={editedRequest}
                onChange={(e) => setEditedRequest(e.target.value)}
                className="min-h-[300px] font-mono text-sm"
              />
            ) : (
              <div className="p-4 bg-muted rounded-lg">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <pre className="whitespace-pre-wrap font-sans">
                    {refinementResult.refinedRequest}
                  </pre>
                </div>

                {refinementResult.clarifications && refinementResult.clarifications.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-semibold mb-2">Clarifications:</h4>
                    <ul className="space-y-1">
                      {refinementResult.clarifications.map((clarification, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          • {clarification}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {refinementResult.suggestedApproach && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-semibold mb-2">Suggested Approach:</h4>
                    <p className="text-sm text-muted-foreground">
                      {refinementResult.suggestedApproach}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={() => window.history.back()}>
            Cancel
          </Button>
          <Button onClick={onComplete} disabled={!hasRefinement}>
            Next: File Discovery
          </Button>
        </div>
      </div>
    </Card>
  )
}
