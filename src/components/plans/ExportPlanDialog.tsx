'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'

interface ExportPlanDialogProps {
  planId: string
  planName: string
  trigger?: React.ReactNode
}

export function ExportPlanDialog({ planId, planName, trigger }: ExportPlanDialogProps) {
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [format, setFormat] = useState<'markdown' | 'json' | 'text'>('markdown')
  const [fileName, setFileName] = useState(
    `${planName.toLowerCase().replace(/\s+/g, '-')}-plan`
  )
  const [includeOptions, setIncludeOptions] = useState({
    featureRequest: true,
    discoveredFiles: true,
    implementationSteps: true,
    successCriteria: true,
    dependencies: true,
  })
  const [isExporting, setIsExporting] = useState(false)

  const getFileExtension = () => {
    switch (format) {
      case 'markdown':
        return '.md'
      case 'json':
        return '.json'
      case 'text':
        return '.txt'
      default:
        return '.md'
    }
  }

  const handleExport = async () => {
    try {
      setIsExporting(true)

      // Get save location from user
      const outputPath = await window.electron.dialog.saveFile(
        `${fileName}${getFileExtension()}`
      )

      if (!outputPath) {
        // User cancelled
        return
      }

      // Export the plan
      await window.electron.export.exportPlan(planId, format, outputPath)

      toast({
        title: 'Success',
        description: `Plan exported to ${outputPath}`,
      })

      setOpen(false)
    } catch (error) {
      console.error('Error exporting plan:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to export plan',
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Export Implementation Plan</DialogTitle>
          <DialogDescription>
            Export your feature plan to share or save for later
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label>Format</Label>
            <RadioGroup value={format} onValueChange={(value: any) => setFormat(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="markdown" id="markdown" />
                <Label htmlFor="markdown" className="font-normal cursor-pointer">
                  Markdown (.md) - Best for documentation
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="font-normal cursor-pointer">
                  JSON (.json) - Structured data format
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="text" id="text" />
                <Label htmlFor="text" className="font-normal cursor-pointer">
                  Plain Text (.txt) - Simple text file
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Include Options */}
          <div className="space-y-3">
            <Label>Include</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="featureRequest"
                  checked={includeOptions.featureRequest}
                  onCheckedChange={(checked) =>
                    setIncludeOptions((prev) => ({
                      ...prev,
                      featureRequest: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="featureRequest" className="font-normal cursor-pointer">
                  Feature request
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="discoveredFiles"
                  checked={includeOptions.discoveredFiles}
                  onCheckedChange={(checked) =>
                    setIncludeOptions((prev) => ({
                      ...prev,
                      discoveredFiles: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="discoveredFiles" className="font-normal cursor-pointer">
                  Discovered files
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="implementationSteps"
                  checked={includeOptions.implementationSteps}
                  onCheckedChange={(checked) =>
                    setIncludeOptions((prev) => ({
                      ...prev,
                      implementationSteps: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="implementationSteps"
                  className="font-normal cursor-pointer"
                >
                  Implementation steps
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="successCriteria"
                  checked={includeOptions.successCriteria}
                  onCheckedChange={(checked) =>
                    setIncludeOptions((prev) => ({
                      ...prev,
                      successCriteria: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="successCriteria" className="font-normal cursor-pointer">
                  Success criteria
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="dependencies"
                  checked={includeOptions.dependencies}
                  onCheckedChange={(checked) =>
                    setIncludeOptions((prev) => ({
                      ...prev,
                      dependencies: checked as boolean,
                    }))
                  }
                />
                <Label htmlFor="dependencies" className="font-normal cursor-pointer">
                  Dependencies
                </Label>
              </div>
            </div>
          </div>

          {/* File Name */}
          <div className="space-y-2">
            <Label htmlFor="fileName">File Name</Label>
            <div className="flex items-center gap-2">
              <Input
                id="fileName"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="my-feature-plan"
              />
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {getFileExtension()}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isExporting}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
