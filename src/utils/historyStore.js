import { createStore } from './storage'
import { api } from '../api/client'
import { sampleWebsites } from '../data/sampleWebsites'

// The user's past reports, loaded from the server.
export const historyStore = createStore({ status: 'idle', items: [], error: '' })

// Adds the picture for sample websites (their images are built into the app).
function withThumbnail(item) {
  const sample = sampleWebsites.find(site => site.id === item.sampleId)
  return { ...item, thumbnail: sample?.image ?? item.thumbnail, hasFullReport: true }
}

export async function loadHistory() {
  historyStore.set(state => ({ ...state, status: state.items.length ? 'ready' : 'loading', error: '' }))
  try {
    const { reports } = await api('/reports')
    historyStore.set({ status: 'ready', items: reports.map(withThumbnail), error: '' })
  } catch (error) {
    historyStore.set(state => ({ ...state, status: 'error', error: error.message }))
  }
}

export async function removeFromHistory(ids) {
  await Promise.all(ids.map(id => api(`/reports/${id}`, { method: 'DELETE' })))
  historyStore.set(state => ({ ...state, items: state.items.filter(item => !ids.includes(item.id)) }))
}

// Accepts "2026-12-02" or a full date-time from the server.
export function formatDate(value) {
  if (!value) return ''
  const date = String(value).length === 10 ? new Date(`${value}T00:00:00`) : new Date(value)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function scoreLabel(score) {
  if (score >= 80) return 'Great'
  if (score >= 65) return 'Good'
  return 'Needs attention'
}
