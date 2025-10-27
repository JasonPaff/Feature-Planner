export default function PlansPage() {
  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Feature Plans</h1>
        <p className="text-muted-foreground mt-2">
          View and manage all your feature implementation plans
        </p>
      </div>

      <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <div className="text-center">
          <p className="text-lg font-medium mb-2">No plans yet</p>
          <p className="text-sm text-muted-foreground">
            Create a project and generate your first feature plan
          </p>
        </div>
      </div>
    </div>
  )
}
