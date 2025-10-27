'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

interface DialogContextType {
  createProjectDialogOpen: boolean
  setCreateProjectDialogOpen: (open: boolean) => void
  openCreateProjectDialog: () => void
  closeCreateProjectDialog: () => void
}

const DialogContext = createContext<DialogContextType | undefined>(undefined)

export function DialogProvider({ children }: { children: ReactNode }) {
  const [createProjectDialogOpen, setCreateProjectDialogOpen] = useState(false)

  const openCreateProjectDialog = () => setCreateProjectDialogOpen(true)
  const closeCreateProjectDialog = () => setCreateProjectDialogOpen(false)

  return (
    <DialogContext.Provider
      value={{
        createProjectDialogOpen,
        setCreateProjectDialogOpen,
        openCreateProjectDialog,
        closeCreateProjectDialog,
      }}
    >
      {children}
    </DialogContext.Provider>
  )
}

export function useDialog() {
  const context = useContext(DialogContext)
  if (context === undefined) {
    throw new Error('useDialog must be used within a DialogProvider')
  }
  return context
}
