'use client'

import { useState, useEffect } from 'react'
import { X, FileText, Loader2, AlertCircle } from 'lucide-react'
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vs2015 } from 'react-syntax-highlighter/dist/esm/styles/hljs'

// Register common languages
import typescript from 'react-syntax-highlighter/dist/esm/languages/hljs/typescript'
import javascript from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript'
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python'
import java from 'react-syntax-highlighter/dist/esm/languages/hljs/java'
import cpp from 'react-syntax-highlighter/dist/esm/languages/hljs/cpp'
import csharp from 'react-syntax-highlighter/dist/esm/languages/hljs/csharp'
import go from 'react-syntax-highlighter/dist/esm/languages/hljs/go'
import rust from 'react-syntax-highlighter/dist/esm/languages/hljs/rust'
import ruby from 'react-syntax-highlighter/dist/esm/languages/hljs/ruby'
import php from 'react-syntax-highlighter/dist/esm/languages/hljs/php'
import swift from 'react-syntax-highlighter/dist/esm/languages/hljs/swift'
import kotlin from 'react-syntax-highlighter/dist/esm/languages/hljs/kotlin'
import scala from 'react-syntax-highlighter/dist/esm/languages/hljs/scala'
import html from 'react-syntax-highlighter/dist/esm/languages/hljs/xml'
import css from 'react-syntax-highlighter/dist/esm/languages/hljs/css'
import json from 'react-syntax-highlighter/dist/esm/languages/hljs/json'
import yaml from 'react-syntax-highlighter/dist/esm/languages/hljs/yaml'
import markdown from 'react-syntax-highlighter/dist/esm/languages/hljs/markdown'
import sql from 'react-syntax-highlighter/dist/esm/languages/hljs/sql'
import bash from 'react-syntax-highlighter/dist/esm/languages/hljs/bash'
import dockerfile from 'react-syntax-highlighter/dist/esm/languages/hljs/dockerfile'
import plaintext from 'react-syntax-highlighter/dist/esm/languages/hljs/plaintext'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'

// Register languages with SyntaxHighlighter
SyntaxHighlighter.registerLanguage('typescript', typescript)
SyntaxHighlighter.registerLanguage('javascript', javascript)
SyntaxHighlighter.registerLanguage('python', python)
SyntaxHighlighter.registerLanguage('java', java)
SyntaxHighlighter.registerLanguage('cpp', cpp)
SyntaxHighlighter.registerLanguage('c', cpp)
SyntaxHighlighter.registerLanguage('csharp', csharp)
SyntaxHighlighter.registerLanguage('go', go)
SyntaxHighlighter.registerLanguage('rust', rust)
SyntaxHighlighter.registerLanguage('ruby', ruby)
SyntaxHighlighter.registerLanguage('php', php)
SyntaxHighlighter.registerLanguage('swift', swift)
SyntaxHighlighter.registerLanguage('kotlin', kotlin)
SyntaxHighlighter.registerLanguage('scala', scala)
SyntaxHighlighter.registerLanguage('html', html)
SyntaxHighlighter.registerLanguage('xml', html)
SyntaxHighlighter.registerLanguage('css', css)
SyntaxHighlighter.registerLanguage('scss', css)
SyntaxHighlighter.registerLanguage('sass', css)
SyntaxHighlighter.registerLanguage('json', json)
SyntaxHighlighter.registerLanguage('yaml', yaml)
SyntaxHighlighter.registerLanguage('yml', yaml)
SyntaxHighlighter.registerLanguage('markdown', markdown)
SyntaxHighlighter.registerLanguage('sql', sql)
SyntaxHighlighter.registerLanguage('bash', bash)
SyntaxHighlighter.registerLanguage('sh', bash)
SyntaxHighlighter.registerLanguage('dockerfile', dockerfile)
SyntaxHighlighter.registerLanguage('plaintext', plaintext)

interface FilePreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filePath: string
  absolutePath?: string | null
  projectPath: string
}

// Map file extensions to language names for syntax highlighting
const getLanguageFromPath = (filePath: string): string => {
  const ext = filePath.split('.').pop()?.toLowerCase()
  const languageMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    cs: 'csharp',
    go: 'go',
    rs: 'rust',
    rb: 'ruby',
    php: 'php',
    swift: 'swift',
    kt: 'kotlin',
    scala: 'scala',
    html: 'html',
    css: 'css',
    scss: 'scss',
    sass: 'sass',
    json: 'json',
    xml: 'xml',
    yaml: 'yaml',
    yml: 'yaml',
    md: 'markdown',
    sql: 'sql',
    sh: 'bash',
    bash: 'bash',
  }
  return languageMap[ext || ''] || 'plaintext'
}

export function FilePreviewDialog({
  open,
  onOpenChange,
  filePath,
  absolutePath,
  projectPath,
}: FilePreviewDialogProps) {
  const [content, setContent] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fileStats, setFileStats] = useState<{ lines: number; size: string } | null>(null)

  useEffect(() => {
    if (open && projectPath && filePath) {
      loadFileContent()
    } else if (open) {
      // Dialog is open but required props are missing
      setError('File path information is not available')
      setIsLoading(false)
    }

    if (!open) {
      // Reset state when dialog closes
      setContent('')
      setError(null)
      setFileStats(null)
    }
  }, [open, absolutePath, filePath])

  const loadFileContent = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Validate required props
      if (!projectPath) {
        throw new Error('Missing projectPath')
      }
      if (!filePath) {
        throw new Error('Missing filePath')
      }

      // Construct full path - use absolutePath if available, otherwise construct from projectPath + filePath
      let fullPath: string
      if (absolutePath) {
        fullPath = absolutePath.startsWith(projectPath)
          ? absolutePath
          : `${projectPath}/${filePath}`
      } else {
        // Fallback: construct absolute path from projectPath and filePath
        fullPath = filePath.startsWith(projectPath)
          ? filePath
          : `${projectPath}/${filePath}`
      }

      // Read file content
      const fileContent = await window.electron.fs.readFile(fullPath)
      setContent(fileContent)

      // Calculate stats
      const lines = fileContent.split('\n').length
      const sizeInBytes = new Blob([fileContent]).size
      const sizeFormatted = formatFileSize(sizeInBytes)
      setFileStats({ lines, size: sizeFormatted })
    } catch (err) {
      console.error('Error loading file:', err)
      setError(err instanceof Error ? err.message : 'Failed to load file')
    } finally {
      setIsLoading(false)
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const language = getLanguageFromPath(filePath)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            File Preview
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 flex-wrap">
            <code className="text-sm font-mono">{filePath}</code>
            {fileStats && (
              <>
                <Badge variant="secondary">{fileStats.lines} lines</Badge>
                <Badge variant="secondary">{fileStats.size}</Badge>
                <Badge variant="secondary">{language}</Badge>
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-4">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <p className="text-lg font-semibold mb-2">Failed to load file</p>
              <p className="text-sm text-muted-foreground mb-4">{error}</p>
              <Button onClick={loadFileContent}>Retry</Button>
            </div>
          ) : (
            <ScrollArea className="h-full rounded-md border">
              <SyntaxHighlighter
                language={language}
                style={vs2015}
                showLineNumbers
                wrapLines
                lineNumberStyle={{
                  minWidth: '3em',
                  paddingRight: '1em',
                  textAlign: 'right',
                  userSelect: 'none',
                  opacity: 0.5,
                }}
                customStyle={{
                  margin: 0,
                  padding: '1rem',
                  fontSize: '0.875rem',
                  background: 'transparent',
                }}
              >
                {content}
              </SyntaxHighlighter>
            </ScrollArea>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
