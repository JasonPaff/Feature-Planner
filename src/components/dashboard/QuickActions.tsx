'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FolderPlus, FilePlus, Zap } from 'lucide-react'

export function QuickActions() {
  const router = useRouter()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          <CardTitle>Quick Actions</CardTitle>
        </div>
        <CardDescription>Start planning your next feature</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={() => router.push('/projects/new')}
          className="w-full justify-start"
          size="lg"
        >
          <FolderPlus className="mr-2 h-5 w-5" />
          Create New Project
        </Button>
        <Button
          onClick={() => router.push('/projects')}
          variant="outline"
          className="w-full justify-start"
          size="lg"
        >
          <FilePlus className="mr-2 h-5 w-5" />
          Create New Plan
        </Button>
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground">
            Keyboard shortcuts: <kbd className="px-1.5 py-0.5 text-xs bg-muted rounded">Ctrl+N</kbd>{' '}
            for new project
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
