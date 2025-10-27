import * as fs from 'fs/promises'
import * as path from 'path'

export interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
}

export interface ScanOptions {
  maxDepth?: number
  excludePatterns?: string[]
  includePatterns?: string[]
}

export class FileSystemService {
  private defaultExcludePatterns = [
    'node_modules',
    '.git',
    'dist',
    'build',
    '.next',
    'out',
    'coverage',
    '.vscode',
    '.idea',
    '__pycache__',
    '*.pyc',
    '.DS_Store',
    'Thumbs.db',
  ]

  async scanDirectory(
    dirPath: string,
    options: ScanOptions = {}
  ): Promise<FileNode[]> {
    const {
      maxDepth = 10,
      excludePatterns = this.defaultExcludePatterns,
    } = options

    return this.scanDirRecursive(dirPath, excludePatterns, 0, maxDepth)
  }

  private async scanDirRecursive(
    dirPath: string,
    excludePatterns: string[],
    currentDepth: number,
    maxDepth: number
  ): Promise<FileNode[]> {
    if (currentDepth >= maxDepth) {
      return []
    }

    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true })
      const nodes: FileNode[] = []

      for (const entry of entries) {
        // Check if should exclude
        if (this.shouldExclude(entry.name, excludePatterns)) {
          continue
        }

        const fullPath = path.join(dirPath, entry.name)

        if (entry.isDirectory()) {
          const children = await this.scanDirRecursive(
            fullPath,
            excludePatterns,
            currentDepth + 1,
            maxDepth
          )

          nodes.push({
            name: entry.name,
            path: fullPath,
            type: 'directory',
            children,
          })
        } else if (entry.isFile()) {
          nodes.push({
            name: entry.name,
            path: fullPath,
            type: 'file',
          })
        }
      }

      return nodes
    } catch (error) {
      console.error(`Error scanning directory ${dirPath}:`, error)
      return []
    }
  }

  private shouldExclude(name: string, excludePatterns: string[]): boolean {
    for (const pattern of excludePatterns) {
      if (pattern.includes('*')) {
        // Simple wildcard matching
        const regex = new RegExp(
          '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
        )
        if (regex.test(name)) {
          return true
        }
      } else if (name === pattern) {
        return true
      }
    }
    return false
  }

  async readFile(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf-8')
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    await fs.writeFile(filePath, content, 'utf-8')
  }

  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath)
      return true
    } catch {
      return false
    }
  }

  async getFileStats(filePath: string) {
    const stats = await fs.stat(filePath)
    return {
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory(),
      size: stats.size,
      mtime: stats.mtime,
      ctime: stats.ctime,
    }
  }

  async getAllFilesFlat(
    dirPath: string,
    options: ScanOptions = {}
  ): Promise<string[]> {
    const tree = await this.scanDirectory(dirPath, options)
    const files: string[] = []

    const extractFiles = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.type === 'file') {
          files.push(node.path)
        } else if (node.children) {
          extractFiles(node.children)
        }
      }
    }

    extractFiles(tree)
    return files
  }
}
