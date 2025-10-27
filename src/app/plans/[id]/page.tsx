'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { PlanWizard } from '@/components/plans/PlanWizard'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'

export default function PlanDetailPage() {
  const params = useParams()
  const router = useRouter()
  const planId = params.id as string
  const { toast } = useToast()

  const [plan, setPlan] = useState<FeaturePlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [projectName, setProjectName] = useState<string>('')

  useEffect(() => {
    async function loadPlan() {
      setLoading(true)
      try {
        // Load plan data
        const planData = await window.electron.featurePlan.get(planId)
        if (!planData) {
          toast({
            title: 'Error',
            description: 'Feature plan not found',
            variant: 'destructive',
          })
          router.push('/projects')
          return
        }
        const typedPlan = planData as FeaturePlan
        setPlan(typedPlan)

        // Load project name
        const project = await window.electron.project.get(typedPlan.projectId)
        if (project) {
          setProjectName((project as any).name)
        }
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load feature plan',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }

    loadPlan()
  }, [planId, router, toast])

  if (loading || !plan) {
    return (
      <div className="container mx-auto p-8">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-muted rounded mb-8" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.push(`/projects/${plan.projectId}`)}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to {projectName || 'Project'}
        </Button>

        <h1 className="text-3xl font-bold">{plan.name}</h1>
      </div>

      <PlanWizard plan={plan} onUpdate={setPlan} />
    </div>
  )
}
