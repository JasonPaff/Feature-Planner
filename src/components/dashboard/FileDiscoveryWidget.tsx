'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileSearch, File } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

interface FileDiscoveryWidgetProps {
  totalFiles: number
  priorityDistribution: {
    critical: number
    high: number
    medium: number
    low: number
  }
  roleDistribution: Record<string, number>
}

export function FileDiscoveryWidget({
  totalFiles,
  priorityDistribution,
  roleDistribution,
}: FileDiscoveryWidgetProps) {
  const topRoles = Object.entries(roleDistribution)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  if (totalFiles === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileSearch className="h-5 w-5" />
            <CardTitle>File Discovery Insights</CardTitle>
          </div>
          <CardDescription>Discovered files statistics and breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={File}
            title="No files discovered yet"
            description="Run file discovery to see insights"
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileSearch className="h-5 w-5" />
          <CardTitle>File Discovery Insights</CardTitle>
        </div>
        <CardDescription>Discovered files statistics and breakdown</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Total Files Discovered</p>
          <p className="text-3xl font-bold">{totalFiles.toLocaleString()}</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">By Priority</p>
          <div className="grid grid-cols-2 gap-2">
            {priorityDistribution.critical > 0 && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                <span className="text-sm">Critical</span>
                <Badge variant="destructive">{priorityDistribution.critical}</Badge>
              </div>
            )}
            {priorityDistribution.high > 0 && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <span className="text-sm">High</span>
                <Badge className="bg-orange-500">{priorityDistribution.high}</Badge>
              </div>
            )}
            {priorityDistribution.medium > 0 && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <span className="text-sm">Medium</span>
                <Badge className="bg-blue-500">{priorityDistribution.medium}</Badge>
              </div>
            )}
            {priorityDistribution.low > 0 && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-gray-500/10 border border-gray-500/20">
                <span className="text-sm">Low</span>
                <Badge variant="secondary">{priorityDistribution.low}</Badge>
              </div>
            )}
          </div>
        </div>

        {topRoles.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <p className="text-sm font-medium">Common File Roles</p>
            <div className="space-y-1">
              {topRoles.map(([role, count]) => (
                <div key={role} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground truncate">{role}</span>
                  <Badge variant="outline">{count}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
