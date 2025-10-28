'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, ExternalLink, CheckCircle2 } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/utils/date'
import { EmptyState } from '@/components/ui/empty-state'

interface RecentPlan {
  id: string
  name: string
  projectId: string
  projectName: string
  currentStep: number
  isCompleted: boolean
  updatedAt: Date
}

interface RecentPlansWidgetProps {
  plans: RecentPlan[]
}

function getStepBadgeVariant(step: number, isCompleted: boolean) {
  if (isCompleted) return 'default'
  switch (step) {
    case 1:
      return 'secondary'
    case 2:
      return 'secondary'
    case 3:
      return 'secondary'
    default:
      return 'outline'
  }
}

function getStepLabel(step: number, isCompleted: boolean) {
  if (isCompleted) return 'Completed'
  return `Step ${step}`
}

export function RecentPlansWidget({ plans }: RecentPlansWidgetProps) {
  const router = useRouter()

  const handleOpenPlan = (projectId: string, planId: string) => {
    router.push(`/projects/${projectId}/plans/${planId}`)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          <CardTitle>Recent Plans</CardTitle>
        </div>
        <CardDescription>Continue working on your recent feature plans</CardDescription>
      </CardHeader>
      <CardContent>
        {plans.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No recent plans"
            description="Create a feature plan to get started"
          />
        ) : (
          <div className="space-y-2">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => handleOpenPlan(plan.projectId, plan.id)}
                className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {plan.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{plan.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{plan.projectName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={getStepBadgeVariant(plan.currentStep, plan.isCompleted)}>
                    {getStepLabel(plan.currentStep, plan.isCompleted)}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {formatDistanceToNow(plan.updatedAt, { addSuffix: true })}
                  </Badge>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
