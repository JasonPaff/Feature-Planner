export default function SettingsPage() {
  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure AI providers, agent settings, and application preferences
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">AI Provider Settings</h2>
          <p className="text-sm text-muted-foreground">
            Configure API keys for Anthropic, OpenAI, and Google AI providers
          </p>
        </div>

        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Agent Configurations</h2>
          <p className="text-sm text-muted-foreground">
            Customize agent behavior for refinement, discovery, and planning steps
          </p>
        </div>

        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">General Preferences</h2>
          <p className="text-sm text-muted-foreground">
            Application theme, default settings, and other preferences
          </p>
        </div>
      </div>
    </div>
  )
}
