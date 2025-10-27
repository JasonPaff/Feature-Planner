'use client'

import { ErrorBoundary } from '@/components/error-boundary'
import { Sidebar } from './sidebar'
import { Toaster } from '@/components/ui/toaster'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <ErrorBoundary>{children}</ErrorBoundary>
      </main>
      <Toaster />
    </div>
  )
}
