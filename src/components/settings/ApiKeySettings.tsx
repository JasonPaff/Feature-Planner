'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Check, X, Eye, EyeOff, Loader2 } from 'lucide-react'

type AIProvider = 'anthropic' | 'openai' | 'google'

interface ProviderConfig {
  name: string
  displayName: string
  description: string
  placeholder: string
  docsUrl: string
}

const PROVIDERS: Record<AIProvider, ProviderConfig> = {
  anthropic: {
    name: 'anthropic',
    displayName: 'Anthropic (Claude)',
    description: 'Claude 3 models for advanced reasoning and analysis',
    placeholder: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/settings/keys',
  },
  openai: {
    name: 'openai',
    displayName: 'OpenAI (GPT)',
    description: 'GPT-4 and GPT-3.5 models for general-purpose AI',
    placeholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  google: {
    name: 'google',
    displayName: 'Google AI (Gemini)',
    description: 'Gemini models for multimodal AI capabilities',
    placeholder: 'AIza...',
    docsUrl: 'https://makersuite.google.com/app/apikey',
  },
}

export function ApiKeySettings() {
  const { toast } = useToast()
  const [apiKeys, setApiKeys] = useState<Record<AIProvider, string>>({
    anthropic: '',
    openai: '',
    google: '',
  })
  const [showKeys, setShowKeys] = useState<Record<AIProvider, boolean>>({
    anthropic: false,
    openai: false,
    google: false,
  })
  const [configuredProviders, setConfiguredProviders] = useState<Set<AIProvider>>(new Set())
  const [loading, setLoading] = useState<Record<AIProvider, boolean>>({
    anthropic: false,
    openai: false,
    google: false,
  })
  const [initialLoading, setInitialLoading] = useState(true)

  // Load configured providers on mount
  useEffect(() => {
    loadConfiguredProviders()
  }, [])

  const loadConfiguredProviders = async () => {
    try {
      const settings = await window.electron.apiKey.getAllSettings()
      const configured = new Set<AIProvider>()

      for (const setting of settings) {
        if (setting.isConfigured) {
          configured.add(setting.provider as AIProvider)
        }
      }

      setConfiguredProviders(configured)
    } catch (error) {
      console.error('Failed to load API key settings:', error)
    } finally {
      setInitialLoading(false)
    }
  }

  const handleSaveKey = async (provider: AIProvider) => {
    const apiKey = apiKeys[provider].trim()

    if (!apiKey) {
      toast({
        title: 'Error',
        description: 'Please enter an API key',
        variant: 'destructive',
      })
      return
    }

    setLoading({ ...loading, [provider]: true })

    try {
      await window.electron.apiKey.set(provider, apiKey)

      // Update configured providers
      setConfiguredProviders((prev) => new Set(prev).add(provider))

      // Clear the input
      setApiKeys({ ...apiKeys, [provider]: '' })

      toast({
        title: 'Success',
        description: `API key for ${PROVIDERS[provider].displayName} saved successfully`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to save API key: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: 'destructive',
      })
    } finally {
      setLoading({ ...loading, [provider]: false })
    }
  }

  const handleDeleteKey = async (provider: AIProvider) => {
    if (!confirm(`Are you sure you want to delete the API key for ${PROVIDERS[provider].displayName}?`)) {
      return
    }

    setLoading({ ...loading, [provider]: true })

    try {
      await window.electron.apiKey.delete(provider)

      // Update configured providers
      setConfiguredProviders((prev) => {
        const newSet = new Set(prev)
        newSet.delete(provider)
        return newSet
      })

      toast({
        title: 'Success',
        description: `API key for ${PROVIDERS[provider].displayName} deleted`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to delete API key: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: 'destructive',
      })
    } finally {
      setLoading({ ...loading, [provider]: false })
    }
  }

  const toggleShowKey = (provider: AIProvider) => {
    setShowKeys({ ...showKeys, [provider]: !showKeys[provider] })
  }

  if (initialLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Settings</CardTitle>
          <CardDescription>Configure API keys for AI providers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Provider Settings</CardTitle>
        <CardDescription>
          Configure API keys for Anthropic, OpenAI, and Google AI providers.
          Keys are encrypted and stored securely on your device.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {(Object.keys(PROVIDERS) as AIProvider[]).map((provider) => {
          const config = PROVIDERS[provider]
          const isConfigured = configuredProviders.has(provider)
          const isLoading = loading[provider]

          return (
            <div
              key={provider}
              className="flex flex-col space-y-3 p-4 border rounded-lg"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-semibold">
                      {config.displayName}
                    </Label>
                    {isConfigured ? (
                      <Badge variant="default" className="gap-1">
                        <Check className="h-3 w-3" />
                        Configured
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <X className="h-3 w-3" />
                        Not Configured
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {config.description}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    type={showKeys[provider] ? 'text' : 'password'}
                    placeholder={config.placeholder}
                    value={apiKeys[provider]}
                    onChange={(e) =>
                      setApiKeys({ ...apiKeys, [provider]: e.target.value })
                    }
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => toggleShowKey(provider)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showKeys[provider] ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <Button
                  onClick={() => handleSaveKey(provider)}
                  disabled={isLoading || !apiKeys[provider].trim()}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Save'
                  )}
                </Button>
                {isConfigured && (
                  <Button
                    variant="outline"
                    onClick={() => handleDeleteKey(provider)}
                    disabled={isLoading}
                  >
                    Delete
                  </Button>
                )}
              </div>

              <a
                href={config.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline"
              >
                Get your {config.displayName} API key →
              </a>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
