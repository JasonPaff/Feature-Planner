import { ApiKeySettings } from '@/components/settings/ApiKeySettings'
import { GeneralPreferences } from '@/components/settings/GeneralPreferences'
import { UsageStatistics } from '@/components/settings/UsageStatistics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure AI providers, agent settings, and application preferences
        </p>
      </div>

      <Tabs defaultValue="general" className="max-w-4xl">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 mt-6">
          <GeneralPreferences />
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-6 mt-6">
          <ApiKeySettings />
        </TabsContent>

        <TabsContent value="agents" className="space-y-6 mt-6">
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
        </TabsContent>

        <TabsContent value="usage" className="space-y-6 mt-6">
          <UsageStatistics />
        </TabsContent>
      </Tabs>
    </div>
  )
}
