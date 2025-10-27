'use client'

import { useMemo } from 'react'
import type { ProjectContextFile } from '@/lib/repositories/project.repository'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { FileText, Code } from 'lucide-react'

interface FilePreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  file: ProjectContextFile
}

export function FilePreviewDialog({
  open,
  onOpenChange,
  file,
}: FilePreviewDialogProps) {
  const fileExtension = useMemo(() => {
    const parts = file.filePath.split('.')
    return parts.length > 1 ? parts[parts.length - 1] : ''
  }, [file.filePath])

  const isTextFile = useMemo(() => {
    const textExtensions = [
      'txt', 'md', 'json', 'js', 'jsx', 'ts', 'tsx', 'css', 'scss', 'html',
      'xml', 'yml', 'yaml', 'env', 'gitignore', 'sh', 'bash', 'py', 'java',
      'c', 'cpp', 'h', 'hpp', 'go', 'rs', 'rb', 'php', 'sql', 'log',
    ]
    return !fileExtension || textExtensions.includes(fileExtension)
  }, [fileExtension])

  const fileSize = useMemo(() => {
    if (!file.content) return '0 KB'
    const bytes = file.content.length
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }, [file.content])

  const lineCount = useMemo(() => {
    if (!file.content) return 0
    return file.content.split('\n').length
  }, [file.content])

  const getLanguageLabel = () => {
    const languageMap: Record<string, string> = {
      js: 'JavaScript',
      jsx: 'JavaScript React',
      ts: 'TypeScript',
      tsx: 'TypeScript React',
      json: 'JSON',
      md: 'Markdown',
      css: 'CSS',
      scss: 'SCSS',
      html: 'HTML',
      xml: 'XML',
      yml: 'YAML',
      yaml: 'YAML',
      sh: 'Shell',
      bash: 'Bash',
      py: 'Python',
      java: 'Java',
      go: 'Go',
      rs: 'Rust',
      rb: 'Ruby',
      php: 'PHP',
      sql: 'SQL',
    }
    if (!fileExtension) return 'Text'
    return languageMap[fileExtension] || fileExtension.toUpperCase()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {file.filePath}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-3">
            <Badge variant="outline">{getLanguageLabel()}</Badge>
            <span>{fileSize}</span>
            <span>{lineCount.toLocaleString()} lines</span>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[500px] border rounded-lg">
          {file.content ? (
            isTextFile ? (
              <pre className="p-4 text-sm font-mono">
                <code>{file.content}</code>
              </pre>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Code className="mx-auto h-12 w-12 mb-2 opacity-50" />
                <p>Binary file - preview not available</p>
              </div>
            )
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 mb-2 opacity-50" />
              <p>No content available</p>
            </div>
          )}
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
