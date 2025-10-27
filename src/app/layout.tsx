import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/providers/theme-provider'
import { DialogProvider } from '@/providers/dialog-provider'
import { KeyboardShortcutsProvider } from '@/providers/keyboard-shortcuts-provider'
import { AppShell } from '@/components/layout/app-shell'
import { Toaster } from '@/components/ui/toaster'
import { CommandPalette } from '@/components/ui/command-palette'
import { KeyboardShortcutsDialog } from '@/components/ui/keyboard-shortcuts-dialog'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Feature Planning Assistant',
  description: 'AI-powered feature planning for software development',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider defaultTheme="system" storageKey="feature-planner-theme">
          <DialogProvider>
            <KeyboardShortcutsProvider>
              <AppShell>{children}</AppShell>
              <Toaster />
              <CommandPalette />
              <KeyboardShortcutsDialog />
            </KeyboardShortcutsProvider>
          </DialogProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
