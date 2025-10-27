'use client'

import { cn } from '@/lib/utils'

interface StepIndicatorProps {
  currentStep: number
}

const steps = [
  { number: 1, label: 'Refinement' },
  { number: 2, label: 'Discovery' },
  { number: 3, label: 'Planning' },
]

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border -z-10">
          <div
            className="h-full bg-primary transition-all duration-500 ease-in-out"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* Steps */}
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number
          const isCurrent = currentStep === step.number
          const isUpcoming = currentStep < step.number

          return (
            <div key={step.number} className="flex flex-col items-center flex-1">
              {/* Step Circle */}
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300',
                  isCompleted &&
                    'bg-primary text-primary-foreground ring-4 ring-primary/20',
                  isCurrent &&
                    'bg-primary text-primary-foreground ring-4 ring-primary/20 scale-110',
                  isUpcoming && 'bg-muted text-muted-foreground'
                )}
              >
                {isCompleted ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  step.number
                )}
              </div>

              {/* Step Label */}
              <div className="mt-2 text-center">
                <p
                  className={cn(
                    'text-sm font-medium',
                    isCurrent && 'text-foreground font-semibold',
                    (isCompleted || isUpcoming) && 'text-muted-foreground'
                  )}
                >
                  Step {step.number}: {step.label}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
