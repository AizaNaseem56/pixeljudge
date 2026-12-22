import { useCallback, useEffect, useMemo, useState } from 'react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import StatCard from '../components/dashboard/StatCard'
import HistoryFilters from '../components/history/HistoryFilters'
import HistoryCard from '../components/history/HistoryCard'
import HistoryTable from '../components/history/HistoryTable'
import ReportDetailsPanel from '../components/history/ReportDetailsPanel'
import { useReportHistory } from '../hooks/useReportHistory'
import { applyFilters, defaultFilters, isFiltered } from '../utils/historyFilters'
import { removeFromHistory } from '../utils/historyStore'
import { copyText, exportHistoryCsv, exportReportSummary, reportLink } from '../utils/exportHelpers'
import { currentMonthKey } from '../utils/accountStore'

function ReportHistory() {
  const { items: history, status, error: loadError } = useReportHistory()
  const [filters, setFilters] = useState(defaultFilters)
  const [view, setView] = useState('cards')
  const [selectedIds, setSelectedIds] = useState([])
  const [detailsId, setDetailsId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [notice, setNotice] = useState('')

  const visible = useMemo(() => applyFilters(history, filters), [history, filters])
  const detailsEntry = history.find(entry => entry.id === detailsId) ?? null
  const selectedEntries = history.filter(entry => selectedIds.includes(entry.id))

  // Hide notices after a few seconds.
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(timer)
  }, [notice])

  const closeDetails = useCallback(() => setDetailsId(null), [])

  function toggleSelect(id) {
    setSelectedIds(ids => (ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]))
  }

  function toggleAll() {
    const visibleIds = visible.map(entry => entry.id)
    const allSelected = visibleIds.every(id => selectedIds.includes(id))
    setSelectedIds(allSelected ? selectedIds.filter(id => !visibleIds.includes(id)) : [...new Set([...selectedIds, ...visibleIds])])
  }

  async function handleShare(entry) {
    const copied = await copyText(reportLink(entry))
    setNotice(copied ? `Link to ${entry.site} copied` : 'Could not copy the link')
  }

  async function confirmDelete() {
    const ids = pendingDelete.map(entry => entry.id)
    setPendingDelete(null)
    try {
      await removeFromHistory(ids)
      setSelectedIds(current => current.filter(id => !ids.includes(id)))
      if (ids.includes(detailsId)) setDetailsId(null)
      setNotice(ids.length === 1 ? 'Report deleted' : `${ids.length} reports deleted`)
    } catch (deleteError) {
      setNotice(deleteError.message)
    }
  }

  const actions = {
    onDetails: entry => setDetailsId(entry.id),
    onShare: handleShare,
    onExport: exportReportSummary,
    onDelete: entry => setPendingDelete([entry]),
  }

  const scores = history.map(entry => entry.score)
  const average = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : '–'
  const best = scores.length ? Math.max(...scores) : '–'
  const monthKey = currentMonthKey()
  const thisMonth = history.filter(entry => entry.date.startsWith(monthKey)).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Report history</h2>
          <p className="text-brown/70">Search, compare and manage your past design reviews.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => exportHistoryCsv(visible)} disabled={visible.length === 0}>
            Export CSV
          </Button>
          <Button to="/analyze">New analysis</Button>
        </div>
      </div>

      {status === 'loading' ? (
        <Card>
          <p className="py-8 text-center text-brown/70">Loading your reports…</p>
        </Card>
      ) : status === 'error' && history.length === 0 ? (
        <Card>
          <EmptyState icon="⚠️" title="Could not load reports" text={loadError} />
        </Card>
      ) : history.length === 0 ? (
        <Card>
          <EmptyState
            icon="🗂️"
            title="No reports yet"
            text="Every analysis you run is saved here so you can come back to it."
            actionLabel="Start your first analysis"
            actionTo="/analyze"
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total reports" value={history.length} />
            <StatCard label="This month" value={thisMonth} />
            <StatCard label="Average score" value={average} />
            <StatCard label="Best score" value={best} />
          </div>

          <HistoryFilters filters={filters} onChange={setFilters} view={view} onViewChange={setView} />

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-brown/70" aria-live="polite">
              Showing {visible.length} of {history.length} reports
              {isFiltered(filters) && (
                <button type="button" onClick={() => setFilters(defaultFilters)} className="ml-2 font-semibold text-plum hover:underline">
                  Clear filters
                </button>
              )}
            </p>

            {selectedEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-plum px-3 py-2 text-white">
                <span className="font-semibold">{selectedEntries.length} selected</span>
                <button type="button" onClick={() => exportHistoryCsv(selectedEntries)} className="rounded-md px-2 py-1 hover:bg-white/15">
                  Export CSV
                </button>
                <button type="button" onClick={() => setPendingDelete(selectedEntries)} className="rounded-md px-2 py-1 hover:bg-white/15">
                  Delete
                </button>
                <button type="button" onClick={() => setSelectedIds([])} className="rounded-md px-2 py-1 hover:bg-white/15">
                  Clear
                </button>
              </div>
            )}
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState icon="🔍" title="No reports match" text="Try a different search or clear the filters." />
            </Card>
          ) : view === 'cards' ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map(entry => (
                <HistoryCard
                  key={entry.id}
                  entry={entry}
                  selected={selectedIds.includes(entry.id)}
                  onToggleSelect={toggleSelect}
                  actions={actions}
                />
              ))}
            </div>
          ) : (
            <HistoryTable
              entries={visible}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleAll={toggleAll}
              actions={actions}
            />
          )}
        </>
      )}

      <ReportDetailsPanel
        entry={detailsEntry}
        onClose={closeDetails}
        onShare={handleShare}
        onExport={exportReportSummary}
        onDelete={entry => setPendingDelete([entry])}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        danger
        title={pendingDelete?.length > 1 ? `Delete ${pendingDelete.length} reports?` : 'Delete this report?'}
        message={
          pendingDelete?.length > 1
            ? 'These reports will be permanently deleted from the database. Analyses already used this month are not refunded.'
            : `"${pendingDelete?.[0]?.site}" will be permanently deleted from the database. Analyses already used this month are not refunded.`
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {notice && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-brown px-5 py-3 text-sm text-white shadow-xl">
          {notice}
        </div>
      )}
    </div>
  )
}

export default ReportHistory
