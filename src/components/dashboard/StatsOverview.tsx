'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { FolderOpen, FileText, CheckCircle2, TrendingUp } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

interface StatsOverviewProps {
  stats: {
    totalProjects: number
    totalPlans: number
    activePlans: number
    completionRate: number
  }
  loading?: boolean
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number
  suffix?: string
  iconColor?: string
}

function StatCard({ icon, label, value, suffix = '', iconColor = 'text-primary' }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={`${iconColor}`}>{icon}</div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">
              {value.toLocaleString()}
              {suffix}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function StatsOverview({ stats, loading }: StatsOverviewProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={<FolderOpen className="h-8 w-8" />}
        label="Total Projects"
        value={stats.totalProjects}
        iconColor="text-blue-500"
      />
      <StatCard
        icon={<FileText className="h-8 w-8" />}
        label="Total Plans"
        value={stats.totalPlans}
        iconColor="text-purple-500"
      />
      <StatCard
        icon={<TrendingUp className="h-8 w-8" />}
        label="Active Plans"
        value={stats.activePlans}
        iconColor="text-orange-500"
      />
      <StatCard
        icon={<CheckCircle2 className="h-8 w-8" />}
        label="Completion Rate"
        value={stats.completionRate}
        suffix="%"
        iconColor="text-green-500"
      />
    </div>
  )
}
