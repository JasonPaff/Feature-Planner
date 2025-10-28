'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { BarChart3, FileText } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

interface PlanStatusChartProps {
  distribution: {
    step1: number
    step2: number
    step3: number
    completed: number
  }
}

const COLORS = {
  step1: '#f59e0b', // amber
  step2: '#3b82f6', // blue
  step3: '#8b5cf6', // purple
  completed: '#10b981', // green
}

export function PlanStatusChart({ distribution }: PlanStatusChartProps) {
  const data = [
    { name: 'Step 1: Refinement', value: distribution.step1, color: COLORS.step1 },
    { name: 'Step 2: Discovery', value: distribution.step2, color: COLORS.step2 },
    { name: 'Step 3: Planning', value: distribution.step3, color: COLORS.step3 },
    { name: 'Completed', value: distribution.completed, color: COLORS.completed },
  ].filter((item) => item.value > 0)

  const total = distribution.step1 + distribution.step2 + distribution.step3 + distribution.completed

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          <CardTitle>Plan Status Distribution</CardTitle>
        </div>
        <CardDescription>Breakdown of plans by workflow step</CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <EmptyState
            icon={FileText}
            title="No plans yet"
            description="Create a plan to see the distribution"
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
                  label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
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
