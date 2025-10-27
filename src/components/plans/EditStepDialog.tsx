'use client'

import { useState, useEffect } from 'react'
import { X, Plus, Trash2, AlertCircle } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { wouldCreateCycle, validateDependencies, StepNode } from '@/lib/utils/step-dependencies'
import type { ImplementationStep } from './StepThreeImplementation'

interface EditStepDialogProps {
  step: ImplementationStep | null
  allSteps: ImplementationStep[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (step: ImplementationStep) => Promise<void>
}

export function EditStepDialog({
  step,
  allSteps,
  open,
  onOpenChange,
  onSave,
}: EditStepDialogProps) {
  const [formData, setFormData] = useState<ImplementationStep | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  // Initialize form data when step changes
  useEffect(() => {
    if (step) {
      setFormData({
        ...step,
        successCriteria: step.successCriteria || [],
        qualityGates: step.qualityGates || [],
        dependencies: step.dependencies || [],
        considerations: step.considerations || [],
        assumptions: step.assumptions || [],
        warnings: step.warnings || [],
      })
    }
  }, [step])

  const validateForm = (): boolean => {
    const errors: string[] = []

    if (!formData) return false

    if (!formData.title.trim()) {
      errors.push('Title is required')
    }

    if (!formData.description.trim()) {
      errors.push('Description is required')
    }

    if (!formData.detailedInstructions.trim()) {
      errors.push('Detailed instructions are required')
    }

    // Validate dependencies
    if (formData.dependencies && formData.dependencies.length > 0) {
      // Check for circular dependencies
      const tempSteps: StepNode[] = allSteps.map(s => ({
        id: s.id,
        order: s.order,
        dependencies: s.order === formData.order ? formData.dependencies : (s.dependencies || []),
      }))

      const validation = validateDependencies(tempSteps)
      if (!validation.isValid) {
        errors.push('Some dependencies reference non-existent steps')
      }
    }

    setValidationErrors(errors)
    return errors.length === 0
  }

  const handleSave = async () => {
    if (!formData || !validateForm()) return

    setIsSaving(true)
    try {
      await onSave(formData)
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to save step:', error)
      setValidationErrors(['Failed to save step. Please try again.'])
    } finally {
      setIsSaving(false)
    }
  }

  const handleDependencyToggle = (depOrder: number) => {
    if (!formData) return

    const currentDeps = formData.dependencies || []
    const isSelected = currentDeps.includes(depOrder)

    let newDeps: number[]
    if (isSelected) {
      newDeps = currentDeps.filter(d => d !== depOrder)
    } else {
      // Check if adding this dependency would create a cycle
      const tempSteps: StepNode[] = allSteps.map(s => ({
        id: s.id,
        order: s.order,
        dependencies: s.order === formData.order ? [...currentDeps, depOrder] : (s.dependencies || []),
      }))

      if (wouldCreateCycle(formData.order, depOrder, tempSteps)) {
        setValidationErrors(['Adding this dependency would create a circular dependency'])
        return
      }

      newDeps = [...currentDeps, depOrder]
    }

    setFormData({ ...formData, dependencies: newDeps })
  }

  const handleArrayFieldChange = (
    field: 'successCriteria' | 'qualityGates' | 'considerations' | 'assumptions' | 'warnings',
    value: string
  ) => {
    if (!formData) return
    // Split by newlines and filter empty lines
    const items = value.split('\n').filter(line => line.trim())
    setFormData({ ...formData, [field]: items })
  }

  const handleFileAction = (index: number, field: 'path' | 'action' | 'changes', value: string) => {
    if (!formData) return
    const newFiles = [...formData.affectedFiles]
    const currentFile = newFiles[index]
    if (!currentFile) return

    newFiles[index] = {
      path: field === 'path' ? value : currentFile.path,
      action: field === 'action' ? value : currentFile.action,
      changes: field === 'changes' ? value : currentFile.changes,
    }
    setFormData({ ...formData, affectedFiles: newFiles })
  }

  const handleAddFile = () => {
    if (!formData) return
    const newFile: { path: string; action: string; changes: string } = {
      path: '',
      action: 'modify',
      changes: ''
    }
    setFormData({
      ...formData,
      affectedFiles: [...formData.affectedFiles, newFile],
    })
  }

  const handleRemoveFile = (index: number) => {
    if (!formData) return
    setFormData({
      ...formData,
      affectedFiles: formData.affectedFiles.filter((_, i) => i !== index),
    })
  }

  if (!formData) return null

  const availableDependencies = allSteps.filter(s => s.order !== formData.order && s.order < formData.order)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Edit Step {formData.order}</DialogTitle>
          <DialogDescription>
            Modify the implementation step details, dependencies, and affected files.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Validation Errors */}
            {validationErrors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <ul className="list-disc list-inside">
                    {validationErrors.map((error, i) => (
                      <li key={i}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Step title"
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of this step"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="instructions">Detailed Instructions *</Label>
                <Textarea
                  id="instructions"
                  value={formData.detailedInstructions}
                  onChange={e => setFormData({ ...formData, detailedInstructions: e.target.value })}
                  placeholder="Step-by-step implementation instructions"
                  rows={6}
                  className="font-mono text-sm"
                />
              </div>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="complexity">Complexity</Label>
                <Select
                  value={formData.complexity || 'medium'}
                  onValueChange={(value: 'low' | 'medium' | 'high') =>
                    setFormData({ ...formData, complexity: value })
                  }
                >
                  <SelectTrigger id="complexity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="confidence">Confidence</Label>
                <Select
                  value={formData.confidence || 'medium'}
                  onValueChange={(value: 'low' | 'medium' | 'high') =>
                    setFormData({ ...formData, confidence: value })
                  }
                >
                  <SelectTrigger id="confidence">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="estimatedTime">Estimated Time</Label>
                <Input
                  id="estimatedTime"
                  value={formData.estimatedTime || ''}
                  onChange={e => setFormData({ ...formData, estimatedTime: e.target.value })}
                  placeholder="e.g., 2 hours"
                />
              </div>
            </div>

            {/* Dependencies */}
            <div>
              <Label>Dependencies</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Select steps that must be completed before this step
              </p>
              {availableDependencies.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  No available dependencies (this is the first step or only later steps exist)
                </p>
              ) : (
                <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto">
                  {availableDependencies.map(dep => {
                    const isSelected = (formData.dependencies || []).includes(dep.order)
                    return (
                      <div key={dep.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`dep-${dep.order}`}
                          checked={isSelected}
                          onCheckedChange={() => handleDependencyToggle(dep.order)}
                        />
                        <Label
                          htmlFor={`dep-${dep.order}`}
                          className="text-sm font-normal cursor-pointer flex-1"
                        >
                          Step {dep.order}: {dep.title}
                        </Label>
                      </div>
                    )
                  })}
                </div>
              )}
              {formData.dependencies && formData.dependencies.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {formData.dependencies.map(dep => (
                    <Badge key={dep} variant="secondary">
                      Step {dep}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Affected Files */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Affected Files</Label>
                <Button type="button" variant="outline" size="sm" onClick={handleAddFile}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add File
                </Button>
              </div>
              <div className="space-y-3 border rounded-md p-3">
                {formData.affectedFiles.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No files added yet</p>
                ) : (
                  formData.affectedFiles.map((file, index) => (
                    <div key={index} className="border rounded-md p-3 space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 space-y-2">
                          <Input
                            value={file.path}
                            onChange={e => handleFileAction(index, 'path', e.target.value)}
                            placeholder="File path (relative to project root)"
                            className="font-mono text-sm"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <Select
                              value={file.action}
                              onValueChange={value => handleFileAction(index, 'action', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="create">Create</SelectItem>
                                <SelectItem value="modify">Modify</SelectItem>
                                <SelectItem value="delete">Delete</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => handleRemoveFile(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <Textarea
                            value={file.changes}
                            onChange={e => handleFileAction(index, 'changes', e.target.value)}
                            placeholder="Describe the changes to this file"
                            rows={2}
                            className="text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Advanced Options */}
            <Accordion type="single" collapsible>
              <AccordionItem value="advanced">
                <AccordionTrigger>Advanced Options</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="successCriteria">Success Criteria (one per line)</Label>
                    <Textarea
                      id="successCriteria"
                      value={(formData.successCriteria || []).join('\n')}
                      onChange={e => handleArrayFieldChange('successCriteria', e.target.value)}
                      placeholder="Enter success criteria, one per line"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="qualityGates">Quality Gates (one per line)</Label>
                    <Textarea
                      id="qualityGates"
                      value={(formData.qualityGates || []).join('\n')}
                      onChange={e => handleArrayFieldChange('qualityGates', e.target.value)}
                      placeholder="Enter quality gates, one per line"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="considerations">Considerations (one per line)</Label>
                    <Textarea
                      id="considerations"
                      value={(formData.considerations || []).join('\n')}
                      onChange={e => handleArrayFieldChange('considerations', e.target.value)}
                      placeholder="Enter considerations, one per line"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="assumptions">Assumptions (one per line)</Label>
                    <Textarea
                      id="assumptions"
                      value={(formData.assumptions || []).join('\n')}
                      onChange={e => handleArrayFieldChange('assumptions', e.target.value)}
                      placeholder="Enter assumptions, one per line"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="warnings">Warnings (one per line)</Label>
                    <Textarea
                      id="warnings"
                      value={(formData.warnings || []).join('\n')}
                      onChange={e => handleArrayFieldChange('warnings', e.target.value)}
                      placeholder="Enter warnings, one per line"
                      rows={3}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
