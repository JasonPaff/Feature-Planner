'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useProjectStore } from '@/stores/project-store'
import { Search, FolderOpen, FileText, ArrowRight } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'

interface SearchResult {
  id: string
  type: 'project' | 'plan'
  title: string
  subtitle: string
  path: string
}

export function CommandPalette() {
  const router = useRouter()
  const { projects } = useProjectStore()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Open/close with Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
        setQuery('')
        setSelectedIndex(0)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Search results
  const results = useMemo(() => {
    if (!query.trim()) return []

    const searchQuery = query.toLowerCase()
    const allResults: SearchResult[] = []

    // Search projects
    for (const project of projects) {
      if (
        project.name.toLowerCase().includes(searchQuery) ||
        project.description?.toLowerCase().includes(searchQuery) ||
        project.rootPath.toLowerCase().includes(searchQuery)
      ) {
        allResults.push({
          id: project.id,
          type: 'project',
          title: project.name,
          subtitle: project.rootPath,
          path: `/projects/${project.id}`,
        })
      }
    }

    // TODO: Add feature plans search when we have the feature plan store
    // For now, we'll just search projects

    return allResults.slice(0, 10) // Limit to 10 results
  }, [query, projects])

  // Handle keyboard navigation
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % results.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length)
      } else if (e.key === 'Enter' && results.length > 0) {
        e.preventDefault()
        const selectedResult = results[selectedIndex]
        if (selectedResult) {
          handleSelectResult(selectedResult)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, results, selectedIndex])

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  const handleSelectResult = (result: SearchResult) => {
    router.push(result.path)
    setOpen(false)
    setQuery('')
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      setQuery('')
      setSelectedIndex(0)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-0 gap-0 max-w-2xl">
        {/* Search Input */}
        <div className="flex items-center border-b px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground mr-3" />
          <Input
            placeholder="Search projects and feature plans..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 p-0 h-8 focus-visible:ring-0 focus-visible:ring-offset-0"
            autoFocus
          />
          <Badge variant="secondary" className="ml-3 font-mono text-xs">
            Ctrl+K
          </Badge>
        </div>

        {/* Results */}
        <ScrollArea className="max-h-[400px]">
          <div className="py-2">
            {results.length === 0 && query.trim() !== '' && (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                No results found for "{query}"
              </div>
            )}

            {results.length === 0 && query.trim() === '' && (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                Type to search projects and feature plans...
              </div>
            )}

            {results.map((result, index) => (
              <button
                key={result.id}
                onClick={() => handleSelectResult(result)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors ${
                  index === selectedIndex ? 'bg-muted/50' : ''
                }`}
              >
                <div className="flex-shrink-0">
                  {result.type === 'project' ? (
                    <FolderOpen className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="font-medium truncate">{result.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{result.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant="outline" className="text-xs capitalize">
                    {result.type}
                  </Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t px-4 py-3 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>
              <kbd className="px-2 py-1 bg-muted rounded">↑↓</kbd> Navigate
            </span>
            <span>
              <kbd className="px-2 py-1 bg-muted rounded">Enter</kbd> Select
            </span>
            <span>
              <kbd className="px-2 py-1 bg-muted rounded">Esc</kbd> Close
            </span>
          </div>
          {results.length > 0 && (
            <span>
              {results.length} result{results.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
