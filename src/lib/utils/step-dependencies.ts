/**
 * Utility functions for managing and validating step dependencies
 */

export interface StepNode {
  id: string
  order: number
  dependencies?: number[]
}

/**
 * Detects circular dependencies in a set of steps
 * @param steps - Array of steps to check
 * @returns Array of step orders involved in circular dependencies, or empty array if none
 */
export function detectCircularDependencies(steps: StepNode[]): number[] {
  const visited = new Set<number>()
  const recursionStack = new Set<number>()
  const cycleNodes: number[] = []

  // Create adjacency list
  const adjacencyList = new Map<number, number[]>()
  steps.forEach(step => {
    adjacencyList.set(step.order, step.dependencies || [])
  })

  function dfs(order: number): boolean {
    visited.add(order)
    recursionStack.add(order)

    const dependencies = adjacencyList.get(order) || []
    for (const dep of dependencies) {
      if (!visited.has(dep)) {
        if (dfs(dep)) {
          cycleNodes.push(order)
          return true
        }
      } else if (recursionStack.has(dep)) {
        cycleNodes.push(order)
        cycleNodes.push(dep)
        return true
      }
    }

    recursionStack.delete(order)
    return false
  }

  for (const step of steps) {
    if (!visited.has(step.order)) {
      if (dfs(step.order)) {
        break
      }
    }
  }

  return [...new Set(cycleNodes)]
}

/**
 * Validates that all dependencies reference valid steps
 * @param steps - Array of steps to check
 * @returns Object with isValid flag and array of invalid dependencies
 */
export function validateDependencies(steps: StepNode[]): {
  isValid: boolean
  invalidDependencies: Array<{ stepOrder: number; invalidDep: number }>
} {
  const validOrders = new Set(steps.map(s => s.order))
  const invalidDependencies: Array<{ stepOrder: number; invalidDep: number }> = []

  for (const step of steps) {
    const deps = step.dependencies || []
    for (const dep of deps) {
      if (!validOrders.has(dep)) {
        invalidDependencies.push({ stepOrder: step.order, invalidDep: dep })
      }
      // Also check that a step doesn't depend on itself
      if (dep === step.order) {
        invalidDependencies.push({ stepOrder: step.order, invalidDep: dep })
      }
    }
  }

  return {
    isValid: invalidDependencies.length === 0,
    invalidDependencies,
  }
}

/**
 * Performs topological sort on steps based on dependencies
 * @param steps - Array of steps to sort
 * @returns Sorted array of steps, or null if circular dependency exists
 */
export function topologicalSort(steps: StepNode[]): StepNode[] | null {
  // Check for circular dependencies first
  const cycles = detectCircularDependencies(steps)
  if (cycles.length > 0) {
    return null
  }

  const sorted: StepNode[] = []
  const visited = new Set<number>()
  const temp = new Set<number>()

  // Create a map for quick lookup
  const stepMap = new Map<number, StepNode>()
  steps.forEach(step => stepMap.set(step.order, step))

  function visit(order: number): boolean {
    if (temp.has(order)) return false // Cycle detected
    if (visited.has(order)) return true

    temp.add(order)

    const step = stepMap.get(order)
    if (step) {
      const deps = step.dependencies || []
      for (const dep of deps) {
        if (!visit(dep)) return false
      }
      visited.add(order)
      temp.delete(order)
      sorted.unshift(step)
    }

    return true
  }

  for (const step of steps) {
    if (!visited.has(step.order)) {
      if (!visit(step.order)) {
        return null
      }
    }
  }

  return sorted
}

/**
 * Gets all steps that depend on a given step
 * @param stepOrder - The step order to check
 * @param steps - Array of all steps
 * @returns Array of step orders that depend on the given step
 */
export function getDependentSteps(stepOrder: number, steps: StepNode[]): number[] {
  return steps
    .filter(step => step.dependencies?.includes(stepOrder))
    .map(step => step.order)
}

/**
 * Gets all dependencies for a step (direct and transitive)
 * @param stepOrder - The step order to check
 * @param steps - Array of all steps
 * @returns Array of step orders that the given step depends on (directly or indirectly)
 */
export function getAllDependencies(stepOrder: number, steps: StepNode[]): number[] {
  const stepMap = new Map<number, StepNode>()
  steps.forEach(step => stepMap.set(step.order, step))

  const allDeps = new Set<number>()
  const visited = new Set<number>()

  function collect(order: number) {
    if (visited.has(order)) return
    visited.add(order)

    const step = stepMap.get(order)
    if (step) {
      const deps = step.dependencies || []
      for (const dep of deps) {
        allDeps.add(dep)
        collect(dep)
      }
    }
  }

  collect(stepOrder)
  return Array.from(allDeps)
}

/**
 * Checks if adding a dependency would create a circular dependency
 * @param fromOrder - The step that would have the new dependency
 * @param toOrder - The step that would be depended upon
 * @param steps - Array of all steps
 * @returns True if the dependency would create a cycle
 */
export function wouldCreateCycle(
  fromOrder: number,
  toOrder: number,
  steps: StepNode[]
): boolean {
  // Can't depend on yourself
  if (fromOrder === toOrder) return true

  // Create a temporary copy with the new dependency
  const tempSteps = steps.map(step =>
    step.order === fromOrder
      ? { ...step, dependencies: [...(step.dependencies || []), toOrder] }
      : step
  )

  const cycles = detectCircularDependencies(tempSteps)
  return cycles.length > 0
}

/**
 * Formats dependency information for display
 * @param stepOrder - The step order
 * @param steps - Array of all steps
 * @returns Formatted string describing dependencies
 */
export function formatDependencyInfo(stepOrder: number, steps: StepNode[]): {
  directDeps: number[]
  dependents: number[]
  hasCircular: boolean
} {
  const step = steps.find(s => s.order === stepOrder)
  const directDeps = step?.dependencies || []
  const dependents = getDependentSteps(stepOrder, steps)
  const hasCircular = detectCircularDependencies(steps).includes(stepOrder)

  return {
    directDeps,
    dependents,
    hasCircular,
  }
}
