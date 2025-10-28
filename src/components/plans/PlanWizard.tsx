'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { StepIndicator } from './StepIndicator'
import { StepOneRefinementStreaming } from './StepOneRefinementStreaming'
import { StepTwoDiscovery } from './StepTwoDiscovery'
import { StepThreeImplementation } from './StepThreeImplementation'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'

interface PlanWizardProps {
  plan: FeaturePlan
  onUpdate: (plan: FeaturePlan) => void
}

export function PlanWizard({ plan, onUpdate }: PlanWizardProps) {
  const [currentStep, setCurrentStep] = useState(plan.currentStep)
  const [projectRootPath, setProjectRootPath] = useState<string>('')

  // Load project information
  useEffect(() => {
    async function loadProject() {
      try {
        const project = await window.electron.project.get(plan.projectId)
        if (project) {
          setProjectRootPath((project as any).rootPath)
        }
      } catch (error) {
        console.error('Error loading project:', error)
      }
    }
    loadProject()
  }, [plan.projectId])

  const handleStepComplete = async (stepNumber: number) => {
    // Update the plan's current step
    const updatedPlan = await window.electron.featurePlan.update(plan.id, {
      currentStep: stepNumber + 1,
    })

    if (updatedPlan) {
      onUpdate(updatedPlan as any)
      setCurrentStep(stepNumber + 1)
    }
  }

  const handleGoBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <Card className="p-6">
        <StepIndicator currentStep={currentStep} />
      </Card>

      {/* Step Content */}
      <div className="min-h-[600px]">
        {currentStep === 1 && (
          <StepOneRefinementStreaming
            plan={plan}
            onComplete={() => handleStepComplete(1)}
            onUpdate={onUpdate}
          />
        )}

        {currentStep === 2 && (
          <StepTwoDiscovery
            plan={plan}
            projectPath={projectRootPath}
            onComplete={() => handleStepComplete(2)}
            onUpdate={onUpdate}
          />
        )}

        {currentStep === 3 && (
          <StepThreeImplementation
            plan={plan}
            projectPath={projectRootPath}
            onComplete={() => handleStepComplete(3)}
            onUpdate={onUpdate}
          />
        )}
      </div>
    </div>
  )
}
