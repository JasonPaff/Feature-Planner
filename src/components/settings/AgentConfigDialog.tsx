'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useToast } from '@/hooks/use-toast'
import { getModelsByProvider, getModelInfo, DEFAULT_AGENT_CONFIGS } from '@/lib/constants/models'
import type { AIProvider } from '@/lib/constants/models'
import type { AgentConfig } from '@/lib/repositories/agent-config.repository'
import { Info, Sparkles } from 'lucide-react'

interface AgentConfigDialogProps {
  open: boolean
  onClose: () => void
  stepType: 'refinement' | 'discovery' | 'planning'
  editingAgent: AgentConfig | null
}

export function AgentConfigDialog({
  open,
  onClose,
  stepType,
  editingAgent,
}: AgentConfigDialogProps) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [provider, setProvider] = useState<AIProvider>('anthropic')
  const [modelName, setModelName] = useState('')
  const [temperature, setTemperature] = useState(0.7)
  const [maxTokens, setMaxTokens] = useState(4000)
  const [promptTemplate, setPromptTemplate] = useState('')
  const [isDefault, setIsDefault] = useState(false)
  const [useCustomPrompt, setUseCustomPrompt] = useState(false)

  // Initialize form with editing agent or defaults
  useEffect(() => {
    if (editingAgent) {
      setName(editingAgent.name)
      setProvider(editingAgent.provider)
      setModelName(editingAgent.modelName)
      setTemperature(editingAgent.temperature)
      setMaxTokens(editingAgent.maxTokens)
      setPromptTemplate(editingAgent.promptTemplate || '')
      setIsDefault(editingAgent.isDefault)
      setUseCustomPrompt(!!editingAgent.promptTemplate)
    } else {
      // Reset to defaults for the step type
      const defaults = DEFAULT_AGENT_CONFIGS[stepType]
      if (defaults) {
        setName(`Default ${stepType.charAt(0).toUpperCase() + stepType.slice(1)} Agent`)
        setProvider('anthropic')
        setModelName(defaults.recommendedModel)
        setTemperature(defaults.temperature)
        setMaxTokens(defaults.maxTokens)
      } else {
        setName(`Default ${stepType.charAt(0).toUpperCase() + stepType.slice(1)} Agent`)
        setProvider('anthropic')
        setModelName('claude-sonnet-4-0')
        setTemperature(0.7)
        setMaxTokens(4000)
      }
      setPromptTemplate('')
      setIsDefault(false)
      setUseCustomPrompt(false)
    }
  }, [editingAgent, stepType, open])

  // Update available models when provider changes
  const availableModels = getModelsByProvider(provider)
  const selectedModelInfo = getModelInfo(modelName)

  const handleProviderChange = (newProvider: AIProvider) => {
    setProvider(newProvider)
    const models = getModelsByProvider(newProvider)
    const firstModel = models[0]
    if (firstModel) {
      setModelName(firstModel.id)
    }
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Agent name is required',
      })
      return
    }

    setSaving(true)
    try {
      const data = {
        name: name.trim(),
        stepType,
        provider,
        modelName,
        temperature,
        maxTokens,
        promptTemplate: useCustomPrompt ? promptTemplate : undefined,
        isDefault,
      }

      if (editingAgent) {
        await window.electron.agentConfig.update(editingAgent.id, data)
        toast({
          title: 'Success',
          description: 'Agent configuration updated',
        })
      } else {
        await window.electron.agentConfig.create(data)
        toast({
          title: 'Success',
          description: 'Agent configuration created',
        })
      }

      onClose()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save agent configuration',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {editingAgent ? 'Edit' : 'Create'} Agent Configuration
          </DialogTitle>
          <DialogDescription>
            Configure an AI agent for {stepType} tasks. Choose a model, adjust parameters,
            and optionally customize the prompt.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Basic Settings</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6 mt-6">
              {/* Agent Name */}
              <div className="space-y-2">
                <Label htmlFor="name">
                  Agent Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Fast Refinement Agent"
                />
              </div>

              <Separator />

              {/* Provider Selection */}
              <div className="space-y-2">
                <Label htmlFor="provider">Provider</Label>
                <Select value={provider} onValueChange={handleProviderChange}>
                  <SelectTrigger id="provider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                    <SelectItem value="openai">OpenAI (GPT)</SelectItem>
                    <SelectItem value="google">Google (Gemini)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Model Selection */}
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Select value={modelName} onValueChange={setModelName}>
                  <SelectTrigger id="model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableModels.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        <div className="flex items-center gap-2">
                          {model.name}
                          {model.recommended && (
                            <Badge variant="secondary" className="ml-2">
                              <Sparkles className="h-3 w-3 mr-1" />
                              Recommended
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedModelInfo && (
                  <div className="flex items-start gap-2 p-3 bg-muted rounded-md">
                    <Info className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      {selectedModelInfo.description}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Temperature */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="temperature">Temperature</Label>
                  <span className="text-sm text-muted-foreground">{temperature.toFixed(2)}</span>
                </div>
                <Slider
                  id="temperature"
                  min={0}
                  max={1}
                  step={0.05}
                  value={[temperature]}
                  onValueChange={([value]) => setTemperature(value ?? temperature)}
                />
                <p className="text-xs text-muted-foreground">
                  Lower values make output more focused and deterministic. Higher values make it
                  more creative and varied.
                </p>
              </div>

              {/* Max Tokens */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="maxTokens">Max Output Tokens</Label>
                  <span className="text-sm text-muted-foreground">
                    {maxTokens.toLocaleString()}
                  </span>
                </div>
                <Slider
                  id="maxTokens"
                  min={1000}
                  max={selectedModelInfo?.maxTokens ?? 128000}
                  step={1000}
                  value={[maxTokens]}
                  onValueChange={([value]) => setMaxTokens(value ?? maxTokens)}
                />
                <p className="text-xs text-muted-foreground">
                  Maximum number of tokens the model can generate in its response.
                </p>
              </div>

              <Separator />

              {/* Set as Default */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isDefault"
                  checked={isDefault}
                  onCheckedChange={(checked) => setIsDefault(checked as boolean)}
                />
                <Label htmlFor="isDefault" className="font-normal">
                  Set as default agent for {stepType} tasks
                </Label>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-6 mt-6">
              {/* Custom Prompt */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="useCustomPrompt"
                    checked={useCustomPrompt}
                    onCheckedChange={(checked) => setUseCustomPrompt(checked as boolean)}
                  />
                  <Label htmlFor="useCustomPrompt" className="font-normal">
                    Use custom prompt template
                  </Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  By default, the agent uses the built-in prompt template for {stepType}. Enable
                  this to provide your own custom prompt.
                </p>
              </div>

              {useCustomPrompt && (
                <div className="space-y-2">
                  <Label htmlFor="promptTemplate">Custom Prompt Template</Label>
                  <Textarea
                    id="promptTemplate"
                    value={promptTemplate}
                    onChange={(e) => setPromptTemplate(e.target.value)}
                    placeholder="Enter your custom prompt template..."
                    rows={15}
                    className="font-mono text-sm"
                  />
                  <div className="flex items-start gap-2 p-3 bg-muted rounded-md">
                    <Info className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>You can use variables in your prompt:</p>
                      <ul className="list-disc list-inside space-y-0.5 ml-2">
                        <li>
                          <code className="bg-background px-1 rounded">{'{{REQUEST}}'}</code> - The
                          feature request
                        </li>
                        <li>
                          <code className="bg-background px-1 rounded">
                            {'{{PROJECT_CONTEXT}}'}
                          </code>{' '}
                          - Project information
                        </li>
                        <li>
                          <code className="bg-background px-1 rounded">{'{{FILE_LIST}}'}</code> -
                          List of files
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : editingAgent ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
