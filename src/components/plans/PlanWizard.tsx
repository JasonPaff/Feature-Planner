'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { StepIndicator } from './StepIndicator'
import { StepOneRefinement } from './StepOneRefinement'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'

interface PlanWizardProps {
  plan: FeaturePlan
  onUpdate: (plan: FeaturePlan) => void
}

export function PlanWizard({ plan, onUpdate }: PlanWizardProps) {
  const [currentStep, setCurrentStep] = useState(plan.currentStep)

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
          <StepOneRefinement
            plan={plan}
            onComplete={() => handleStepComplete(1)}
            onUpdate={onUpdate}
          />
        )}

        {currentStep === 2 && (
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              Step 2: File Discovery - Coming Soon
            </div>
          </Card>
        )}

        {currentStep === 3 && (
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              Step 3: Implementation Planning - Coming Soon
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
