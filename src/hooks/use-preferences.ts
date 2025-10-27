import { useState, useEffect, useCallback } from 'react'
import { PreferenceKeyType, PreferenceKey } from '@/lib/db/schema'

/**
 * Hook for managing application preferences
 */
export function usePreferences() {
  const [preferences, setPreferences] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)

  // Load preferences on mount
  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      setLoading(true)
      const prefs = await window.electron.preferences.getAll()
      setPreferences(prefs)
    } catch (error) {
      console.error('Failed to load preferences:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPreference = useCallback(
    async <T,>(key: PreferenceKeyType, defaultValue: T): Promise<T> => {
      try {
        return await window.electron.preferences.get(key, defaultValue)
      } catch (error) {
        console.error(`Failed to get preference ${key}:`, error)
        return defaultValue
      }
    },
    []
  )

  const setPreference = useCallback(
    async (key: PreferenceKeyType, value: any): Promise<void> => {
      try {
        await window.electron.preferences.set(key, value)
        setPreferences((prev) => ({ ...prev, [key]: value }))
      } catch (error) {
        console.error(`Failed to set preference ${key}:`, error)
        throw error
      }
    },
    []
  )

  const setMany = useCallback(async (values: Partial<Record<PreferenceKeyType, any>>): Promise<void> => {
    try {
      await window.electron.preferences.setMany(values)
      setPreferences((prev) => ({ ...prev, ...values }))
    } catch (error) {
      console.error('Failed to set multiple preferences:', error)
      throw error
    }
  }, [])

  const deletePreference = useCallback(async (key: PreferenceKeyType): Promise<void> => {
    try {
      await window.electron.preferences.delete(key)
      setPreferences((prev) => {
        const newPrefs = { ...prev }
        delete newPrefs[key]
        return newPrefs
      })
    } catch (error) {
      console.error(`Failed to delete preference ${key}:`, error)
      throw error
    }
  }, [])

  const resetAll = useCallback(async (): Promise<void> => {
    try {
      await window.electron.preferences.reset()
      setPreferences({})
    } catch (error) {
      console.error('Failed to reset preferences:', error)
      throw error
    }
  }, [])

  return {
    preferences,
    loading,
    getPreference,
    setPreference,
    setMany,
    deletePreference,
    resetAll,
    reload: loadPreferences,
  }
}
