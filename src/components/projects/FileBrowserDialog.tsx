'use client'

import { useState, useEffect } from 'react'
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
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, ChevronRight, ChevronDown, File, Folder, Search } from 'lucide-react'

interface FileNode {
  name: string
  path: string
  isDirectory: boolean
  children?: FileNode[]
  expanded?: boolean
}

interface FileBrowserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  rootPath: string
  selectedFiles: string[]
  onFilesSelected: (filePaths: string[]) => void
}

const IGNORED_PATTERNS = [
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build',
  '.turbo',
  'coverage',
  '.cache',
  '.DS_Store',
  'Thumbs.db',
]

export function FileBrowserDialog({
  open,
  onOpenChange,
  rootPath,
  selectedFiles,
  onFilesSelected,
}: FileBrowserDialogProps) {
  const [fileTree, setFileTree] = useState<FileNode[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      loadFileTree()
      setSelectedPaths(new Set(selectedFiles))
    }
  }, [open, rootPath])

  const shouldIgnore = (name: string): boolean => {
    return IGNORED_PATTERNS.some(pattern => name === pattern || name.startsWith('.'))
  }

  const loadFileTree = async () => {
    setLoading(true)
    try {
      const tree = await buildFileTree(rootPath, '')
      setFileTree(tree)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load project files',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const buildFileTree = async (basePath: string, relativePath: string): Promise<FileNode[]> => {
    try {
      const fullPath = relativePath ? `${basePath}/${relativePath}` : basePath
      const entries = await window.electron.fs.readdir(fullPath.replace(/\\/g, '/'))

      const nodes: FileNode[] = []

      for (const entry of entries) {
        // Skip ignored patterns
        if (shouldIgnore(entry)) {
          continue
        }

        const entryRelativePath = relativePath ? `${relativePath}/${entry}` : entry
        const entryFullPath = `${basePath}/${entryRelativePath}`.replace(/\\/g, '/')

        try {
          const stats = await window.electron.fs.stat(entryFullPath)

          if (stats.isDirectory) {
            nodes.push({
              name: entry,
              path: entryRelativePath,
              isDirectory: true,
              expanded: false,
              children: undefined, // Lazy load children
            })
          } else if (stats.isFile) {
            nodes.push({
              name: entry,
              path: entryRelativePath,
              isDirectory: false,
            })
          }
        } catch (err) {
          // Skip files that can't be accessed
          continue
        }
      }

      // Sort: directories first, then files, alphabetically
      return nodes.sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1
        if (!a.isDirectory && b.isDirectory) return 1
        return a.name.localeCompare(b.name)
      })
    } catch (error) {
      console.error('Error building file tree:', error)
      return []
    }
  }

  const toggleDirectory = async (node: FileNode, path: number[]) => {
    const updateTree = (nodes: FileNode[], currentPath: number[]): FileNode[] => {
      if (currentPath.length === 0) return nodes

      const [index, ...rest] = currentPath

      return nodes.map((n, i) => {
        if (i !== index) return n

        if (rest.length === 0) {
          // This is the node to toggle
          if (n.expanded && n.children) {
            return { ...n, expanded: false }
          } else {
            return { ...n, expanded: true }
          }
        } else {
          // Continue down the path
          return {
            ...n,
            children: n.children ? updateTree(n.children, rest) : n.children,
          }
        }
      })
    }

    // If expanding and children not loaded, load them
    if (!node.expanded && !node.children) {
      const children = await buildFileTree(rootPath, node.path)

      const setChildren = (nodes: FileNode[], currentPath: number[]): FileNode[] => {
        if (currentPath.length === 0) return nodes

        const [index, ...rest] = currentPath

        return nodes.map((n, i) => {
          if (i !== index) return n

          if (rest.length === 0) {
            return { ...n, expanded: true, children }
          } else {
            return {
              ...n,
              children: n.children ? setChildren(n.children, rest) : n.children,
            }
          }
        })
      }

      setFileTree(setChildren(fileTree, path))
    } else {
      setFileTree(updateTree(fileTree, path))
    }
  }

  const toggleFileSelection = (filePath: string) => {
    const newSelected = new Set(selectedPaths)
    if (newSelected.has(filePath)) {
      newSelected.delete(filePath)
    } else {
      newSelected.add(filePath)
    }
    setSelectedPaths(newSelected)
  }

  const handleSave = () => {
    const newFiles = Array.from(selectedPaths).filter(path => !selectedFiles.includes(path))
    onFilesSelected(newFiles)
    onOpenChange(false)
  }

  const filterTree = (nodes: FileNode[], query: string): FileNode[] => {
    if (!query) return nodes

    const lowerQuery = query.toLowerCase()

    return nodes
      .map(node => {
        if (node.isDirectory) {
          const filteredChildren = node.children ? filterTree(node.children, query) : []
          const matches = node.name.toLowerCase().includes(lowerQuery)

          if (matches || filteredChildren.length > 0) {
            return {
              ...node,
              children: filteredChildren,
              expanded: filteredChildren.length > 0 ? true : node.expanded,
            }
          }
          return null
        } else {
          return node.name.toLowerCase().includes(lowerQuery) ? node : null
        }
      })
      .filter((node): node is FileNode => node !== null)
  }

  const renderFileTree = (nodes: FileNode[], depth: number = 0, path: number[] = []): React.ReactNode => {
    const displayNodes = searchQuery ? filterTree(nodes, searchQuery) : nodes

    return displayNodes.map((node, index) => {
      const currentPath = [...path, index]
      const isSelected = selectedPaths.has(node.path)
      const isAlreadyAdded = selectedFiles.includes(node.path)

      return (
        <div key={node.path}>
          <div
            className="flex items-center gap-2 py-1 px-2 hover:bg-accent rounded cursor-pointer"
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
          >
            {node.isDirectory ? (
              <>
                <button
                  onClick={() => toggleDirectory(node, currentPath)}
                  className="flex items-center gap-1 flex-1"
                >
                  {node.expanded ? (
                    <ChevronDown className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 flex-shrink-0" />
                  )}
                  <Folder className="h-4 w-4 flex-shrink-0 text-blue-500" />
                  <span className="text-sm">{node.name}</span>
                </button>
              </>
            ) : (
              <>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleFileSelection(node.path)}
                  disabled={isAlreadyAdded}
                  className="ml-4"
                />
                <File className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <span className="text-sm flex-1">{node.name}</span>
                {isAlreadyAdded && (
                  <span className="text-xs text-muted-foreground">Already added</span>
                )}
              </>
            )}
          </div>

          {node.isDirectory && node.expanded && node.children && (
            renderFileTree(node.children, depth + 1, currentPath)
          )}
        </div>
      )
    })
  }

  const newSelectionCount = Array.from(selectedPaths).filter(path => !selectedFiles.includes(path)).length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Browse Project Files</DialogTitle>
          <DialogDescription>
            Select files to include in your project context. These files will be used by AI
            when refining feature requests.
          </DialogDescription>
        </DialogHeader>

        {/* Search */}
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* File Tree */}
        <ScrollArea className="h-[400px] border rounded-lg">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="p-2">
              {renderFileTree(fileTree)}
            </div>
          )}
        </ScrollArea>

        <DialogFooter className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {newSelectionCount > 0 && (
              <span>{newSelectionCount} new file{newSelectionCount > 1 ? 's' : ''} selected</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={newSelectionCount === 0}>
              Add Selected Files
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
