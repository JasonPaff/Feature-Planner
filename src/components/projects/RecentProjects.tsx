'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useProjectStore } from '@/stores/project-store'
import { usePreferences } from '@/hooks/use-preferences'
import { PreferenceKey } from '@/lib/db/schema'
import { Clock, FolderOpen, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/utils/date'

interface RecentProject {
  id: string
  name: string
  rootPath: string
  lastAccessed: Date
}

export function RecentProjects() {
  const router = useRouter()
  const { projects } = useProjectStore()
  const { getPreference } = usePreferences()
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([])
  const [limit, setLimit] = useState(5)

  useEffect(() => {
    loadRecentProjects()
  }, [projects])

  const loadRecentProjects = async () => {
    try {
      // Get limit from preferences
      const prefLimit = await getPreference(PreferenceKey.RECENT_PROJECTS_LIMIT, 5)
      setLimit(prefLimit)

      // Get recent projects from local storage
      const recentStr = localStorage.getItem('recentProjects')
      if (recentStr) {
        const recent: RecentProject[] = JSON.parse(recentStr)
        // Filter to only include projects that still exist
        const validRecent = recent
          .filter((r) => projects.some((p) => p.id === r.id))
          .map((r) => ({
            ...r,
            lastAccessed: new Date(r.lastAccessed),
          }))
          .slice(0, prefLimit)

        setRecentProjects(validRecent)
      }
    } catch (error) {
      console.error('Failed to load recent projects:', error)
    }
  }

  const handleOpenProject = (projectId: string) => {
    // Update recent projects
    updateRecentProjects(projectId)
    router.push(`/projects/${projectId}`)
  }

  const updateRecentProjects = (projectId: string) => {
    try {
      const project = projects.find((p) => p.id === projectId)
      if (!project) return

      const recentStr = localStorage.getItem('recentProjects')
      let recent: RecentProject[] = recentStr ? JSON.parse(recentStr) : []

      // Remove if already exists
      recent = recent.filter((r) => r.id !== projectId)

      // Add to front
      recent.unshift({
        id: project.id,
        name: project.name,
        rootPath: project.rootPath,
        lastAccessed: new Date(),
      })

      // Keep only the limit
      recent = recent.slice(0, limit)

      localStorage.setItem('recentProjects', JSON.stringify(recent))
      setRecentProjects(recent)
    } catch (error) {
      console.error('Failed to update recent projects:', error)
    }
  }

  if (recentProjects.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          <CardTitle>Recent Projects</CardTitle>
        </div>
        <CardDescription>Quickly access your recently used projects</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {recentProjects.map((project) => (
            <button
              key={project.id}
              onClick={() => handleOpenProject(project.id)}
              className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <FolderOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{project.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{project.rootPath}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge variant="secondary" className="text-xs">
                  {formatDistanceToNow(project.lastAccessed, { addSuffix: true })}
                </Badge>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Helper function to record project access
export function recordProjectAccess(projectId: string, projectName: string, rootPath: string) {
  try {
    const recentStr = localStorage.getItem('recentProjects')
    let recent: RecentProject[] = recentStr ? JSON.parse(recentStr) : []

    // Remove if already exists
    recent = recent.filter((r) => r.id !== projectId)

    // Add to front
    recent.unshift({
      id: projectId,
      name: projectName,
      rootPath,
      lastAccessed: new Date(),
    })

    // Keep only top 15 (more than UI shows, for buffer)
    recent = recent.slice(0, 15)

    localStorage.setItem('recentProjects', JSON.stringify(recent))
  } catch (error) {
    console.error('Failed to record project access:', error)
  }
}
