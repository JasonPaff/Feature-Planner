'use client'

import { memo } from 'react'
import { FileText, Calendar, MoreVertical, Trash2, CheckCircle2, Circle } from 'lucide-react'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'

interface FeaturePlanCardProps {
  plan: FeaturePlan
  onClick?: () => void
  onDelete?: (id: string) => void
}

const STEP_LABELS = [
  'Feature Refinement',
  'File Discovery',
  'Implementation Planning',
]

function FeaturePlanCardComponent({ plan, onClick, onDelete }: FeaturePlanCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete?.(plan.id)
  }

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getStepLabel = (step: number) => {
    return STEP_LABELS[step - 1] || `Step ${step}`
  }

  return (
    <Card
      className="cursor-pointer transition-colors hover:bg-accent hover-lift animate-fade-in"
      onClick={onClick}
      role="article"
      aria-label={`Feature plan: ${plan.name}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{plan.name}</CardTitle>
            <CardDescription className="mt-1.5 line-clamp-2">
              {plan.originalRequest}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={handleMenuClick}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                aria-label={`Feature plan actions for ${plan.name}`}
              >
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          {plan.isCompleted ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-green-500" aria-hidden="true" />
              <Badge variant="default" className="bg-green-500">
                Completed
              </Badge>
            </>
          ) : (
            <>
              <Circle className="h-4 w-4 text-blue-500" aria-hidden="true" />
              <Badge variant="default" className="bg-blue-500">
                {getStepLabel(plan.currentStep)}
              </Badge>
            </>
          )}
        </div>

        <div className="flex items-center text-xs text-muted-foreground">
          <Calendar className="mr-1 h-3 w-3" aria-hidden="true" />
          <time dateTime={plan.createdAt.toISOString()}>
            Created {formatDate(plan.createdAt)}
          </time>
        </div>
      </CardContent>
    </Card>
  )
}

export const FeaturePlanCard = memo(FeaturePlanCardComponent)
