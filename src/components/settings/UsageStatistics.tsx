'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useUsageStats } from '@/hooks/use-usage-stats'
import { Loader2, RefreshCcw, TrendingUp, Zap, DollarSign, Clock } from 'lucide-react'

type TimeRange = '7d' | '30d' | '90d' | 'all'

export function UsageStatistics() {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')
  const { summary, loading, error, reload } = useUsageStats(
    getStartDate(timeRange),
    new Date()
  )

  const handleRefresh = () => {
    reload()
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usage Statistics</CardTitle>
          <CardDescription>Track your AI usage and costs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usage Statistics</CardTitle>
          <CardDescription>Track your AI usage and costs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-destructive">Failed to load usage statistics</p>
            <Button variant="outline" onClick={handleRefresh} className="mt-4">
              <RefreshCcw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!summary) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usage Statistics</CardTitle>
          <CardDescription>Track your AI usage and costs</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No usage data available</p>
        </CardContent>
      </Card>
    )
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
    return `${(ms / 60000).toFixed(1)}m`
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Usage Statistics</CardTitle>
            <CardDescription>Track your AI usage and costs</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={timeRange} onValueChange={(value) => setTimeRange(value as TimeRange)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="all">All time</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={handleRefresh}>
              <RefreshCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm">Total Requests</span>
            </div>
            <p className="text-2xl font-bold">{formatNumber(summary.totalRequests)}</p>
          </div>

          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Zap className="h-4 w-4" />
              <span className="text-sm">Total Tokens</span>
            </div>
            <p className="text-2xl font-bold">{formatNumber(summary.totalTokens)}</p>
          </div>

          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span className="text-sm">Total Cost</span>
            </div>
            <p className="text-2xl font-bold">{formatCurrency(summary.totalCost)}</p>
          </div>

          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm">Avg Duration</span>
            </div>
            <p className="text-2xl font-bold">{formatDuration(summary.avgDurationMs)}</p>
          </div>
        </div>

        {/* Success Rate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Success Rate</span>
            <Badge variant={summary.successRate >= 0.9 ? 'default' : 'destructive'}>
              {(summary.successRate * 100).toFixed(1)}%
            </Badge>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${summary.successRate * 100}%` }}
            />
          </div>
        </div>

        {/* By Provider */}
        {Object.keys(summary.byProvider).length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">By Provider</h4>
            <div className="space-y-2">
              {Object.entries(summary.byProvider).map(([provider, stats]) => (
                <div key={provider} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium capitalize">{provider}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatNumber(stats.requests)} requests • {formatNumber(stats.tokens)} tokens
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(stats.cost)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* By Operation */}
        {Object.keys(summary.byOperation).length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">By Operation</h4>
            <div className="space-y-2">
              {Object.entries(summary.byOperation).map(([operation, stats]) => (
                <div key={operation} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium capitalize">{operation}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatNumber(stats.requests)} requests • {formatNumber(stats.tokens)} tokens
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(stats.cost)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {summary.totalRequests === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              No usage data for the selected time range
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function getStartDate(range: TimeRange): Date {
  const now = new Date()
  switch (range) {
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    case '30d':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    case '90d':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    case 'all':
      return new Date(0) // Beginning of time
    default:
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  }
}
