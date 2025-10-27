'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import { useProjectStore } from '@/stores/project-store'
import type { ProjectContextFile } from '@/lib/repositories/project.repository'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Loader2, FileText, Trash2, Eye, FolderOpen } from 'lucide-react'
import { FileBrowserDialog } from './FileBrowserDialog'
import { FilePreviewDialog } from './FilePreviewDialog'

interface ProjectContextManagerProps {
  projectId: string
  rootPath: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const COMMON_FILES = [
  { name: 'README.md', label: 'README', description: 'Project documentation' },
  { name: 'package.json', label: 'Package.json', description: 'Node.js dependencies' },
  { name: 'tsconfig.json', label: 'TypeScript Config', description: 'TypeScript settings' },
  { name: 'package-lock.json', label: 'Package Lock', description: 'Dependency lock file' },
  { name: '.env.example', label: '.env Example', description: 'Environment variables template' },
] as const

export function ProjectContextManager({
  projectId,
  rootPath,
  open,
  onOpenChange,
}: ProjectContextManagerProps) {
  const [contextFiles, setContextFiles] = useState<ProjectContextFile[]>([])
  const [loading, setLoading] = useState(false)
  const [fileBrowserOpen, setFileBrowserOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<ProjectContextFile | null>(null)

  const { getContextFiles, addContextFile, removeContextFile } = useProjectStore()
  const { toast } = useToast()

  // Load context files when dialog opens
  useEffect(() => {
    if (open) {
      loadContextFiles()
    }
  }, [open, projectId])

  const loadContextFiles = async () => {
    setLoading(true)
    try {
      const files = await getContextFiles(projectId)
      setContextFiles(files)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load context files',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddCommonFile = async (fileName: string) => {
    try {
      // Check if file already exists
      if (contextFiles.some(f => f.filePath === fileName)) {
        toast({
          title: 'File Already Added',
          description: `${fileName} is already in the context`,
          variant: 'destructive',
        })
        return
      }

      // Read file content
      const fullPath = `${rootPath}/${fileName}`.replace(/\\/g, '/')
      let content: string | undefined

      try {
        content = await window.electron.fs.readFile(fullPath)
      } catch (err) {
        toast({
          title: 'File Not Found',
          description: `${fileName} does not exist in the project`,
          variant: 'destructive',
        })
        return
      }

      // Add to context
      await addContextFile(projectId, fileName, content)
      await loadContextFiles()

      toast({
        title: 'Success',
        description: `Added ${fileName} to project context`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to add file',
        variant: 'destructive',
      })
    }
  }

  const handleRemoveFile = async (file: ProjectContextFile) => {
    try {
      await removeContextFile(file.id)
      await loadContextFiles()

      toast({
        title: 'Success',
        description: `Removed ${file.filePath} from project context`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove file',
        variant: 'destructive',
      })
    }
  }

  const handleFilesSelected = async (filePaths: string[]) => {
    let addedCount = 0
    let errorCount = 0

    for (const filePath of filePaths) {
      try {
        // Check if already added
        if (contextFiles.some(f => f.filePath === filePath)) {
          continue
        }

        // Read file content
        const fullPath = `${rootPath}/${filePath}`.replace(/\\/g, '/')
        const content = await window.electron.fs.readFile(fullPath)

        // Add to context
        await addContextFile(projectId, filePath, content)
        addedCount++
      } catch (error) {
        errorCount++
      }
    }

    await loadContextFiles()

    if (addedCount > 0) {
      toast({
        title: 'Success',
        description: `Added ${addedCount} file${addedCount > 1 ? 's' : ''} to project context`,
      })
    }

    if (errorCount > 0) {
      toast({
        title: 'Warning',
        description: `Failed to add ${errorCount} file${errorCount > 1 ? 's' : ''}`,
        variant: 'destructive',
      })
    }
  }

  const handlePreview = (file: ProjectContextFile) => {
    setPreviewFile(file)
  }

  const getRelativePath = (filePath: string) => {
    return filePath.replace(/\\/g, '/')
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Project Context Files</DialogTitle>
            <DialogDescription>
              These files will be included as context when refining feature requests with AI.
              Select relevant documentation, configuration, and schema files.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Quick Add Common Files */}
            <div>
              <h4 className="text-sm font-medium mb-2">Quick Add Common Files</h4>
              <div className="flex flex-wrap gap-2">
                {COMMON_FILES.map(({ name, label, description }) => (
                  <Button
                    key={name}
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddCommonFile(name)}
                    disabled={loading || contextFiles.some(f => f.filePath === name)}
                    title={description}
                  >
                    {contextFiles.some(f => f.filePath === name) ? '✓ ' : '+ '}
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Browse Files */}
            <div>
              <Button
                variant="outline"
                onClick={() => setFileBrowserOpen(true)}
                disabled={loading}
              >
                <FolderOpen className="mr-2 h-4 w-4" />
                Browse Project Files
              </Button>
            </div>

            {/* Selected Context Files */}
            <div>
              <h4 className="text-sm font-medium mb-2">
                Selected Files ({contextFiles.length})
              </h4>

              {loading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : contextFiles.length === 0 ? (
                <div className="border rounded-lg p-8 text-center text-muted-foreground">
                  <FileText className="mx-auto h-12 w-12 mb-2 opacity-50" />
                  <p>No context files selected</p>
                  <p className="text-sm mt-1">
                    Add files using the quick add buttons or browse your project
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[300px] border rounded-lg">
                  <div className="p-4 space-y-2">
                    {contextFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {getRelativePath(file.filePath)}
                            </p>
                            {file.content && (
                              <p className="text-xs text-muted-foreground">
                                {(file.content.length / 1024).toFixed(1)} KB
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePreview(file)}
                            title="Preview file"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveFile(file)}
                            title="Remove file"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* File Browser Dialog */}
      <FileBrowserDialog
        open={fileBrowserOpen}
        onOpenChange={setFileBrowserOpen}
        rootPath={rootPath}
        selectedFiles={contextFiles.map(f => f.filePath)}
        onFilesSelected={handleFilesSelected}
      />

      {/* File Preview Dialog */}
      {previewFile && (
        <FilePreviewDialog
          open={!!previewFile}
          onOpenChange={(open) => !open && setPreviewFile(null)}
          file={previewFile}
        />
      )}
    </>
  )
}
