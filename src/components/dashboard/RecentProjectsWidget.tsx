'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FolderOpen, ExternalLink, Folder } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/utils/date'
import { EmptyState } from '@/components/ui/empty-state'

interface RecentProject {
  id: string
  name: string
  rootPath: string
  lastAccessed: Date
}

interface RecentProjectsWidgetProps {
  projects: RecentProject[]
}

export function RecentProjectsWidget({ projects }: RecentProjectsWidgetProps) {
  const router = useRouter()

  const handleOpenProject = (projectId: string) => {
    router.push(`/projects/${projectId}`)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Folder className="h-5 w-5" />
          <CardTitle>Recent Projects</CardTitle>
        </div>
        <CardDescription>Quickly access your recently used projects</CardDescription>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No recent projects"
            description="Create a project to get started"
          />
        ) : (
          <div className="space-y-2">
            {projects.map((project) => (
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
        )}
      </CardContent>
    </Card>
  )
}
