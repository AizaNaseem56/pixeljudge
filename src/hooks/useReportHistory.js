import { useEffect, useSyncExternalStore } from 'react'
import { historyStore, loadHistory } from '../utils/historyStore'

// The logged-in user's reports, newest first. Loads them from the server.
export function useReportHistory() {
  const state = useSyncExternalStore(historyStore.subscribe, historyStore.get)

  useEffect(() => {
    loadHistory()
  }, [])

  return state
}
