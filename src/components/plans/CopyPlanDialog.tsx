'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { useProjectStore } from '@/stores/project-store'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2, Copy } from 'lucide-react'

interface CopyPlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  planId: string
  planTitle: string
  currentProjectId: string
  onSuccess?: () => void
}

export function CopyPlanDialog({
  open,
  onOpenChange,
  planId,
  planTitle,
  currentProjectId,
  onSuccess,
}: CopyPlanDialogProps) {
  const { toast } = useToast()
  const { projects, fetchProjects } = useProjectStore()
  const [targetProjectId, setTargetProjectId] = useState<string>('')
  const [loading, setLoading] = useState(false)

  // Load projects when dialog opens
  useEffect(() => {
    if (open && projects.length === 0) {
      fetchProjects()
    }
  }, [open, projects.length, fetchProjects])

  // Filter out current project
  const availableProjects = projects.filter((p) => p.id !== currentProjectId)

  const handleCopy = async () => {
    if (!targetProjectId) {
      toast({
        title: 'Error',
        description: 'Please select a target project',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      // Get the source plan data
      const sourcePlan = await window.electron.featurePlan.get(planId) as any
      if (!sourcePlan) {
        throw new Error('Source plan not found')
      }

      // Get discovered files
      const discoveredFiles = (await window.electron.featurePlan.getDiscoveredFiles(planId)) as any[]

      // Get implementation steps
      const implementationSteps = (await window.electron.featurePlan.getImplementationSteps(planId)) as any[]

      // Create new plan in target project
      const newPlan = (await window.electron.featurePlan.create({
        projectId: targetProjectId,
        title: `${sourcePlan.title} (Copy)`,
        originalRequest: sourcePlan.originalRequest,
        refinedRequest: sourcePlan.refinedRequest,
        currentStep: sourcePlan.currentStep,
        status: 'draft', // Reset to draft
      })) as any

      // Copy discovered files
      for (const file of discoveredFiles) {
        await window.electron.featurePlan.addDiscoveredFile({
          featurePlanId: newPlan.id,
          filePath: file.filePath,
          role: file.role,
          priority: file.priority,
          relevance: file.relevance,
          currentFunctionality: file.currentFunctionality,
          keyExports: file.keyExports,
          integrationPoints: file.integrationPoints,
          relationshipToFeature: file.relationshipToFeature,
        })
      }

      // Copy implementation steps
      for (const step of implementationSteps) {
        await window.electron.featurePlan.addImplementationStep({
          featurePlanId: newPlan.id,
          stepNumber: step.stepNumber,
          title: step.title,
          description: step.description,
          instructions: step.instructions,
          estimatedTimeMinutes: step.estimatedTimeMinutes,
          complexity: step.complexity,
          confidence: step.confidence,
          filesToModify: step.filesToModify,
          filesToCreate: step.filesToCreate,
          successCriteria: step.successCriteria,
          qualityGates: step.qualityGates,
          considerations: step.considerations,
          assumptions: step.assumptions,
          warnings: step.warnings,
          dependencies: step.dependencies,
        })
      }

      toast({
        title: 'Success',
        description: `Plan copied to ${availableProjects.find((p) => p.id === targetProjectId)?.name}`,
      })

      onOpenChange(false)
      setTargetProjectId('')
      onSuccess?.()
    } catch (error) {
      console.error('Failed to copy plan:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to copy plan',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Copy Feature Plan</DialogTitle>
          <DialogDescription>
            Copy "{planTitle}" to another project
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {availableProjects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                No other projects available. Create another project first.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="target-project">
                  Target Project <span className="text-destructive">*</span>
                </Label>
                <Select value={targetProjectId} onValueChange={setTargetProjectId}>
                  <SelectTrigger id="target-project">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableProjects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  The plan will be copied with all discovered files and implementation steps
                </p>
              </div>

              <div className="rounded-lg border p-4 space-y-2">
                <h4 className="text-sm font-semibold">What will be copied:</h4>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Feature request (original and refined)</li>
                  <li>Discovered files and their metadata</li>
                  <li>Implementation steps and dependencies</li>
                  <li>Success criteria and quality gates</li>
                </ul>
              </div>

              <div className="rounded-lg border border-yellow-500/50 bg-yellow-500/5 p-4">
                <p className="text-sm text-yellow-600 dark:text-yellow-500">
                  <strong>Note:</strong> The plan status will be reset to "Draft" in the
                  target project.
                </p>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleCopy}
            disabled={!targetProjectId || loading || availableProjects.length === 0}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {!loading && <Copy className="mr-2 h-4 w-4" />}
            Copy Plan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
