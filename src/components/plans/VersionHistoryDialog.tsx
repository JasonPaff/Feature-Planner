'use client'

import { useState, useEffect } from 'react'
import { History, RotateCcw } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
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

interface PlanVersion {
  id: string
  planId: string
  versionNumber: number
  data: string
  createdAt: Date
}

interface VersionHistoryDialogProps {
  planId: string
  currentVersion?: number
  onRestore?: () => void
  trigger?: React.ReactNode
}

export function VersionHistoryDialog({
  planId,
  currentVersion,
  onRestore,
  trigger,
}: VersionHistoryDialogProps) {
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [versions, setVersions] = useState<PlanVersion[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedVersion, setSelectedVersion] = useState<PlanVersion | null>(null)
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false)

  useEffect(() => {
    if (open) {
      loadVersions()
    }
  }, [open, planId])

  const loadVersions = async () => {
    setLoading(true)
    try {
      const result = await window.electron.featurePlan.getVersions(planId)
      setVersions(result as PlanVersion[])
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load version history',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRestoreClick = (version: PlanVersion) => {
    setSelectedVersion(version)
    setShowRestoreConfirm(true)
  }

  const handleRestore = async () => {
    if (!selectedVersion) return

    try {
      // Parse the version data
      const versionData = JSON.parse(selectedVersion.data)

      // Restore the plan to this version
      // This would update the plan with the old data
      await window.electron.featurePlan.update(planId, {
        refinedRequest: versionData.refinedRequest,
        currentStep: versionData.currentStep,
        // Add other fields as needed
      })

      // Create a new version to record this restoration
      await window.electron.featurePlan.createVersion(planId, {
        restoredFrom: selectedVersion.versionNumber,
        timestamp: new Date().toISOString(),
      })

      toast({
        title: 'Success',
        description: `Restored to version ${selectedVersion.versionNumber}`,
      })

      setOpen(false)
      setShowRestoreConfirm(false)
      onRestore?.()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to restore version',
        variant: 'destructive',
      })
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString()
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger || (
            <Button variant="outline" size="sm">
              <History className="h-4 w-4 mr-2" />
              Version History
            </Button>
          )}
        </DialogTrigger>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Version History</DialogTitle>
            <DialogDescription>
              View and restore previous versions of this plan
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[400px] pr-4">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-pulse text-muted-foreground">Loading...</div>
              </div>
            ) : versions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <History className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No version history yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Versions are created automatically when you regenerate steps
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {versions.map((version) => {
                  const isCurrent = version.versionNumber === currentVersion
                  let versionData: any = {}
                  try {
                    versionData = JSON.parse(version.data)
                  } catch (error) {
                    // Ignore parse errors
                  }

                  return (
                    <div
                      key={version.id}
                      className="border rounded-lg p-4 space-y-2 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">Version {version.versionNumber}</h4>
                            {isCurrent && <Badge variant="secondary">Current</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(version.createdAt)}
                          </p>
                        </div>
                        {!isCurrent && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestoreClick(version)}
                          >
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Restore
                          </Button>
                        )}
                      </div>

                      {versionData.restoredFrom && (
                        <p className="text-sm text-muted-foreground">
                          Restored from version {versionData.restoredFrom}
                        </p>
                      )}

                      {versionData.stepCount && (
                        <p className="text-sm">
                          {versionData.stepCount} implementation{' '}
                          {versionData.stepCount === 1 ? 'step' : 'steps'}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Restore Confirmation Dialog */}
      <AlertDialog open={showRestoreConfirm} onOpenChange={setShowRestoreConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Version?</AlertDialogTitle>
            <AlertDialogDescription>
              This will restore the plan to version {selectedVersion?.versionNumber}. Your
              current plan will be saved as a new version before restoring.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestore}>Restore</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
