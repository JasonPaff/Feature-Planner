import { useState, useCallback } from 'react'
import type {
  FeaturePlan,
  CreateFeaturePlanInput,
  UpdateFeaturePlanInput,
} from '@/lib/repositories/feature-plan.repository'

export function useFeaturePlans(projectId?: string) {
  const [plans, setPlans] = useState<FeaturePlan[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPlans = useCallback(async (pid: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.electron.featurePlan.getByProject(pid)
      setPlans(result as FeaturePlan[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch feature plans')
    } finally {
      setLoading(false)
    }
  }, [])

  const createPlan = useCallback(
    async (input: CreateFeaturePlanInput) => {
      setError(null)
      try {
        const plan = await window.electron.featurePlan.create(input)
        if (projectId) {
          await fetchPlans(projectId) // Refresh the list
        }
        return plan as FeaturePlan
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create feature plan'
        setError(message)
        throw new Error(message)
      }
    },
    [projectId, fetchPlans]
  )

  const getPlan = useCallback(async (id: string) => {
    setError(null)
    try {
      const plan = await window.electron.featurePlan.get(id)
      return plan as FeaturePlan | null
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch feature plan'
      setError(message)
      throw new Error(message)
    }
  }, [])

  const updatePlan = useCallback(
    async (id: string, input: UpdateFeaturePlanInput) => {
      setError(null)
      try {
        const plan = await window.electron.featurePlan.update(id, input)
        if (projectId) {
          await fetchPlans(projectId) // Refresh the list
        }
        return plan as FeaturePlan | null
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update feature plan'
        setError(message)
        throw new Error(message)
      }
    },
    [projectId, fetchPlans]
  )

  const deletePlan = useCallback(
    async (id: string) => {
      setError(null)
      try {
        const success = await window.electron.featurePlan.delete(id)
        if (success && projectId) {
          await fetchPlans(projectId) // Refresh the list
        }
        return success
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete feature plan'
        setError(message)
        throw new Error(message)
      }
    },
    [projectId, fetchPlans]
  )

  return {
    plans,
    loading,
    error,
    fetchPlans,
    createPlan,
    getPlan,
    updatePlan,
    deletePlan,
  }
}
