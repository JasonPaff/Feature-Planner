'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DollarSign, Zap, TrendingUp, CheckCircle2 } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

interface UsageTrackingWidgetProps {
  summary: {
    totalRequests: number
    totalTokens: number
    totalCost: number
    successRate: number
    byProvider: Record<string, { requests: number; tokens: number; cost: number }>
  } | null
}

export function UsageTrackingWidget({ summary }: UsageTrackingWidgetProps) {
  if (!summary || summary.totalRequests === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            <CardTitle>Usage & Cost Tracking</CardTitle>
          </div>
          <CardDescription>AI usage statistics for the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Zap}
            title="No usage data yet"
            description="Start using AI features to see usage statistics"
          />
        </CardContent>
      </Card>
    )
  }

  const topProvider = Object.entries(summary.byProvider).sort(
    (a, b) => b[1].requests - a[1].requests
  )[0]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          <CardTitle>Usage & Cost Tracking</CardTitle>
        </div>
        <CardDescription>AI usage statistics for the last 30 days</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Requests</p>
            <p className="text-2xl font-bold">{summary.totalRequests.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Cost</p>
            <p className="text-2xl font-bold">${summary.totalCost.toFixed(2)}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Total Tokens</span>
            </div>
            <span className="font-medium">{summary.totalTokens.toLocaleString()}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-sm">Success Rate</span>
            </div>
            <span className="font-medium">{(summary.successRate * 100).toFixed(1)}%</span>
          </div>

          {topProvider && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Most Used Provider</span>
              </div>
              <Badge variant="secondary">{topProvider[0]}</Badge>
            </div>
          )}
        </div>

        {Object.keys(summary.byProvider).length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-sm font-medium mb-2">By Provider</p>
            <div className="space-y-1">
              {Object.entries(summary.byProvider).map(([provider, stats]) => (
                <div key={provider} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{provider}</span>
                  <span className="font-medium">${stats.cost.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
