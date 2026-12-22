import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { useApi } from '../hooks/useApi'
import { api } from '../api/client'
import { formatDate } from '../utils/historyStore'
import { downloadImage } from '../utils/exportHelpers'

const modeLabels = {
  repainted: 'Colours changed', text: 'Text rewritten', moved: 'Moved', redesigned: 'Fixed', note: 'Note', skipped: 'Left as is',
}

// One saved design: big image, what was fixed, rename, download and delete.
function SavedDesignView() {
  const { designId } = useParams()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi(`/designs/${designId}`)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (loading) return <p className="text-brown/70">Loading…</p>

  const design = data?.design
  if (!design) {
    return (
      <Card>
        <EmptyState icon="🔍" title="Design not found" text={error || 'This design may have been deleted.'} actionLabel="Saved designs" actionTo="/designs" />
      </Card>
    )
  }

  async function handleRename(event) {
    event.preventDefault()
    try {
      await api(`/designs/${design.id}`, { method: 'PATCH', body: { name } })
      await reload()
      setEditing(false)
      setMessage('')
    } catch (renameError) {
      setMessage(renameError.message)
    }
  }

  async function handleDelete() {
    await api(`/designs/${design.id}`, { method: 'DELETE' })
    navigate('/designs')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link to="/designs" className="text-sm font-semibold text-plum hover:underline">← Saved designs</Link>
          {editing ? (
            <form onSubmit={handleRename} className="mt-1 flex flex-wrap items-center gap-2">
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                aria-label="Design name"
                autoFocus
                className="rounded-lg border border-brown/50 bg-white px-3 py-1.5 text-lg font-bold outline-none focus:ring-2 focus:ring-plum"
              />
              <Button type="submit" size="sm">Save</Button>
              <button type="button" onClick={() => setEditing(false)} className="text-sm font-semibold text-brown/70 hover:underline">Cancel</button>
            </form>
          ) : (
            <h2 className="mt-1 flex flex-wrap items-center gap-3 text-2xl font-bold">
              {design.name}
              <button
                type="button"
                onClick={() => { setName(design.name); setEditing(true) }}
                className="text-sm font-semibold text-plum hover:underline"
              >
                Rename
              </button>
            </h2>
          )}
          {message && <p className="text-sm text-red-700">{message}</p>}
          <p className="text-brown/70">
            From <Link to={`/reports/${design.reportId}`} className="underline">{design.site}</Link> · saved {formatDate(design.date)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={() => downloadImage(design.image, design.name)}>Download</Button>
          <Button variant="secondary" size="sm" to={`/reports/${design.reportId}/${design.kind === 'redesign' ? 'redesign' : 'fix'}`}>
            Compare with original
          </Button>
          <button type="button" onClick={() => setConfirmDelete(true)} className="px-2 text-sm font-semibold text-red-700 hover:underline">
            Delete
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-xl bg-white p-2 shadow">
          <img src={design.image} alt={design.name} className="w-full rounded-lg" />
        </div>
        <Card>
          <h3 className="font-semibold">What was fixed ({design.fixes.length})</h3>
          <ul className="mt-3 space-y-3">
            {design.fixes.map(fix => (
              <li key={fix.issueId} className="text-sm">
                <span className="font-semibold">{fix.issueId}. {fix.title}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded px-2 py-0.5 font-semibold ${['note', 'skipped'].includes(fix.mode) ? 'bg-peach text-plum' : 'bg-green-100 text-green-800'}`}>
                    {modeLabels[fix.mode]}
                  </span>
                  {fix.before && fix.after && <span>{fix.before.toFixed(1)}:1 → <strong>{fix.after.toFixed(1)}:1</strong></span>}
                </span>
                {fix.fix && <span className="mt-1 block text-xs text-brown/70">{fix.fix}</span>}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        danger
        title="Delete this design?"
        message={`“${design.name}” will be removed from your account.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

export default SavedDesignView
