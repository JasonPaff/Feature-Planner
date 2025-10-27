'use client'

import { useState } from 'react'
import { FolderOpen, Loader2 } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'
import { useToast } from '@/hooks/use-toast'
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

interface CreateProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function CreateProjectDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateProjectDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [rootPath, setRootPath] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{
    name?: string
    rootPath?: string
  }>({})

  const createProject = useProjectStore((state) => state.createProject)
  const { toast } = useToast()

  const handleSelectDirectory = async () => {
    try {
      const selectedPath = await window.electron.dialog.selectDirectory()
      if (selectedPath) {
        setRootPath(selectedPath)
        setErrors((prev) => ({ ...prev, rootPath: undefined }))
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to select directory',
        variant: 'destructive',
      })
    }
  }

  const validate = () => {
    const newErrors: { name?: string; rootPath?: string } = {}

    if (!name.trim()) {
      newErrors.name = 'Project name is required'
    }

    if (!rootPath.trim()) {
      newErrors.rootPath = 'Root path is required'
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
      await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        rootPath: rootPath.trim(),
      })

      toast({
        title: 'Success',
        description: `Project "${name}" created successfully`,
      })

      // Reset form
      setName('')
      setDescription('')
      setRootPath('')
      setErrors({})

      onOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create project',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (!loading) {
      setName('')
      setDescription('')
      setRootPath('')
      setErrors({})
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Create a new project to organize your feature plans and development workflow.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {/* Project Name */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Project Name <span className="text-destructive">*</span>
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
                placeholder="My Awesome Project"
                disabled={loading}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A brief description of your project..."
                rows={3}
                disabled={loading}
              />
            </div>

            {/* Root Path */}
            <div className="space-y-2">
              <Label htmlFor="rootPath">
                Project Root Directory <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="rootPath"
                  value={rootPath}
                  onChange={(e) => {
                    setRootPath(e.target.value)
                    if (errors.rootPath) {
                      setErrors((prev) => ({ ...prev, rootPath: undefined }))
                    }
                  }}
                  placeholder="/path/to/project"
                  disabled={loading}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSelectDirectory}
                  disabled={loading}
                >
                  <FolderOpen className="h-4 w-4" />
                </Button>
              </div>
              {errors.rootPath && (
                <p className="text-sm text-destructive">{errors.rootPath}</p>
              )}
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
              Create Project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
