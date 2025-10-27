'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { usePreferences } from '@/hooks/use-preferences'
import { PreferenceKey } from '@/lib/db/schema'
import { Loader2, Save, RotateCcw } from 'lucide-react'

export function GeneralPreferences() {
  const { toast } = useToast()
  const { preferences, loading: prefsLoading, setMany } = usePreferences()

  const [formData, setFormData] = useState({
    theme: 'system' as 'light' | 'dark' | 'system',
    autoSaveInterval: 30,
    recentProjectsLimit: 5,
    exportDefaultFormat: 'markdown' as 'markdown' | 'json' | 'text' | 'pdf',
  })
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  // Load preferences into form
  useEffect(() => {
    if (!prefsLoading && preferences) {
      setFormData({
        theme: preferences[PreferenceKey.THEME] || 'system',
        autoSaveInterval: preferences[PreferenceKey.AUTO_SAVE_INTERVAL] || 30,
        recentProjectsLimit: preferences[PreferenceKey.RECENT_PROJECTS_LIMIT] || 5,
        exportDefaultFormat: preferences[PreferenceKey.EXPORT_DEFAULT_FORMAT] || 'markdown',
      })
    }
  }, [preferences, prefsLoading])

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await setMany({
        [PreferenceKey.THEME]: formData.theme,
        [PreferenceKey.AUTO_SAVE_INTERVAL]: formData.autoSaveInterval,
        [PreferenceKey.RECENT_PROJECTS_LIMIT]: formData.recentProjectsLimit,
        [PreferenceKey.EXPORT_DEFAULT_FORMAT]: formData.exportDefaultFormat,
      })

      toast({
        title: 'Success',
        description: 'Preferences saved successfully',
      })
      setHasChanges(false)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save preferences',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setFormData({
      theme: 'system',
      autoSaveInterval: 30,
      recentProjectsLimit: 5,
      exportDefaultFormat: 'markdown',
    })
    setHasChanges(true)
  }

  if (prefsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>General Preferences</CardTitle>
          <CardDescription>Customize application behavior and appearance</CardDescription>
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
        <CardTitle>General Preferences</CardTitle>
        <CardDescription>
          Customize application behavior and appearance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Theme */}
        <div className="space-y-2">
          <Label htmlFor="theme">Theme</Label>
          <Select
            value={formData.theme}
            onValueChange={(value) => handleChange('theme', value)}
          >
            <SelectTrigger id="theme">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Choose your preferred color theme
          </p>
        </div>

        {/* Auto-save Interval */}
        <div className="space-y-2">
          <Label htmlFor="autoSaveInterval">Auto-save Interval</Label>
          <Select
            value={formData.autoSaveInterval.toString()}
            onValueChange={(value) => handleChange('autoSaveInterval', parseInt(value))}
          >
            <SelectTrigger id="autoSaveInterval">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 seconds</SelectItem>
              <SelectItem value="30">30 seconds</SelectItem>
              <SelectItem value="60">1 minute</SelectItem>
              <SelectItem value="120">2 minutes</SelectItem>
              <SelectItem value="300">5 minutes</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            How often to auto-save feature plans
          </p>
        </div>

        {/* Recent Projects Limit */}
        <div className="space-y-2">
          <Label htmlFor="recentProjectsLimit">Recent Projects</Label>
          <Select
            value={formData.recentProjectsLimit.toString()}
            onValueChange={(value) => handleChange('recentProjectsLimit', parseInt(value))}
          >
            <SelectTrigger id="recentProjectsLimit">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 projects</SelectItem>
              <SelectItem value="5">5 projects</SelectItem>
              <SelectItem value="10">10 projects</SelectItem>
              <SelectItem value="15">15 projects</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Number of recent projects to show in quick access
          </p>
        </div>

        {/* Default Export Format */}
        <div className="space-y-2">
          <Label htmlFor="exportFormat">Default Export Format</Label>
          <Select
            value={formData.exportDefaultFormat}
            onValueChange={(value) => handleChange('exportDefaultFormat', value)}
          >
            <SelectTrigger id="exportFormat">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="markdown">Markdown (.md)</SelectItem>
              <SelectItem value="json">JSON (.json)</SelectItem>
              <SelectItem value="text">Plain Text (.txt)</SelectItem>
              <SelectItem value="pdf">PDF (.pdf)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Default format when exporting feature plans
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {!saving && <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={saving}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset to Defaults
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
