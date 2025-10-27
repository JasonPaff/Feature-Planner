'use client'

import { useMemo } from 'react'
import { AlertCircle, ArrowRight, GitBranch } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  detectCircularDependencies,
  validateDependencies,
  getDependentSteps,
  StepNode,
} from '@/lib/utils/step-dependencies'

interface Step {
  id: string
  order: number
  title: string
  dependencies?: number[]
}

interface DependencyVisualizationProps {
  steps: Step[]
  highlightedStep?: number | null
  onStepClick?: (order: number) => void
}

export function DependencyVisualization({
  steps,
  highlightedStep,
  onStepClick,
}: DependencyVisualizationProps) {
  const analysisResult = useMemo(() => {
    const stepNodes: StepNode[] = steps.map(s => ({
      id: s.id,
      order: s.order,
      dependencies: s.dependencies || [],
    }))

    const circularDeps = detectCircularDependencies(stepNodes)
    const validation = validateDependencies(stepNodes)

    return {
      circularDeps,
      validation,
      stepNodes,
    }
  }, [steps])

  const getStepInfo = (order: number) => {
    const step = steps.find(s => s.order === order)
    if (!step) return null

    const directDeps = step.dependencies || []
    const dependents = getDependentSteps(order, analysisResult.stepNodes)
    const isCircular = analysisResult.circularDeps.includes(order)

    return {
      step,
      directDeps,
      dependents,
      isCircular,
    }
  }

  const hasIssues =
    analysisResult.circularDeps.length > 0 || !analysisResult.validation.isValid

  return (
    <div className="space-y-4">
      {/* Issues Alert */}
      {hasIssues && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Dependency Issues Detected</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside mt-2 space-y-1">
              {analysisResult.circularDeps.length > 0 && (
                <li>
                  Circular dependencies detected in steps:{' '}
                  {analysisResult.circularDeps.join(', ')}
                </li>
              )}
              {!analysisResult.validation.isValid &&
                analysisResult.validation.invalidDependencies.map((invalid, i) => (
                  <li key={i}>
                    Step {invalid.stepOrder} has invalid dependency: Step {invalid.invalidDep}
                  </li>
                ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Dependency Graph */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <GitBranch className="h-5 w-5" />
          <h3 className="font-semibold">Dependency Graph</h3>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {steps.map(step => {
              const info = getStepInfo(step.order)
              if (!info) return null

              const isHighlighted = highlightedStep === step.order
              const hasDependencies = info.directDeps.length > 0
              const hasDependents = info.dependents.length > 0

              return (
                <div
                  key={step.id}
                  className={`border rounded-lg p-3 transition-all ${
                    isHighlighted
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-border hover:border-primary/50'
                  } ${
                    info.isCircular ? 'border-destructive bg-destructive/5' : ''
                  } ${onStepClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onStepClick?.(step.order)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={info.isCircular ? 'destructive' : 'default'}>
                          Step {step.order}
                        </Badge>
                        <span className="font-medium text-sm">{step.title}</span>
                      </div>

                      {/* Dependencies */}
                      {hasDependencies && (
                        <div className="mt-2 flex items-start gap-2 text-sm">
                          <span className="text-muted-foreground">Depends on:</span>
                          <div className="flex flex-wrap gap-1">
                            {info.directDeps.map(dep => {
                              const depStep = steps.find(s => s.order === dep)
                              return (
                                <Badge key={dep} variant="outline" className="text-xs">
                                  {dep}
                                  {depStep && (
                                    <span className="ml-1 text-muted-foreground">
                                      - {depStep.title.substring(0, 20)}
                                      {depStep.title.length > 20 ? '...' : ''}
                                    </span>
                                  )}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Dependents */}
                      {hasDependents && (
                        <div className="mt-2 flex items-start gap-2 text-sm">
                          <span className="text-muted-foreground">Required by:</span>
                          <div className="flex flex-wrap gap-1">
                            {info.dependents.map(dep => {
                              const depStep = steps.find(s => s.order === dep)
                              return (
                                <Badge key={dep} variant="secondary" className="text-xs">
                                  {dep}
                                  {depStep && (
                                    <span className="ml-1 text-muted-foreground">
                                      - {depStep.title.substring(0, 20)}
                                      {depStep.title.length > 20 ? '...' : ''}
                                    </span>
                                  )}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* No dependencies indicator */}
                      {!hasDependencies && !hasDependents && (
                        <div className="mt-2 text-sm text-muted-foreground italic">
                          No dependencies
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </Card>

      {/* Dependency Summary */}
      <Card className="p-4">
        <h4 className="font-semibold mb-3">Dependency Summary</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Total Steps:</span>
            <span className="ml-2 font-medium">{steps.length}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Steps with Dependencies:</span>
            <span className="ml-2 font-medium">
              {steps.filter(s => (s.dependencies || []).length > 0).length}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Independent Steps:</span>
            <span className="ml-2 font-medium">
              {steps.filter(s => (s.dependencies || []).length === 0).length}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Circular Dependencies:</span>
            <span
              className={`ml-2 font-medium ${
                analysisResult.circularDeps.length > 0 ? 'text-destructive' : 'text-green-600'
              }`}
            >
              {analysisResult.circularDeps.length > 0
                ? `${analysisResult.circularDeps.length} detected`
                : 'None'}
            </span>
          </div>
        </div>
      </Card>

      {/* Legend */}
      <Card className="p-4">
        <h4 className="font-semibold mb-3">Legend</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Badge variant="default">Step X</Badge>
            <span className="text-muted-foreground">Step number</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">Depends on</Badge>
            <span className="text-muted-foreground">Steps that must be completed first</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Required by</Badge>
            <span className="text-muted-foreground">Steps that depend on this step</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="destructive">Circular</Badge>
            <span className="text-muted-foreground">
              Step involved in circular dependency (must be fixed)
            </span>
          </div>
        </div>
      </Card>
    </div>
  )
}
