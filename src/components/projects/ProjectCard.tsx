'use client'

import { memo } from 'react'
import { useRouter } from 'next/navigation'
import { Folder, Calendar, MoreVertical, Trash2, Edit } from 'lucide-react'
import type { Project } from '@/lib/repositories/project.repository'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'

interface ProjectCardProps {
  project: Project
  planCount?: number
  onDelete?: (id: string) => void
  onEdit?: (id: string) => void
}

function ProjectCardComponent({ project, planCount = 0, onDelete, onEdit }: ProjectCardProps) {
  const router = useRouter()

  const handleCardClick = () => {
    router.push(`/projects/${project.id}`)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete?.(project.id)
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.(project.id)
  }

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <Card
      className="cursor-pointer transition-colors hover:bg-accent hover-lift animate-fade-in"
      onClick={handleCardClick}
      role="article"
      aria-label={`Project: ${project.name}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleCardClick()
        }
      }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl">{project.name}</CardTitle>
            <CardDescription className="mt-1.5 line-clamp-2">
              {project.description || 'No description'}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={handleMenuClick}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                aria-label={`Project actions for ${project.name}`}
              >
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                <Edit className="mr-2 h-4 w-4" aria-hidden="true" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        <div className="flex items-center text-sm text-muted-foreground">
          <Folder className="mr-2 h-4 w-4" aria-hidden="true" />
          <span className="truncate" title={project.rootPath}>{project.rootPath}</span>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant="secondary" aria-label={`${planCount} feature plans`}>
            {planCount} plan{planCount !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center">
          <Calendar className="mr-1 h-3 w-3" aria-hidden="true" />
          <time dateTime={project.createdAt.toISOString()}>
            Created {formatDate(project.createdAt)}
          </time>
        </div>
        <time dateTime={project.updatedAt.toISOString()}>
          Updated {formatDate(project.updatedAt)}
        </time>
      </CardFooter>
    </Card>
  )
}

export const ProjectCard = memo(ProjectCardComponent)
