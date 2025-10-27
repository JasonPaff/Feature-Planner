import { ApiKeySettings } from '@/components/settings/ApiKeySettings'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure AI providers, agent settings, and application preferences
        </p>
      </div>

      <div className="max-w-3xl space-y-6">
        <ApiKeySettings />

        <Card>
          <CardHeader>
            <CardTitle>Agent Configurations</CardTitle>
            <CardDescription>
              Customize agent behavior for refinement, discovery, and planning steps
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Agent configuration UI coming soon...
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>General Preferences</CardTitle>
            <CardDescription>
              Application theme, default settings, and other preferences
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              General preferences UI coming soon...
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
