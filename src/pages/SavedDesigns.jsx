import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { useApi } from '../hooks/useApi'
import { api } from '../api/client'
import { formatDate } from '../utils/historyStore'
import { downloadImage } from '../utils/exportHelpers'

// "Saved Designs": every improved design the user chose to keep.
function SavedDesigns() {
  const { data, loading, error, reload } = useApi('/designs')
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [actionError, setActionError] = useState('')

  const designs = data?.designs ?? []
  const query = search.trim().toLowerCase()
  const shown = designs.filter(design => `${design.name} ${design.site}`.toLowerCase().includes(query))

  async function handleDownload(design) {
    setActionError('')
    try {
      // The list has no full image (to load fast), so fetch it first.
      const { design: full } = await api(`/designs/${design.id}`)
      downloadImage(full.image, full.name)
    } catch (downloadError) {
      setActionError(downloadError.message)
    }
  }

  async function handleDelete() {
    setActionError('')
    try {
      await api(`/designs/${toDelete.id}`, { method: 'DELETE' })
      await reload()
    } catch (deleteError) {
      setActionError(deleteError.message)
    }
    setToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Saved Designs</h2>
          <p className="text-brown/70">Improved versions of your screenshots. Open a report and choose “Fix step by step” to add one.</p>
        </div>
        {designs.length > 0 && (
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search designs…"
            aria-label="Search designs"
            className="w-full rounded-lg border border-brown/50 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-plum sm:w-64"
          />
        )}
      </div>

      {(error || actionError) && <p className="text-sm text-red-700">{error || actionError}</p>}

      {loading ? (
        <p className="text-brown/70">Loading…</p>
      ) : designs.length === 0 ? (
        <Card>
          <EmptyState
            icon="💾"
            title="No saved designs yet"
            text="Open any report, choose “Fix step by step”, and save the corrected version here."
            actionLabel="Go to report history"
            actionTo="/history"
          />
        </Card>
      ) : shown.length === 0 ? (
        <p className="text-brown/70">No designs match “{search}”.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(design => (
            <li key={design.id} className="overflow-hidden rounded-xl bg-white shadow">
              <Link to={`/designs/${design.id}`} className="block aspect-[16/10] bg-cream">
                {design.thumbnail && <img src={design.thumbnail} alt="" className="h-full w-full object-cover" />}
              </Link>
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/designs/${design.id}`} className="font-semibold hover:text-plum">{design.name}</Link>
                  <span className="shrink-0 rounded-full bg-peach px-2 py-0.5 text-xs font-semibold text-plum">
                    {kindLabels[design.kind] ?? 'Edited'}
                  </span>
                </div>
                <p className="text-sm text-brown/70">{design.site} · {formatDate(design.date)}</p>
                <p className="text-sm">{fixSummary(design)}</p>
                <div className="flex gap-4 pt-1 text-sm font-semibold">
                  <Link to={`/designs/${design.id}`} className="text-plum hover:underline">Open</Link>
                  <button type="button" onClick={() => handleDownload(design)} className="text-plum hover:underline">Download</button>
                  <button type="button" onClick={() => setToDelete(design)} className="ml-auto text-red-700 hover:underline">Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        danger
        title="Delete this design?"
        message={`“${toDelete?.name}” will be removed from your account. The original report is not affected.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

const kindLabels = { redesign: 'Redesign', edited: 'Corrected', 'auto-fix': 'Auto-fix' }

function fixSummary(design) {
  if (design.kind === 'redesign') return `${design.fixCount} ${design.fixCount === 1 ? 'fix' : 'fixes'} in this redesign`
  const parts = [`${design.repairedCount} fixed`]
  if (design.noteCount) parts.push(`${design.noteCount} left as is`)
  return parts.join(' · ')
}

export default SavedDesigns
