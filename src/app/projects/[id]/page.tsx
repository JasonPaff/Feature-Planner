'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Plus, Folder, Calendar, FileText, Loader2, Settings } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'
import { useFeaturePlans } from '@/hooks/use-feature-plans'
import { useToast } from '@/hooks/use-toast'
import type { Project } from '@/lib/repositories/project.repository'
import { FeaturePlanCard } from '@/components/projects/FeaturePlanCard'
import { CreateFeaturePlanDialog } from '@/components/projects/CreateFeaturePlanDialog'
import { ProjectContextManager } from '@/components/projects/ProjectContextManager'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [planToDelete, setPlanToDelete] = useState<string | null>(null)
  const [createPlanDialogOpen, setCreatePlanDialogOpen] = useState(false)
  const [contextManagerOpen, setContextManagerOpen] = useState(false)

  const getProject = useProjectStore((state) => state.getProject)
  const { plans, fetchPlans, deletePlan } = useFeaturePlans(projectId)
  const { toast } = useToast()

  useEffect(() => {
    async function loadProject() {
      setLoading(true)
      try {
        const proj = await getProject(projectId)
        if (!proj) {
          toast({
            title: 'Error',
            description: 'Project not found',
            variant: 'destructive',
          })
          router.push('/projects')
          return
        }
        setProject(proj)
        await fetchPlans(projectId)
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load project',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }

    loadProject()
  }, [projectId, getProject, fetchPlans, router, toast])

  const handleDeletePlan = (id: string) => {
    setPlanToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDeletePlan = async () => {
    if (!planToDelete) return

    try {
      await deletePlan(planToDelete)
      toast({
        title: 'Success',
        description: 'Feature plan deleted successfully',
      })
      setDeleteDialogOpen(false)
      setPlanToDelete(null)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete plan',
        variant: 'destructive',
      })
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const planToDeleteData = plans.find((p) => p.id === planToDelete)

  if (loading) {
    return (
      <div className="container mx-auto p-8 flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!project) {
    return null
  }

  return (
    <div className="container mx-auto p-8">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <p className="text-muted-foreground mt-2">
              {project.description || 'No description'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setContextManagerOpen(true)}
            >
              <Settings className="mr-2 h-4 w-4" />
              Context Files
            </Button>
          </div>
        </div>
      </div>

      {/* Project Info Card */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-2">
            <Folder className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium">Root Directory</p>
              <p className="text-sm text-muted-foreground font-mono">
                {project.rootPath}
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm">{formatDate(project.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="text-sm">{formatDate(project.updatedAt)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Plans Section */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Feature Plans
            <Badge variant="secondary">{plans.length}</Badge>
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage and create feature implementation plans
          </p>
        </div>
        <Button onClick={() => setCreatePlanDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Feature Plan
        </Button>
      </div>

      {/* Feature Plans Grid */}
      {plans.length === 0 ? (
        <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
          <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">No feature plans yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first feature plan to start planning your implementation
            </p>
            <Button onClick={() => setCreatePlanDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Feature Plan
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <FeaturePlanCard
              key={plan.id}
              plan={plan}
              onClick={() => router.push(`/workspace?planId=${plan.id}`)}
              onDelete={handleDeletePlan}
            />
          ))}
        </div>
      )}

      {/* Create Feature Plan Dialog */}
      <CreateFeaturePlanDialog
        projectId={projectId}
        open={createPlanDialogOpen}
        onOpenChange={setCreatePlanDialogOpen}
      />

      {/* Project Context Manager */}
      <ProjectContextManager
        projectId={projectId}
        rootPath={project.rootPath}
        open={contextManagerOpen}
        onOpenChange={setContextManagerOpen}
      />

      {/* Delete Plan Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Feature Plan</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold">{planToDeleteData?.name}</span>?
              This action cannot be undone and will delete all associated data
              including discovered files and implementation steps.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDeletePlan}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
