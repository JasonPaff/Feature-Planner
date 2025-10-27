export default function Home() {
  return (
    <div className="container mx-auto p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Feature Planning Assistant</h1>
          <p className="text-xl text-muted-foreground">
            AI-powered feature planning for software development
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="p-6 border rounded-lg">
            <h2 className="text-2xl font-semibold mb-2">Phase 0: Setup</h2>
            <p className="text-green-600 font-medium">✓ Complete</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>✓ Next.js + Electron configured</li>
              <li>✓ Database setup with Drizzle ORM</li>
              <li>✓ ShadCN UI components installed</li>
            </ul>
          </div>

          <div className="p-6 border rounded-lg">
            <h2 className="text-2xl font-semibold mb-2">Phase 1: Foundation</h2>
            <p className="text-green-600 font-medium">✓ Complete</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>✓ Database schema and migrations</li>
              <li>✓ Repository layer with CRUD</li>
              <li>✓ IPC communication layer</li>
              <li>✓ Service layer implementation</li>
              <li>✓ UI shell with navigation</li>
              <li>✓ Error handling infrastructure</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 p-6 bg-primary/5 border border-primary/20 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Next Steps</h3>
          <p className="text-sm text-muted-foreground">
            Phase 2: Core Features - Implement the three-step workflow (Feature
            Refinement, File Discovery, Implementation Planning)
          </p>
        </div>
      </div>
    </div>
  )
}
