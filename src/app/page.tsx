'use client'

import { useEffect, useState } from 'react'
import { useDashboard } from '@/hooks/use-dashboard'
import { StatsOverview } from '@/components/dashboard/StatsOverview'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { RecentProjectsWidget } from '@/components/dashboard/RecentProjectsWidget'
import { RecentPlansWidget } from '@/components/dashboard/RecentPlansWidget'
import { PlanStatusChart } from '@/components/dashboard/PlanStatusChart'
import { ImplementationProgressChart } from '@/components/dashboard/ImplementationProgressChart'
import { UsageTrackingWidget } from '@/components/dashboard/UsageTrackingWidget'
import { FileDiscoveryWidget } from '@/components/dashboard/FileDiscoveryWidget'
import { Card, CardContent } from '@/components/ui/card'

interface RecentProject {
  id: string
  name: string
  rootPath: string
  lastAccessed: Date
}

export default function Home() {
  const { data, loading, error } = useDashboard()
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([])

  // Load recent projects from localStorage
  useEffect(() => {
    try {
      const recentStr = localStorage.getItem('recentProjects')
      if (recentStr) {
        const recent: RecentProject[] = JSON.parse(recentStr)
        const validRecent = recent
          .map((r) => ({
            ...r,
            lastAccessed: new Date(r.lastAccessed),
          }))
          .slice(0, 5)
        setRecentProjects(validRecent)
      }
    } catch (error) {
      console.error('Failed to load recent projects:', error)
    }
  }, [])

  if (error) {
    return (
      <div className="container mx-auto p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="border-destructive">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-destructive mb-2">Error Loading Dashboard</h2>
              <p className="text-sm text-muted-foreground">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-lg text-muted-foreground">
            Your AI-powered feature planning workspace
          </p>
        </div>

        {/* Stats Overview */}
        <StatsOverview
          stats={data?.stats || { totalProjects: 0, totalPlans: 0, activePlans: 0, completionRate: 0 }}
          loading={loading}
        />

        {/* Quick Actions & Recent Activity Row */}
        <div className="grid gap-6 md:grid-cols-3">
          <QuickActions />
          <div className="md:col-span-2">
            <RecentPlansWidget plans={data?.recentPlans || []} />
          </div>
        </div>

        {/* Recent Projects */}
        <RecentProjectsWidget projects={recentProjects} />

        {/* Charts Row */}
        <div className="grid gap-6 md:grid-cols-2">
          <PlanStatusChart
            distribution={data?.planStatusDistribution || { step1: 0, step2: 0, step3: 0, completed: 0 }}
          />
          <ImplementationProgressChart
            distribution={data?.complexityDistribution || { low: 0, medium: 0, high: 0, unknown: 0 }}
          />
        </div>

        {/* Analytics Row */}
        <div className="grid gap-6 md:grid-cols-2">
          <UsageTrackingWidget summary={data?.usageStatsSummary || null} />
          <FileDiscoveryWidget
            totalFiles={data?.totalFiles || 0}
            priorityDistribution={data?.priorityDistribution || { critical: 0, high: 0, medium: 0, low: 0 }}
            roleDistribution={data?.fileRoleDistribution || {}}
          />
        </div>
      </div>
    </div>
  )
}
