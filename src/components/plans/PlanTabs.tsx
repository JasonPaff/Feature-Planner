'use client'

import { X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { PlanTab } from '@/hooks/use-plan-tabs'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useState } from 'react'

interface PlanTabsProps {
  tabs: PlanTab[]
  activeTabId: string | null
  onTabClick: (tabId: string) => void
  onTabClose: (tabId: string) => void
  onNewPlan?: () => void
}

export function PlanTabs({
  tabs,
  activeTabId,
  onTabClick,
  onTabClose,
  onNewPlan,
}: PlanTabsProps) {
  const [closingTab, setClosingTab] = useState<PlanTab | null>(null)

  const handleTabClose = (e: React.MouseEvent, tab: PlanTab) => {
    e.stopPropagation()

    if (tab.hasUnsavedChanges) {
      setClosingTab(tab)
    } else {
      onTabClose(tab.id)
    }
  }

  const confirmClose = () => {
    if (closingTab) {
      onTabClose(closingTab.id)
      setClosingTab(null)
    }
  }

  if (tabs.length === 0) {
    return null
  }

  return (
    <>
      <div className="border-b">
        <div className="flex items-center gap-2 px-4">
          <ScrollArea className="flex-1">
            <div className="flex items-center gap-1 py-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabClick(tab.id)}
                  className={cn(
                    'group relative flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-md transition-colors',
                    'hover:bg-accent',
                    activeTabId === tab.id
                      ? 'bg-background border-t border-x'
                      : 'bg-muted/50 text-muted-foreground'
                  )}
                >
                  <span className="max-w-[150px] truncate">
                    {tab.planName}
                    {tab.hasUnsavedChanges && (
                      <span className="ml-1 text-orange-500">•</span>
                    )}
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => handleTabClose(e, tab)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleTabClose(e as any, tab)
                      }
                    }}
                    className={cn(
                      'ml-1 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 cursor-pointer',
                      'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
                    )}
                  >
                    <X className="h-3 w-3" />
                    <span className="sr-only">Close tab</span>
                  </span>
                </button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          {onNewPlan && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onNewPlan}
              className="h-8 w-8 p-0 rounded-full"
            >
              <Plus className="h-4 w-4" />
              <span className="sr-only">New plan</span>
            </Button>
          )}
        </div>
      </div>

      {/* Unsaved Changes Confirmation Dialog */}
      <AlertDialog open={!!closingTab} onOpenChange={() => setClosingTab(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes in "{closingTab?.planName}". Are you sure you want to
              close this tab? Your changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmClose} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Close Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
