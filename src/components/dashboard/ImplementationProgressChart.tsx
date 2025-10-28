'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { Activity, Layers } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

interface ImplementationProgressChartProps {
  distribution: {
    low: number
    medium: number
    high: number
    unknown: number
  }
}

const COLORS = {
  low: '#10b981', // green
  medium: '#f59e0b', // amber
  high: '#ef4444', // red
  unknown: '#6b7280', // gray
}

export function ImplementationProgressChart({ distribution }: ImplementationProgressChartProps) {
  const data = [
    { name: 'Low Complexity', value: distribution.low, color: COLORS.low },
    { name: 'Medium Complexity', value: distribution.medium, color: COLORS.medium },
    { name: 'High Complexity', value: distribution.high, color: COLORS.high },
    { name: 'Unknown', value: distribution.unknown, color: COLORS.unknown },
  ].filter((item) => item.value > 0)

  const total = distribution.low + distribution.medium + distribution.high + distribution.unknown

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          <CardTitle>Implementation Complexity</CardTitle>
        </div>
        <CardDescription>Steps breakdown by complexity level</CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <EmptyState
            icon={Layers}
            title="No steps yet"
            description="Generate implementation steps to see complexity distribution"
          />
        ) : (
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }: any) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
