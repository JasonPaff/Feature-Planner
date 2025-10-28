'use client'

import { useState, useEffect, useMemo } from 'react'
import { Loader2, Sparkles, Search, Plus, X, FileText, AlertCircle, Eye, Filter } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useToast } from '@/hooks/use-toast'
import { useDebounce } from '@/hooks/use-debounce'
import { useAgentConfigs } from '@/hooks/use-agent-configs'
import { FilePreviewDialog } from './FilePreviewDialog'
import { SmartRediscoveryDialog } from './SmartRediscoveryDialog'
import type { FeaturePlan } from '@/lib/repositories/feature-plan.repository'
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

interface StepTwoDiscoveryProps {
  plan: FeaturePlan
  projectPath: string
  onComplete: () => void
  onUpdate: (plan: FeaturePlan) => void
}

const priorityColors = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
}

export function StepTwoDiscovery({ plan, projectPath, onComplete, onUpdate }: StepTwoDiscoveryProps) {
  const { toast } = useToast()
  const { agents, defaultAgent, loading: agentsLoading } = useAgentConfigs('discovery')

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(
    defaultAgent?.id || null
  )
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [discoveredFiles, setDiscoveredFiles] = useState<DiscoveredFile[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [customFilter, setCustomFilter] = useState('')
  const debouncedCustomFilter = useDebounce(customFilter, 300)
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showPreviewDialog, setShowPreviewDialog] = useState(false)
  const [showRediscoveryDialog, setShowRediscoveryDialog] = useState(false)
  const [previewFile, setPreviewFile] = useState<DiscoveredFile | null>(null)
  const [newFile, setNewFile] = useState({
    filePath: '',
    priority: 'medium' as const,
    role: '',
    relevanceDescription: '',
  })

  // Update selected agent when default agent loads
  useEffect(() => {
    if (defaultAgent && !selectedAgentId) {
      setSelectedAgentId(defaultAgent.id)
    }
  }, [defaultAgent, selectedAgentId])

  // Load existing discovered files
  useEffect(() => {
    loadDiscoveredFiles()
  }, [plan.id])

  const loadDiscoveredFiles = async () => {
    try {
      setIsLoading(true)
      const files = await window.electron.featurePlan.getDiscoveredFiles(plan.id)
      setDiscoveredFiles(files as DiscoveredFile[])
    } catch (error) {
      console.error('Error loading discovered files:', error)
      toast({
        title: 'Error',
        description: 'Failed to load discovered files',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDiscover = async () => {
    if (!selectedAgentId) {
      toast({
        title: 'Error',
        description: 'Please select an AI agent',
        variant: 'destructive',
      })
      return
    }

    if (!plan.refinedRequest) {
      toast({
        title: 'Error',
        description: 'Please complete Step 1 first',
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

      // Call AI discovery agent
      const result = await window.electron.ai.discoverFiles(selectedAgentId, {
        refinedRequest: plan.refinedRequest,
        projectPath,
        existingFiles: allFiles,
      })

      const discoveryOutput = result as DiscoveryOutput

      // Clear existing files
      await window.electron.featurePlan.clearDiscoveredFiles(plan.id)

      // Save discovered files to database
      const savedFiles: DiscoveredFile[] = []
      for (const file of discoveryOutput.files) {
        const saved = await window.electron.featurePlan.addDiscoveredFile({
          planId: plan.id,
          filePath: file.filePath,
          priority: file.priority,
          role: file.role || 'Unknown',
          relevance: file.relevanceDescription || '',
          currentFunctionality: file.currentFunctionality || '',
          keyExports: file.keyExports ? [file.keyExports] : [],
          integrationPoints: file.integrationPoints ? [file.integrationPoints] : [],
          relationshipToFeature: file.featureRelationship || '',
        })
        savedFiles.push(saved as DiscoveredFile)
      }

      setDiscoveredFiles(savedFiles)

      toast({
        title: 'Success',
        description: `Discovered ${savedFiles.length} relevant files`,
      })
    } catch (error) {
      console.error('Error discovering files:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to discover files',
        variant: 'destructive',
      })
    } finally {
      setIsDiscovering(false)
    }
  }

  const handleRemoveFile = async (file: DiscoveredFile) => {
    if (!file.id) return

    try {
      await window.electron.featurePlan.removeDiscoveredFile(file.id)
      setDiscoveredFiles((prev) => prev.filter((f) => f.id !== file.id))
      toast({
        title: 'Success',
        description: 'File removed',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove file',
        variant: 'destructive',
      })
    }
  }

  const handleAddFile = async () => {
    if (!newFile.filePath || !newFile.role || !newFile.relevanceDescription) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      })
      return
    }

    try {
      const saved = await window.electron.featurePlan.addDiscoveredFile({
        planId: plan.id,
        filePath: newFile.filePath,
        priority: newFile.priority,
        role: newFile.role,
        relevance: newFile.relevanceDescription,
        currentFunctionality: '',
        keyExports: [],
        integrationPoints: [],
        relationshipToFeature: '',
      })

      setDiscoveredFiles((prev) => [...prev, saved as DiscoveredFile])
      setShowAddDialog(false)
      setNewFile({
        filePath: '',
        priority: 'medium',
        role: '',
        relevanceDescription: '',
      })

      toast({
        title: 'Success',
        description: 'File added',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add file',
        variant: 'destructive',
      })
    }
  }

  const handleBrowseFile = async () => {
    try {
      const filePath = await window.electron.dialog.selectFile()
      if (filePath) {
        // Make it relative to project root if possible
        const relativePath = filePath.startsWith(projectPath)
          ? filePath.substring(projectPath.length + 1)
          : filePath
        setNewFile((prev) => ({ ...prev, filePath: relativePath }))
      }
    } catch (error) {
      console.error('Error selecting file:', error)
    }
  }

  const handlePreviewFile = (file: DiscoveredFile) => {
    setPreviewFile(file)
    setShowPreviewDialog(true)
  }

  const handleClosePreview = (open: boolean) => {
    setShowPreviewDialog(open)
    if (!open) {
      // Clear preview file when dialog closes to prevent stale data
      setPreviewFile(null)
    }
  }

  const handleRediscoveryComplete = (newFiles: DiscoveredFile[]) => {
    setDiscoveredFiles(newFiles)
  }

  // Get unique roles for the role filter
  const uniqueRoles = useMemo(() => {
    const roles = new Set(discoveredFiles.map((f) => f.role))
    return Array.from(roles).sort()
  }, [discoveredFiles])

  // Filter files based on debounced search, priority, role, and custom filter
  const filteredFiles = useMemo(() => {
    return discoveredFiles.filter((file) => {
      // Basic search
      const matchesSearch =
        debouncedSearchQuery === '' ||
        file.filePath.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        file.role.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        file.relevanceDescription.toLowerCase().includes(debouncedSearchQuery.toLowerCase())

      // Priority filter
      const matchesPriority =
        priorityFilter === 'all' || file.priority === priorityFilter

      // Role filter
      const matchesRole = roleFilter === 'all' || file.role === roleFilter

      // Custom filter (advanced)
      let matchesCustom = true
      if (debouncedCustomFilter.trim()) {
        const customLower = debouncedCustomFilter.toLowerCase()
        matchesCustom =
          file.filePath.toLowerCase().includes(customLower) ||
          file.role.toLowerCase().includes(customLower) ||
          file.relevanceDescription.toLowerCase().includes(customLower) ||
          file.currentFunctionality.toLowerCase().includes(customLower) ||
          file.keyExports.toLowerCase().includes(customLower) ||
          file.featureRelationship.toLowerCase().includes(customLower)
      }

      return matchesSearch && matchesPriority && matchesRole && matchesCustom
    })
  }, [discoveredFiles, debouncedSearchQuery, priorityFilter, roleFilter, debouncedCustomFilter])

  const hasDiscoveredFiles = discoveredFiles.length > 0

  return (
    <Card className="p-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Step 2: File Discovery</h2>
            <p className="text-muted-foreground mt-1">
              Identify relevant files in your codebase
            </p>
          </div>

          {/* Agent Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Agent:</span>
            <Select
              value={selectedAgentId || undefined}
              onValueChange={setSelectedAgentId}
              disabled={isDiscovering || agentsLoading}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select agent..." />
              </SelectTrigger>
              <SelectContent>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name}
                    {agent.isDefault && ' (Default)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Discover Button or File List */}
        {!hasDiscoveredFiles ? (
          <div className="space-y-4">
            <Button
              onClick={handleDiscover}
              disabled={isDiscovering || !selectedAgentId}
              size="lg"
              className="w-full"
            >
              {isDiscovering ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Discovering files...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Discover with AI
                </>
              )}
            </Button>

            {/* Tip Card */}
            <Card className="p-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
              <div className="flex gap-2">
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                    AI will identify:
                  </p>
                  <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Files that need to be created or modified</li>
                    <li>• Priority level for each file</li>
                    <li>• Role and relevance to the feature</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Actions Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>

                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      {uniqueRoles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  >
                    <Filter className="h-4 w-4 mr-1" />
                    {showAdvancedFilters ? 'Hide' : 'Advanced'}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Plus className="h-4 w-4 mr-1" />
                        Add File
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add File Manually</DialogTitle>
                        <DialogDescription>
                          Add a file that should be included in the implementation
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="filePath">File Path *</Label>
                          <div className="flex gap-2">
                            <Input
                              id="filePath"
                              value={newFile.filePath}
                              onChange={(e) =>
                                setNewFile((prev) => ({
                                  ...prev,
                                  filePath: e.target.value,
                                }))
                              }
                              placeholder="src/components/Example.tsx"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={handleBrowseFile}
                            >
                              Browse
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="priority">Priority *</Label>
                          <Select
                            value={newFile.priority}
                            onValueChange={(value: any) =>
                              setNewFile((prev) => ({ ...prev, priority: value }))
                            }
                          >
                            <SelectTrigger id="priority">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="critical">Critical</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="low">Low</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="role">Role *</Label>
                          <Input
                            id="role"
                            value={newFile.role}
                            onChange={(e) =>
                              setNewFile((prev) => ({ ...prev, role: e.target.value }))
                            }
                            placeholder="e.g., API endpoint, UI component, data model"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="relevance">Relevance *</Label>
                          <Textarea
                            id="relevance"
                            value={newFile.relevanceDescription}
                            onChange={(e) =>
                              setNewFile((prev) => ({
                                ...prev,
                                relevanceDescription: e.target.value,
                              }))
                            }
                            placeholder="Why this file is relevant to the feature"
                            rows={3}
                          />
                        </div>
                      </div>

                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddFile}>Add File</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowRediscoveryDialog(true)}
                  >
                    <Sparkles className="h-4 w-4 mr-1" />
                    Smart Re-discover
                  </Button>
                </div>
              </div>

              {/* Advanced Filters */}
              {showAdvancedFilters && (
                <div className="space-y-2">
                  <Label htmlFor="customFilter" className="text-sm">
                    Custom Filter Expression
                  </Label>
                  <Input
                    id="customFilter"
                    placeholder="Search across all file properties..."
                    value={customFilter}
                    onChange={(e) => setCustomFilter(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Searches in file path, role, relevance, functionality, exports, and relationships
                  </p>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>
                {filteredFiles.length} of {discoveredFiles.length} files
              </span>
              <span>•</span>
              <span>
                {discoveredFiles.filter((f) => f.priority === 'critical').length} critical
              </span>
              <span>
                {discoveredFiles.filter((f) => f.priority === 'high').length} high
              </span>
              <span>
                {discoveredFiles.filter((f) => f.priority === 'medium').length} medium
              </span>
              <span>
                {discoveredFiles.filter((f) => f.priority === 'low').length} low
              </span>
            </div>

            {/* File List */}
            <ScrollArea className="h-[500px] rounded-md border">
              <div className="p-4 space-y-3">
                {filteredFiles.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                    <p>No files match your filters</p>
                  </div>
                ) : (
                  filteredFiles.map((file) => (
                    <Card key={file.id || file.filePath} className="p-4">
                      <div className="space-y-3">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <code className="text-sm font-mono break-all">
                                {file.filePath}
                              </code>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge
                                className={`${priorityColors[file.priority]} text-white`}
                              >
                                {file.priority}
                              </Badge>
                              <Badge variant="secondary">{file.role}</Badge>
                              {file.isManuallyAdded && (
                                <Badge variant="outline">Manual</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handlePreviewFile(file)}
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
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="text-sm space-y-2">
                          <div>
                            <span className="font-medium">Relevance:</span>{' '}
                            <span className="text-muted-foreground">
                              {file.relevanceDescription}
                            </span>
                          </div>

                          {file.currentFunctionality && (
                            <div>
                              <span className="font-medium">Current State:</span>{' '}
                              <span className="text-muted-foreground">
                                {file.currentFunctionality}
                              </span>
                            </div>
                          )}

                          {file.keyExports && (
                            <div>
                              <span className="font-medium">Key Exports:</span>{' '}
                              <span className="text-muted-foreground">
                                {file.keyExports}
                              </span>
                            </div>
                          )}

                          {file.featureRelationship && (
                            <div>
                              <span className="font-medium">Feature Impact:</span>{' '}
                              <span className="text-muted-foreground">
                                {file.featureRelationship}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={() => window.history.back()}>
            Back
          </Button>
          <Button onClick={onComplete} disabled={!hasDiscoveredFiles}>
            Next: Implementation Planning
          </Button>
        </div>
      </div>

      {/* File Preview Dialog */}
      {previewFile && (
        <FilePreviewDialog
          open={showPreviewDialog}
          onOpenChange={handleClosePreview}
          filePath={previewFile.filePath}
          absolutePath={previewFile.absolutePath}
          projectPath={projectPath}
        />
      )}

      {/* Smart Re-discovery Dialog */}
      <SmartRediscoveryDialog
        open={showRediscoveryDialog}
        onOpenChange={setShowRediscoveryDialog}
        planId={plan.id}
        refinedRequest={plan.refinedRequest || ''}
        projectPath={projectPath}
        selectedAgentId={selectedAgentId || ''}
        existingFiles={discoveredFiles}
        onRediscoveryComplete={handleRediscoveryComplete}
      />
    </Card>
  )
}
