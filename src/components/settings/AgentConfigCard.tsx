'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { MoreVertical, Star, Copy, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { getModelInfo } from '@/lib/constants/models'
import type { AgentConfig } from '@/lib/repositories/agent-config.repository'
import { useToast } from '@/hooks/use-toast'

interface AgentConfigCardProps {
  agent: AgentConfig
  onEdit: () => void
  onRefetch: () => void
}

export function AgentConfigCard({ agent, onEdit, onRefetch }: AgentConfigCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [testing, setTesting] = useState(false)
  const { toast } = useToast()

  const modelInfo = getModelInfo(agent.modelName)

  const handleSetDefault = async () => {
    try {
      await window.electron.agentConfig.setAsDefault(agent.id)
      toast({
        title: 'Success',
        description: 'Agent set as default',
      })
      onRefetch()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to set as default',
      })
    }
  }

  const handleDuplicate = async () => {
    try {
      await window.electron.agentConfig.create({
        name: `${agent.name} (Copy)`,
        stepType: agent.stepType,
        provider: agent.provider,
        modelName: agent.modelName,
        temperature: agent.temperature,
        maxTokens: agent.maxTokens,
        promptTemplate: agent.promptTemplate || undefined,
        isDefault: false,
      })
      toast({
        title: 'Success',
        description: 'Agent configuration duplicated',
      })
      onRefetch()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to duplicate agent',
      })
    }
  }

  const handleDelete = async () => {
    try {
      await window.electron.agentConfig.delete(agent.id)
      toast({
        title: 'Success',
        description: 'Agent configuration deleted',
      })
      onRefetch()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete agent',
      })
    } finally {
      setDeleteDialogOpen(false)
    }
  }

  const handleTest = async () => {
    setTesting(true)
    try {
      const success = await window.electron.ai.testAgent(agent.id)
      if (success) {
        toast({
          title: 'Test Successful',
          description: 'Agent is configured correctly and responding',
        })
      } else {
        toast({
          variant: 'destructive',
          title: 'Test Failed',
          description: 'Agent did not respond correctly. Check API key and configuration.',
        })
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Test Failed',
        description: error instanceof Error ? error.message : 'Failed to test agent',
      })
    } finally {
      setTesting(false)
    }
  }

  const getProviderBadgeColor = (provider: string) => {
    switch (provider) {
      case 'anthropic':
        return 'bg-orange-500/10 text-orange-500 hover:bg-orange-500/20'
      case 'openai':
        return 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
      case 'google':
        return 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20'
      default:
        return ''
    }
  }

  return (
    <>
      <Card className={agent.isDefault ? 'border-primary' : ''}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{agent.name}</CardTitle>
                {agent.isDefault && (
                  <Badge variant="default" className="gap-1">
                    <Star className="h-3 w-3 fill-current" />
                    Default
                  </Badge>
                )}
              </div>
              <CardDescription>
                {modelInfo ? modelInfo.name : agent.modelName}
              </CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
                <DropdownMenuItem onClick={handleTest} disabled={testing}>
                  {testing ? 'Testing...' : 'Test Configuration'}
                </DropdownMenuItem>
                {!agent.isDefault && (
                  <DropdownMenuItem onClick={handleSetDefault}>
                    <Star className="h-4 w-4 mr-2" />
                    Set as Default
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleDuplicate}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setDeleteDialogOpen(true)}
                  className="text-destructive"
                  disabled={agent.isDefault}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Provider</p>
              <Badge variant="secondary" className={getProviderBadgeColor(agent.provider)}>
                {agent.provider.charAt(0).toUpperCase() + agent.provider.slice(1)}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Temperature</p>
              <p className="text-sm font-medium">{agent.temperature}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Max Tokens</p>
              <p className="text-sm font-medium">{agent.maxTokens.toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Custom Prompt</p>
              <div className="flex items-center gap-1">
                {agent.promptTemplate ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Yes</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">No</span>
                  </>
                )}
              </div>
            </div>
          </div>
          {modelInfo?.description && (
            <p className="text-sm text-muted-foreground mt-4">{modelInfo.description}</p>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Agent Configuration</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{agent.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
