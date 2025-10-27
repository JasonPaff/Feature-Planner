'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useKeyboardShortcuts, KeyboardShortcut } from '@/hooks/use-keyboard-shortcuts'
import { useDialog } from './dialog-provider'
import { useToast } from '@/hooks/use-toast'

interface KeyboardShortcutsContextValue {
  shortcuts: KeyboardShortcut[]
}

const KeyboardShortcutsContext = createContext<KeyboardShortcutsContextValue | null>(null)

export function KeyboardShortcutsProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { openCreateProjectDialog } = useDialog()
  const { toast } = useToast()

  const shortcuts: KeyboardShortcut[] = [
    // Navigation
    {
      key: 'p',
      ctrl: true,
      description: 'Go to Projects',
      action: () => router.push('/projects'),
    },
    {
      key: ',',
      ctrl: true,
      description: 'Open Settings',
      action: () => router.push('/settings'),
    },

    // Actions
    {
      key: 'n',
      ctrl: true,
      description: 'New Project',
      action: () => openCreateProjectDialog(),
    },
    {
      key: 'n',
      ctrl: true,
      shift: true,
      description: 'New Feature Plan',
      action: () => {
        toast({
          title: 'Create Feature Plan',
          description: 'Please open a project first to create a feature plan',
        })
      },
    },

    // Help
    {
      key: '?',
      shift: true,
      description: 'Show Keyboard Shortcuts',
      action: () => {
        toast({
          title: 'Keyboard Shortcuts',
          description: 'Press Ctrl+K to view all shortcuts',
        })
      },
    },
  ]

  useKeyboardShortcuts(shortcuts, true)

  return (
    <KeyboardShortcutsContext.Provider value={{ shortcuts }}>
      {children}
    </KeyboardShortcutsContext.Provider>
  )
}

export function useKeyboardShortcutsContext() {
  const context = useContext(KeyboardShortcutsContext)
  if (!context) {
    throw new Error(
      'useKeyboardShortcutsContext must be used within KeyboardShortcutsProvider'
    )
  }
  return context
}
