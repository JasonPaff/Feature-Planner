'use client'

import { useState, useEffect } from 'react'
import { Loader2, Sparkles, RefreshCw, ChevronDown, ChevronRight, Pencil, Trash2, History } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useToast } from '@/hooks/use-toast'
import { useAgentConfigs } from '@/hooks/use-agent-configs'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'
import { ExportPlanDialog } from './ExportPlanDialog'
import { VersionHistoryDialog } from './VersionHistoryDialog'
import { EditStepDialog } from './EditStepDialog'
import { DependencyVisualization } from './DependencyVisualization'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export interface ImplementationStep {
  id: string
  planId: string
  order: number
  title: string
  description: string
  detailedInstructions: string
  affectedFiles: Array<{ path: string; action: string; changes: string }>
  successCriteria: string[]
  qualityGates: string[]
  dependencies: number[]
  estimatedTime?: string
  complexity?: 'low' | 'medium' | 'high'
  confidence?: 'low' | 'medium' | 'high'
  considerations: string[]
  assumptions: string[]
  warnings: string[]
  createdAt: Date
  updatedAt: Date
}

interface StepThreeImplementationProps {
  plan: FeaturePlan
  projectPath: string
  onComplete: () => void
  onUpdate: (plan: FeaturePlan) => void
}

const complexityColors = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500',
}

const confidenceColors = {
  high: 'bg-green-500',
  medium: 'bg-yellow-500',
  low: 'bg-red-500',
}

