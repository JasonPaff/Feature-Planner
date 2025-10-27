'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { PlanWizard } from '@/components/plans/PlanWizard'
import { PlanTabs } from '@/components/plans/PlanTabs'
import { usePlanTabs } from '@/hooks/use-plan-tabs'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'

function WorkspaceContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const {
    tabs,
    activeTabId,
    activeTab,
    openTab,
    closeTab,
    setActiveTabId,
    setTabUnsavedChanges,
  } = usePlanTabs()

  const [plans, setPlans] = useState<Map<string, FeaturePlan>>(new Map())
  const [projectNames, setProjectNames] = useState<Map<string, string>>(new Map())
  const [loading, setLoading] = useState(false)

  // Open plan from URL parameter
  useEffect(() => {
    const planId = searchParams.get('planId')
    if (planId) {
      loadAndOpenPlan(planId)
    }
  }, [searchParams])

  const loadAndOpenPlan = async (planId: string) => {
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
        return
      }

      const typedPlan = planData as FeaturePlan

      // Load project name
      const project = await window.electron.project.get(typedPlan.projectId)
      if (project) {
        setProjectNames((prev) => new Map(prev).set(typedPlan.projectId, (project as any).name))
      }

      // Add to plans map
      setPlans((prev) => new Map(prev).set(planId, typedPlan))

      // Open tab
      openTab({
        planId: planId,
        planName: typedPlan.name,
        projectId: typedPlan.projectId,
      })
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

  const handleTabClick = (tabId: string) => {
    setActiveTabId(tabId)
  }

  const handleTabClose = (tabId: string) => {
    closeTab(tabId)

    // If no tabs left, go back to projects
    if (tabs.length === 1) {
      router.push('/projects')
    }
  }

  const handlePlanUpdate = (updatedPlan: FeaturePlan) => {
    setPlans((prev) => new Map(prev).set(updatedPlan.id, updatedPlan))
  }

  const activePlan = activeTab ? plans.get(activeTab.planId) : null
  const projectName = activePlan ? projectNames.get(activePlan.projectId) : ''

  if (loading && tabs.length === 0) {
    return (
      <div className="container mx-auto p-8">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-muted rounded mb-8" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    )
  }

  if (!activePlan) {
    return (
      <div className="container mx-auto p-8">
        <div className="text-center text-muted-foreground">
          <p>No plan selected</p>
          <Button onClick={() => router.push('/projects')} className="mt-4">
            Go to Projects
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="container mx-auto">
          <Button
            variant="ghost"
            onClick={() => router.push(`/projects/${activePlan.projectId}`)}
            size="sm"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {projectName || 'Project'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <PlanTabs
        tabs={tabs}
        activeTabId={activeTabId}
        onTabClick={handleTabClick}
        onTabClose={handleTabClose}
      />

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto p-8">
          <h1 className="text-3xl font-bold mb-6">{activePlan.name}</h1>
          <PlanWizard plan={activePlan} onUpdate={handlePlanUpdate} />
        </div>
      </div>
    </div>
  )
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto p-8">
          <div className="animate-pulse">
            <div className="h-8 w-48 bg-muted rounded mb-8" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  )
}
