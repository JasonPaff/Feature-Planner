'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Keyboard } from 'lucide-react'
import { formatShortcut } from '@/hooks/use-keyboard-shortcuts'

interface Shortcut {
  keys: string
  description: string
  category: string
}

const shortcuts: Shortcut[] = [
  // Navigation
  { keys: 'Ctrl+P', description: 'Go to Projects', category: 'Navigation' },
  { keys: 'Ctrl+,', description: 'Open Settings', category: 'Navigation' },
  { keys: 'Ctrl+W', description: 'Close current tab', category: 'Navigation' },
  { keys: 'Ctrl+Tab', description: 'Next tab', category: 'Navigation' },
  { keys: 'Ctrl+Shift+Tab', description: 'Previous tab', category: 'Navigation' },

  // Actions
  { keys: 'Ctrl+N', description: 'New Project', category: 'Actions' },
  { keys: 'Ctrl+Shift+N', description: 'New Feature Plan', category: 'Actions' },
  { keys: 'Ctrl+S', description: 'Save current plan', category: 'Actions' },
  { keys: 'Ctrl+E', description: 'Export current plan', category: 'Actions' },
  { keys: 'Ctrl+F', description: 'Search', category: 'Actions' },

  // Help
  { keys: 'Ctrl+K', description: 'Show keyboard shortcuts', category: 'Help' },
  { keys: 'Esc', description: 'Close dialog/cancel', category: 'Help' },
]

export function KeyboardShortcutsDialog() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) {
      acc[shortcut.category] = []
    }
    const categoryArray = acc[shortcut.category]
    if (categoryArray) {
      categoryArray.push(shortcut)
    }
    return acc
  }, {} as Record<string, Shortcut[]>)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
          </div>
          <DialogDescription>
            Speed up your workflow with these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
            <div key={category} className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">{category}</h3>
              <div className="space-y-2">
                {categoryShortcuts.map((shortcut, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <span className="text-sm">{shortcut.description}</span>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {shortcut.keys}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t text-center">
          <p className="text-xs text-muted-foreground">
            Press <kbd className="px-2 py-1 bg-muted rounded text-xs">Esc</kbd> to close this
            dialog
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