export function StepThreeImplementation({
  plan,
  projectPath,
  onComplete,
  onUpdate,
}: StepThreeImplementationProps) {
  const { toast } = useToast()
  const { agents, defaultAgent, loading: agentsLoading } = useAgentConfigs('planning')

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(
    defaultAgent?.id || null
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [steps, setSteps] = useState<ImplementationStep[]>([])
  const [expandedSteps, setExpandedSteps] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [stepToDelete, setStepToDelete] = useState<ImplementationStep | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [stepToEdit, setStepToEdit] = useState<ImplementationStep | null>(null)
  const [highlightedStep, setHighlightedStep] = useState<number | null>(null)

  // Update selected agent when default agent loads
  useEffect(() => {
    if (defaultAgent && !selectedAgentId) {
      setSelectedAgentId(defaultAgent.id)
    }
  }, [defaultAgent, selectedAgentId])

  // Load existing implementation steps
  useEffect(() => {
    loadImplementationSteps()
  }, [plan.id])

  const loadImplementationSteps = async () => {
    try {
      setIsLoading(true)
      const loadedSteps = await window.electron.featurePlan.getImplementationSteps(plan.id)

      // Parse JSON fields
      const parsedSteps = loadedSteps.map((step: any) => ({
        ...step,
        affectedFiles: JSON.parse(step.affectedFiles || '[]'),
        successCriteria: JSON.parse(step.successCriteria || '[]'),
        qualityGates: JSON.parse(step.qualityGates || '[]'),
        dependencies: JSON.parse(step.dependencies || '[]'),
        considerations: step.considerations ? JSON.parse(step.considerations) : undefined,
        assumptions: step.assumptions ? JSON.parse(step.assumptions) : undefined,
        warnings: step.warnings ? JSON.parse(step.warnings) : undefined,
      }))

      setSteps(parsedSteps as ImplementationStep[])
    } catch (error) {
      console.error('Error loading implementation steps:', error)
      toast({
        title: 'Error',
        description: 'Failed to load implementation steps',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!selectedAgentId) {
      toast({
        title: 'Error',
        description: 'Please select an AI agent',
        variant: 'destructive',
      })
      return
    }

    if (!plan.refinedRequest) {
      toast({
        title: 'Error',
        description: 'Please complete Step 1 first',
        variant: 'destructive',
      })
      return
    }

    setIsGenerating(true)
    try {
      // Get discovered files
      const discoveredFiles = await window.electron.featurePlan.getDiscoveredFiles(plan.id)

      if (discoveredFiles.length === 0) {
        toast({
          title: 'Error',
          description: 'Please complete Step 2 first',
          variant: 'destructive',
        })
        return
      }

      // Call AI planning agent
      const result = await window.electron.ai.generateImplementationPlan(selectedAgentId, {
        refinedRequest: plan.refinedRequest,
        discoveredFiles: discoveredFiles.map((f: any) => ({
          filePath: f.filePath,
          priority: f.priority,
          role: f.role,
          relevanceDescription: f.relevance,
        })),
        projectContext: projectPath,
      })

      const planningOutput = result as any

      // Save current version before regenerating (if steps exist)
      if (steps.length > 0) {
        await window.electron.featurePlan.createVersion(plan.id, {
          stepCount: steps.length,
          regeneratedAt: new Date().toISOString(),
          steps: steps,
        })
      }

      // Clear existing steps
      await window.electron.featurePlan.clearImplementationSteps(plan.id)

      // Save implementation steps to database
      const savedSteps: ImplementationStep[] = []
      for (const step of planningOutput.steps) {
        const saved = await window.electron.featurePlan.addImplementationStep({
          planId: plan.id,
          order: step.order,
          title: step.title,
          description: step.description,
          detailedInstructions: step.description, // Use description as detailed instructions for now
          affectedFiles: step.affectedFiles.map((file: string) => ({
            path: file,
            action: 'modify',
            changes: 'To be determined',
          })),
          successCriteria: step.successCriteria || [],
          qualityGates: step.qualityGates || [],
          dependencies: step.dependencies || [],
          estimatedTime: undefined,
          complexity: step.estimatedComplexity,
          confidence: 'medium',
          considerations: [],
          assumptions: [],
          warnings: [],
        })
        savedSteps.push(saved as ImplementationStep)
      }

      setSteps(savedSteps)

      toast({
        title: 'Success',
        description: `Generated ${savedSteps.length} implementation steps`,
      })
    } catch (error) {
      console.error('Error generating plan:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate plan',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }


  const handleEditStep = (step: ImplementationStep) => {
    setStepToEdit(step)
    setEditDialogOpen(true)
  }

  const handleSaveStep = async (updatedStep: ImplementationStep) => {
    try {
      // Update step in database
      await window.electron.featurePlan.updateImplementationStep(updatedStep.id, {
        order: updatedStep.order,
        title: updatedStep.title,
        description: updatedStep.description,
        detailedInstructions: updatedStep.detailedInstructions,
        affectedFiles: updatedStep.affectedFiles,
        successCriteria: updatedStep.successCriteria,
        qualityGates: updatedStep.qualityGates,
        dependencies: updatedStep.dependencies,
        estimatedTime: updatedStep.estimatedTime,
        complexity: updatedStep.complexity,
        confidence: updatedStep.confidence,
        considerations: updatedStep.considerations,
        assumptions: updatedStep.assumptions,
        warnings: updatedStep.warnings,
      })

      // Update local state
      setSteps(prev =>
        prev.map(s => (s.id === updatedStep.id ? updatedStep : s))
      )

      toast({
        title: 'Success',
        description: 'Step updated successfully',
      })
    } catch (error) {
      console.error('Error updating step:', error)
      toast({
        title: 'Error',
        description: 'Failed to update step',
        variant: 'destructive',
      })
      throw error
    }
  }

  const handleDeleteStep = (step: ImplementationStep) => {
    setStepToDelete(step)
    setDeleteDialogOpen(true)
  }

  const confirmDeleteStep = async () => {
    if (!stepToDelete) return

    try {
      await window.electron.featurePlan.deleteImplementationStep(stepToDelete.id)
      setSteps((prev) => prev.filter((s) => s.id !== stepToDelete.id))
      toast({
        title: 'Success',
        description: 'Step deleted successfully',
      })
      setDeleteDialogOpen(false)
      setStepToDelete(null)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete step',
        variant: 'destructive',
      })
    }
  }

  const toggleStepExpanded = (stepId: string) => {
    setExpandedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    )
  }

  const hasSteps = steps.length > 0

  if (isLoading) {
    return (
      <Card className="p-8">
        <div className="flex items-center justify-center h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Step 3: Implementation Planning</h2>
            <p className="text-muted-foreground mt-1">
              Generate a detailed step-by-step implementation plan
            </p>
          </div>

          {/* Agent Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Agent:</span>
            <Select
              value={selectedAgentId || undefined}
              onValueChange={setSelectedAgentId}
              disabled={isGenerating || agentsLoading}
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

        {/* Generate Button or Plan View */}
        {!hasSteps ? (
          <div className="space-y-4">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedAgentId}
              size="lg"
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating plan...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Implementation Plan
                </>
              )}
            </Button>

            {/* Tip Card */}
            <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
              <div className="flex gap-2">
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                    AI will create:
                  </p>
                  <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Sequential implementation steps</li>
                    <li>• Dependencies between steps</li>
                    <li>• Success criteria and quality gates</li>
                    <li>• Complexity estimates for each step</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Actions Bar */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {steps.length} {steps.length === 1 ? 'step' : 'steps'}
              </div>
              <div className="flex gap-2">
                <VersionHistoryDialog
                  planId={plan.id}
                  onRestore={loadImplementationSteps}
                />
                <ExportPlanDialog planId={plan.id} planName={plan.name} />
                <Button variant="outline" size="sm" onClick={handleGenerate}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Regenerate
                </Button>
              </div>
            </div>

            {/* Tabs for Steps and Dependencies */}
            <Tabs defaultValue="steps" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="steps">Implementation Steps</TabsTrigger>
                <TabsTrigger value="dependencies">Dependency Graph</TabsTrigger>
              </TabsList>

              <TabsContent value="steps" className="mt-4">

            {/* Steps List */}
            <ScrollArea className="h-[600px] rounded-md border">
              <div className="p-4 space-y-3">
                {steps.map((step) => {
                  const isExpanded = expandedSteps.includes(step.id)
                  return (
                    <Card key={step.id} className="p-4">
                      <div className="space-y-3">
                        {/* Header */}
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <h3 className="font-semibold text-lg">
                                Step {step.order}: {step.title}
                              </h3>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    •••
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleEditStep(step)}>
                                    <Pencil className="h-4 w-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteStep(step)}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              {step.complexity && (
                                <Badge className={`${complexityColors[step.complexity]} text-white`}>
                                  {step.complexity} complexity
                                </Badge>
                              )}
                              {step.confidence && (
                                <Badge className={`${confidenceColors[step.confidence]} text-white`}>
                                  {step.confidence} confidence
                                </Badge>
                              )}
                              {step.estimatedTime && (
                                <Badge variant="outline">{step.estimatedTime}</Badge>
                              )}
                              {step.affectedFiles.length > 0 && (
                                <Badge variant="secondary">
                                  {step.affectedFiles.length} {step.affectedFiles.length === 1 ? 'file' : 'files'}
                                </Badge>
                              )}
                            </div>

                            <p className="text-sm text-muted-foreground">{step.description}</p>

                            {/* Expand/Collapse Button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleStepExpanded(step.id)}
                              className="mt-2"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronDown className="h-4 w-4 mr-1" />
                                  Hide Details
                                </>
                              ) : (
                                <>
                                  <ChevronRight className="h-4 w-4 mr-1" />
                                  View Details
                                </>
                              )}
                            </Button>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="pl-8 space-y-4 pt-4 border-t">
                            {/* Affected Files */}
                            {step.affectedFiles.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Affected Files</h4>
                                <div className="space-y-1">
                                  {step.affectedFiles.map((file, index) => (
                                    <div key={index} className="text-sm">
                                      <code className="bg-muted px-2 py-1 rounded">
                                        {file.path}
                                      </code>
                                      <span className="text-muted-foreground ml-2">
                                        ({file.action})
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Success Criteria */}
                            {step.successCriteria.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Success Criteria</h4>
                                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                  {step.successCriteria.map((criterion, index) => (
                                    <li key={index}>{criterion}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Quality Gates */}
                            {step.qualityGates.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Quality Gates</h4>
                                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                  {step.qualityGates.map((gate, index) => (
                                    <li key={index}>{gate}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Dependencies */}
                            {step.dependencies && step.dependencies.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Dependencies</h4>
                                <div className="text-sm text-muted-foreground">
                                  Depends on step(s): {step.dependencies.join(', ')}
                                </div>
                              </div>
                            )}

                            {/* Considerations */}
                            {step.considerations && step.considerations.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Considerations</h4>
                                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                  {step.considerations.map((consideration, index) => (
                                    <li key={index}>{consideration}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Warnings */}
                            {step.warnings && step.warnings.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2 text-orange-600 dark:text-orange-400">
                                  Warnings
                                </h4>
                                <ul className="list-disc list-inside space-y-1 text-sm text-orange-600 dark:text-orange-400">
                                  {step.warnings.map((warning, index) => (
                                    <li key={index}>{warning}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  )
                })}
              </div>
            </ScrollArea>
              </TabsContent>

              <TabsContent value="dependencies" className="mt-4">
                <DependencyVisualization
                  steps={steps}
                  highlightedStep={highlightedStep}
                  onStepClick={setHighlightedStep}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={() => window.history.back()}>
            Back
          </Button>
          <Button onClick={onComplete} disabled={!hasSteps}>
            Complete Planning
          </Button>
        </div>
      </div>

      {/* Edit Step Dialog */}
      <EditStepDialog
        step={stepToEdit}
        allSteps={steps}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSave={handleSaveStep}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Implementation Step</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold">
                {stepToDelete?.title}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDeleteStep}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
