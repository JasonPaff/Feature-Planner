'use client'

import { useState, useMemo, useEffect } from 'react'
import { Plus, Search, FolderPlus, Loader2, FolderOpen } from 'lucide-react'
import { useProjectStore } from '@/stores/project-store'
import { useToast } from '@/hooks/use-toast'
import { useDialog } from '@/providers/dialog-provider'
import { useDebounce } from '@/hooks/use-debounce'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog'
import { RecentProjects } from '@/components/projects/RecentProjects'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState } from '@/components/ui/empty-state'
import { ListSkeleton, ProjectCardSkeleton } from '@/components/ui/loading-skeletons'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [projectToEdit, setProjectToEdit] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ name: '', description: '', rootPath: '' })
  const [editLoading, setEditLoading] = useState(false)

  const { projects, loading, fetchProjects, deleteProject, updateProject } = useProjectStore()
  const { toast } = useToast()
  const { createProjectDialogOpen, openCreateProjectDialog, closeCreateProjectDialog } =
    useDialog()

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  // Filter projects based on debounced search query
  const filteredProjects = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return projects

    const query = debouncedSearchQuery.toLowerCase()
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query) ||
        project.rootPath.toLowerCase().includes(query)
    )
  }, [projects, debouncedSearchQuery])

  const handleDelete = (id: string) => {
    setProjectToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!projectToDelete) return

    try {
      await deleteProject(projectToDelete)
      toast({
        title: 'Success',
        description: 'Project deleted successfully',
      })
      setDeleteDialogOpen(false)
      setProjectToDelete(null)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete project',
        variant: 'destructive',
      })
    }
  }

  const handleEdit = (id: string) => {
    const project = projects.find((p) => p.id === id)
    if (project) {
      setProjectToEdit(id)
      setEditForm({
        name: project.name,
        description: project.description || '',
        rootPath: project.rootPath,
      })
      setEditDialogOpen(true)
    }
  }

  const handleSelectDirectory = async () => {
    try {
      const selectedPath = await window.electron.dialog.selectDirectory()
      if (selectedPath) {
        setEditForm((prev) => ({ ...prev, rootPath: selectedPath }))
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to select directory',
        variant: 'destructive',
      })
    }
  }

  const confirmEdit = async () => {
    if (!projectToEdit) return

    setEditLoading(true)
    try {
      await updateProject(projectToEdit, {
        name: editForm.name.trim(),
        description: editForm.description.trim() || undefined,
        rootPath: editForm.rootPath.trim(),
      })
      toast({
        title: 'Success',
        description: 'Project updated successfully',
      })
      setEditDialogOpen(false)
      setProjectToEdit(null)
      setEditForm({ name: '', description: '', rootPath: '' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update project',
        variant: 'destructive',
      })
    } finally {
      setEditLoading(false)
    }
  }

  const projectToDeleteData = projects.find((p) => p.id === projectToDelete)

  return (
    <div className="container mx-auto p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground mt-2">
            Manage your software projects and their feature plans
          </p>
        </div>
        <Button onClick={openCreateProjectDialog}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Recent Projects */}
      {projects.length > 0 && (
        <div className="mb-6">
          <RecentProjects />
        </div>
      )}

      {/* Search Bar */}
      {projects.length > 0 && (
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && projects.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ListSkeleton count={6} component={ProjectCardSkeleton} />
        </div>
      )}

      {/* Empty State */}
      {!loading && projects.length === 0 && (
        <EmptyState
          icon={FolderPlus}
          title="No projects yet"
          description="Create your first project to start planning features with AI assistance"
          action={{
            label: 'Create Project',
            onClick: openCreateProjectDialog,
          }}
        />
      )}

      {/* Project Grid */}
      {!loading && filteredProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              planCount={0} // TODO: Add plan count
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* No Search Results */}
      {!loading && projects.length > 0 && filteredProjects.length === 0 && (
        <EmptyState
          icon={Search}
          title="No projects found"
          description="Try adjusting your search query to find what you're looking for"
        />
      )}

      {/* Create Project Dialog */}
      <CreateProjectDialog
        open={createProjectDialogOpen}
        onOpenChange={(open) => !open && closeCreateProjectDialog()}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold">{projectToDeleteData?.name}</span>?
              This action cannot be undone and will also delete all associated feature
              plans.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update the project details below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Project Name */}
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                Project Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="My Awesome Project"
                disabled={editLoading}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="A brief description of your project..."
                rows={3}
                disabled={editLoading}
              />
            </div>

            {/* Root Path */}
            <div className="space-y-2">
              <Label htmlFor="edit-rootPath">
                Project Root Directory <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="edit-rootPath"
                  value={editForm.rootPath}
                  onChange={(e) => setEditForm({ ...editForm, rootPath: e.target.value })}
                  placeholder="/path/to/project"
                  disabled={editLoading}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSelectDirectory}
                  disabled={editLoading}
                >
                  <FolderOpen className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={editLoading}
            >
              Cancel
            </Button>
            <Button onClick={confirmEdit} disabled={editLoading}>
              {editLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
