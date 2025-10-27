'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Sparkles } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import type { CreateFeaturePlanInput } from '@/lib/repositories/feature-plan.repository'

interface CreateFeaturePlanDialogProps {
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateFeaturePlanDialog({
  projectId,
  open,
  onOpenChange,
}: CreateFeaturePlanDialogProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [originalRequest, setOriginalRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{
    name?: string
    originalRequest?: string
  }>({})

  const validate = () => {
    const newErrors: { name?: string; originalRequest?: string } = {}

    if (!name.trim()) {
      newErrors.name = 'Plan name is required'
    }

    if (!originalRequest.trim()) {
      newErrors.originalRequest = 'Feature description is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) {
      return
    }

    setLoading(true)
    try {
      const input: CreateFeaturePlanInput = {
        projectId,
        name: name.trim(),
        originalRequest: originalRequest.trim(),
      }

      const plan = await window.electron.featurePlan.create(input)

      toast({
        title: 'Success',
        description: `Feature plan "${name}" created successfully`,
      })

      // Reset form
      setName('')
      setOriginalRequest('')
      setErrors({})

      // Close dialog and navigate to the plan
      onOpenChange(false)
      router.push(`/plans/${(plan as any).id}`)
    } catch (error) {
      console.error('Error creating feature plan:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create feature plan',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (!loading) {
      setName('')
      setOriginalRequest('')
      setErrors({})
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Feature Plan</DialogTitle>
          <DialogDescription>
            Start planning a new feature by describing what you want to build.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {/* Plan Name */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Plan Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }))
                  }
                }}
                placeholder="Add User Authentication"
                disabled={loading}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Feature Description */}
            <div className="space-y-2">
              <Label htmlFor="originalRequest">
                Feature Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="originalRequest"
                value={originalRequest}
                onChange={(e) => {
                  setOriginalRequest(e.target.value)
                  if (errors.originalRequest) {
                    setErrors((prev) => ({ ...prev, originalRequest: undefined }))
                  }
                }}
                placeholder="Describe the feature you want to implement..."
                rows={4}
                disabled={loading}
              />
              {errors.originalRequest && (
                <p className="text-sm text-destructive">{errors.originalRequest}</p>
              )}
              <p className="text-xs text-muted-foreground">
                The AI will help refine and enhance your description in the next step
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
