'use client'

import { useState } from 'react'
import { Sparkles, Loader2, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useToast } from '@/hooks/use-toast'
import type { DiscoveryOutput } from '@/lib/ai/agent-orchestration.service'

interface DiscoveredFile {
  id?: string
  filePath: string
  absolutePath?: string | null
  priority: 'critical' | 'high' | 'medium' | 'low'
  relevanceDescription: string
  role: string
  currentFunctionality: string
  keyExports: string
  integrationPoints: string
  featureRelationship: string
  isManuallyAdded?: boolean
}

interface SmartRediscoveryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  planId: string
  refinedRequest: string
  projectPath: string
  selectedAgentId: string
  existingFiles: DiscoveredFile[]
  onRediscoveryComplete: (files: DiscoveredFile[]) => void
}

type MergeStrategy = 'replace' | 'merge' | 'append'

export function SmartRediscoveryDialog({
  open,
  onOpenChange,
  planId,
  refinedRequest,
  projectPath,
  selectedAgentId,
  existingFiles,
  onRediscoveryComplete,
}: SmartRediscoveryDialogProps) {
  const { toast } = useToast()
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [mergeStrategy, setMergeStrategy] = useState<MergeStrategy>('merge')
  const [additionalContext, setAdditionalContext] = useState('')
  const [focusArea, setFocusArea] = useState<string>('all')

  const handleRediscover = async () => {
    if (!selectedAgentId) {
      toast({
        title: 'Error',
        description: 'No agent selected',
        variant: 'destructive',
      })
      return
    }

    setIsDiscovering(true)
    try {
      // Get all files from project
      const allFiles = await window.electron.fs.getAllFilesFlat(projectPath, {
        maxDepth: 10,
        excludePatterns: [
          'node_modules',
          '.git',
          'dist',
          'build',
          '.next',
          'out',
          'coverage',
        ],
      })

      // Construct enhanced request with additional context
      let enhancedRequest = refinedRequest
      if (additionalContext.trim()) {
        enhancedRequest = `${refinedRequest}\n\nAdditional Focus:\n${additionalContext}`
      }

      // Call AI discovery agent
      const result = await window.electron.ai.discoverFiles(selectedAgentId, {
        refinedRequest: enhancedRequest,
        projectPath,
        existingFiles: allFiles,
      })

      const discoveryOutput = result as DiscoveryOutput
      const newFiles = discoveryOutput.files

      // Apply merge strategy
      let mergedFiles: DiscoveredFile[]

      switch (mergeStrategy) {
        case 'replace':
          // Replace all existing files with new ones
          mergedFiles = newFiles.map((file) => ({
            filePath: file.filePath,
            absolutePath: file.filePath.startsWith('/')
              ? file.filePath
              : `${projectPath}/${file.filePath}`,
            priority: file.priority,
            relevanceDescription: file.relevanceDescription || '',
            role: file.role || 'Unknown',
            currentFunctionality: file.currentFunctionality || '',
            keyExports: file.keyExports || '',
            integrationPoints: file.integrationPoints || '',
            featureRelationship: file.featureRelationship || '',
          }))
          break

        case 'merge':
          // Merge: Keep existing files and update/add new ones
          const fileMap = new Map(
            existingFiles.map((f) => [f.filePath, { ...f }])
          )

          // Update existing files or add new ones
          newFiles.forEach((file) => {
            const existing = fileMap.get(file.filePath)
            if (existing) {
              // Update existing file with new information
              fileMap.set(file.filePath, {
                ...existing,
                priority: file.priority,
                relevanceDescription: file.relevanceDescription || existing.relevanceDescription,
                role: file.role || existing.role,
                currentFunctionality: file.currentFunctionality || existing.currentFunctionality,
                keyExports: file.keyExports || existing.keyExports,
                integrationPoints: file.integrationPoints || existing.integrationPoints,
                featureRelationship: file.featureRelationship || existing.featureRelationship,
              })
            } else {
              // Add new file
              fileMap.set(file.filePath, {
                filePath: file.filePath,
                absolutePath: file.filePath.startsWith('/')
                  ? file.filePath
                  : `${projectPath}/${file.filePath}`,
                priority: file.priority,
                relevanceDescription: file.relevanceDescription || '',
                role: file.role || 'Unknown',
                currentFunctionality: file.currentFunctionality || '',
                keyExports: file.keyExports || '',
                integrationPoints: file.integrationPoints || '',
                featureRelationship: file.featureRelationship || '',
              })
            }
          })

          mergedFiles = Array.from(fileMap.values())
          break

        case 'append':
          // Append: Keep all existing and add only truly new files
          const existingPaths = new Set(existingFiles.map((f) => f.filePath))
          const uniqueNewFiles = newFiles
            .filter((f) => !existingPaths.has(f.filePath))
            .map((file) => ({
              filePath: file.filePath,
              absolutePath: file.filePath.startsWith('/')
                ? file.filePath
                : `${projectPath}/${file.filePath}`,
              priority: file.priority,
              relevanceDescription: file.relevanceDescription || '',
              role: file.role || 'Unknown',
              currentFunctionality: file.currentFunctionality || '',
              keyExports: file.keyExports || '',
              integrationPoints: file.integrationPoints || '',
              featureRelationship: file.featureRelationship || '',
            }))

          mergedFiles = [...existingFiles, ...uniqueNewFiles]
          break

        default:
          mergedFiles = existingFiles
      }

      // Clear existing files and save merged results
      await window.electron.featurePlan.clearDiscoveredFiles(planId)

      const savedFiles: DiscoveredFile[] = []
      for (const file of mergedFiles) {
        const saved = await window.electron.featurePlan.addDiscoveredFile({
          planId,
          filePath: file.filePath,
          priority: file.priority,
          role: file.role,
          relevance: file.relevanceDescription,
          currentFunctionality: file.currentFunctionality,
          keyExports: file.keyExports ? [file.keyExports] : [],
          integrationPoints: file.integrationPoints ? [file.integrationPoints] : [],
          relationshipToFeature: file.featureRelationship,
        })
        savedFiles.push(saved as DiscoveredFile)
      }

      onRediscoveryComplete(savedFiles)

      const addedCount = mergedFiles.length - existingFiles.length
      const updatedCount = mergeStrategy === 'merge' ? newFiles.length : 0

      toast({
        title: 'Success',
        description: `Re-discovery complete. ${
          mergeStrategy === 'replace'
            ? `${mergedFiles.length} files discovered`
            : mergeStrategy === 'merge'
            ? `${updatedCount} files updated, ${addedCount} new files added`
            : `${addedCount} new files added`
        }`,
      })

      onOpenChange(false)
    } catch (error) {
      console.error('Error re-discovering files:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to re-discover files',
        variant: 'destructive',
      })
    } finally {
      setIsDiscovering(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Smart Re-discovery
          </DialogTitle>
          <DialogDescription>
            Re-run file discovery with customized parameters and merge strategies
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Merge Strategy */}
          <div className="space-y-3">
            <Label>Merge Strategy</Label>
            <RadioGroup value={mergeStrategy} onValueChange={(v) => setMergeStrategy(v as MergeStrategy)}>
              <div className="flex items-start space-x-2">
                <RadioGroupItem value="merge" id="merge" />
                <div className="flex-1">
                  <Label htmlFor="merge" className="font-medium cursor-pointer">
                    Merge (Recommended)
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Update existing files and add new discoveries. Best for refining results.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2">
                <RadioGroupItem value="append" id="append" />
                <div className="flex-1">
                  <Label htmlFor="append" className="font-medium cursor-pointer">
                    Append
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Keep all existing files and only add new ones found. No updates to existing.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2">
                <RadioGroupItem value="replace" id="replace" />
                <div className="flex-1">
                  <Label htmlFor="replace" className="font-medium cursor-pointer">
                    Replace
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Start fresh. Remove all existing files and use only new discoveries.
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Focus Area */}
          <div className="space-y-2">
            <Label htmlFor="focusArea">Focus Area (Optional)</Label>
            <Select value={focusArea} onValueChange={setFocusArea}>
              <SelectTrigger id="focusArea">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Areas</SelectItem>
                <SelectItem value="backend">Backend Only</SelectItem>
                <SelectItem value="frontend">Frontend Only</SelectItem>
                <SelectItem value="api">API/Routes Only</SelectItem>
                <SelectItem value="database">Database/Models Only</SelectItem>
                <SelectItem value="tests">Tests Only</SelectItem>
                <SelectItem value="config">Configuration Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Additional Context */}
          <div className="space-y-2">
            <Label htmlFor="additionalContext">Additional Context (Optional)</Label>
            <Textarea
              id="additionalContext"
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="Add specific areas to focus on, file patterns to include, or requirements..."
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              Example: "Focus on TypeScript files in the services directory" or "Include
              configuration files"
            </p>
          </div>

          {/* Current Files Info */}
          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
              <span>
                Currently tracking <strong>{existingFiles.length}</strong> files.{' '}
                {mergeStrategy === 'replace' && 'These will be replaced.'}
                {mergeStrategy === 'merge' && 'These will be updated or preserved.'}
                {mergeStrategy === 'append' && 'These will be kept, new files will be added.'}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isDiscovering}>
            Cancel
          </Button>
          <Button onClick={handleRediscover} disabled={isDiscovering}>
            {isDiscovering ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Discovering...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Re-discover Files
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
