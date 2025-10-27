import { useState, useEffect, useCallback } from 'react'

export interface PlanTab {
  id: string
  planId: string
  planName: string
  projectId: string
  hasUnsavedChanges?: boolean
}

const STORAGE_KEY = 'feature-planner-open-tabs'

/**
 * Hook for managing multiple open plan tabs with persistence
 */
export function usePlanTabs() {
  const [tabs, setTabs] = useState<PlanTab[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)

  // Load tabs from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setTabs(parsed.tabs || [])
        setActiveTabId(parsed.activeTabId || null)
      } catch (error) {
        console.error('Error loading tabs from storage:', error)
      }
    }
  }, [])

  // Save tabs to localStorage whenever they change
  useEffect(() => {
    if (tabs.length > 0 || activeTabId) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tabs,
          activeTabId,
        })
      )
    }
  }, [tabs, activeTabId])

  const openTab = useCallback((tab: Omit<PlanTab, 'id'>) => {
    const tabId = `tab-${tab.planId}`

    setTabs((current) => {
      // Check if tab is already open
      const existing = current.find((t) => t.planId === tab.planId)
      if (existing) {
        setActiveTabId(existing.id)
        return current
      }

      // Add new tab
      const newTab: PlanTab = {
        id: tabId,
        ...tab,
      }
      setActiveTabId(tabId)
      return [...current, newTab]
    })
  }, [])

  const closeTab = useCallback((tabId: string) => {
    setTabs((current) => {
      const filtered = current.filter((t) => t.id !== tabId)

      // Update active tab if the closed tab was active
      if (activeTabId === tabId) {
        if (filtered.length > 0) {
          // Set the previous tab as active, or the first one
          const closedIndex = current.findIndex((t) => t.id === tabId)
          const newActiveIndex = Math.max(0, closedIndex - 1)
          setActiveTabId(filtered[newActiveIndex]?.id || null)
        } else {
          setActiveTabId(null)
        }
      }

      return filtered
    })
  }, [activeTabId])

  const closeAllTabs = useCallback(() => {
    setTabs([])
    setActiveTabId(null)
  }, [])

  const setTabUnsavedChanges = useCallback((tabId: string, hasChanges: boolean) => {
    setTabs((current) =>
      current.map((tab) =>
        tab.id === tabId ? { ...tab, hasUnsavedChanges: hasChanges } : tab
      )
    )
  }, [])

  const getActiveTab = useCallback(() => {
    return tabs.find((t) => t.id === activeTabId) || null
  }, [tabs, activeTabId])

  const hasUnsavedTabs = useCallback(() => {
    return tabs.some((t) => t.hasUnsavedChanges)
  }, [tabs])

  return {
    tabs,
    activeTabId,
    activeTab: getActiveTab(),
    openTab,
    closeTab,
    closeAllTabs,
    setActiveTabId,
    setTabUnsavedChanges,
    hasUnsavedTabs,
  }
}
