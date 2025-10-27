'use client'

import { useState, useCallback, DragEvent } from 'react'
import { cn } from '@/lib/utils'
import { Upload, File, X } from 'lucide-react'
import { Button } from './button'
import { Badge } from './badge'

interface FileDropZoneProps {
  onFilesSelected: (files: string[]) => void
  accept?: string[]
  multiple?: boolean
  maxFiles?: number
  disabled?: boolean
  className?: string
}

export function FileDropZone({
  onFilesSelected,
  accept = [],
  multiple = true,
  maxFiles = 10,
  disabled = false,
  className,
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      if (!disabled) {
        setIsDragging(true)
      }
    },
    [disabled]
  )

  const handleDragLeave = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
    },
    []
  )

  const handleDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      if (disabled) return

      const items = Array.from(e.dataTransfer.items)
      const files: string[] = []

      // Process dropped items
      for (const item of items) {
        if (item.kind === 'file') {
          const entry = item.webkitGetAsEntry()
          if (entry) {
            if (entry.isFile) {
              const filePath = (entry as any).fullPath || entry.name
              if (filePath) {
                files.push(filePath)
              }
            } else if (entry.isDirectory) {
              // For directories, we would need to use the electron file system API
              // to get all files in the directory
              console.warn('Directory dropping not yet implemented')
            }
          }
        }
      }

      // Filter by accepted file types if specified
      let validFiles = files
      if (accept.length > 0) {
        validFiles = files.filter((file) =>
          accept.some((ext) => file.toLowerCase().endsWith(ext.toLowerCase()))
        )
      }

      // Limit number of files
      if (maxFiles) {
        validFiles = validFiles.slice(0, maxFiles)
      }

      if (validFiles.length > 0) {
        const newFiles = multiple
          ? [...selectedFiles, ...validFiles].slice(0, maxFiles)
          : validFiles[0] ? [validFiles[0]] : []

        setSelectedFiles(newFiles)
        onFilesSelected(newFiles)
      }
    },
    [disabled, accept, maxFiles, multiple, selectedFiles, onFilesSelected]
  )

  const handleBrowse = async () => {
    try {
      // Use electron dialog to select files
      const result = await window.electron.dialog.selectFile()
      if (result) {
        const newFiles = multiple
          ? [...selectedFiles, result].slice(0, maxFiles)
          : [result]

        setSelectedFiles(newFiles)
        onFilesSelected(newFiles)
      }
    } catch (error) {
      console.error('Failed to select file:', error)
    }
  }

  const handleRemoveFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
    onFilesSelected(newFiles)
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center transition-colors',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              'rounded-full p-4',
              isDragging ? 'bg-primary/10' : 'bg-muted'
            )}
          >
            <Upload
              className={cn(
                'h-8 w-8',
                isDragging ? 'text-primary' : 'text-muted-foreground'
              )}
            />
          </div>

          <div>
            <p className="text-lg font-semibold mb-1">
              Drop files here
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              {multiple
                ? `Drag and drop up to ${maxFiles} files, or click to browse`
                : 'Drag and drop a file, or click to browse'}
            </p>

            {accept.length > 0 && (
              <p className="text-xs text-muted-foreground mb-4">
                Accepted file types: {accept.join(', ')}
              </p>
            )}

            <Button
              type="button"
              variant="secondary"
              onClick={handleBrowse}
              disabled={disabled}
            >
              Browse Files
            </Button>
          </div>
        </div>
      </div>

      {/* Selected Files List */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">
            Selected Files ({selectedFiles.length}/{maxFiles})
          </p>
          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <File className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm truncate">{file}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveFile(index)}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
