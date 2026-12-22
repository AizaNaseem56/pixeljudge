import { useEffect } from 'react'
import Button from '../ui/Button'
import ScoreProgressBar from '../report/ScoreProgressBar'
import SeverityBadge from '../report/SeverityBadge'
import ScorePill from './ScorePill'
import { focusAreas } from '../../data/focusAreas'
import { getRedesign } from '../../data/redesigns'
import { formatDate } from '../../utils/historyStore'

const levels = ['critical', 'high', 'medium', 'low']

// Slide-in panel with the details of one report.
function ReportDetailsPanel({ entry, onClose, onShare, onExport, onDelete, shareMessage }) {
  useEffect(() => {
    if (!entry) return

    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [entry, onClose])

  if (!entry) {
    return null
  }

  const hasRedesign = entry.hasFullReport && getRedesign(entry.reportId) !== null

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-brown/40" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-title"
        className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-cream shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-peach bg-white px-6 py-4">
          <div>
            <h2 id="details-title" className="text-lg font-bold">{entry.site}</h2>
            <p className="text-sm text-brown/70">
              {entry.url === 'upload' ? 'Uploaded screenshot' : entry.url} · {formatDate(entry.date)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-8 w-8 items-center justify-center rounded-full text-xl hover:bg-peach"
          >
            ×
          </button>
        </div>

        <div className="space-y-6 p-6">
          {entry.thumbnail && (
            <img src={entry.thumbnail} alt={`Screenshot of ${entry.site}`} className="w-full rounded-xl shadow" />
          )}

          <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow">
            <span className="text-sm text-brown/70">Overall design score</span>
            <ScorePill score={entry.score} showLabel />
          </div>

          <section className="rounded-xl bg-white p-4 shadow">
            <h3 className="mb-3 font-semibold">Score breakdown</h3>
            <div className="space-y-3">
              {focusAreas.map(area => (
                <ScoreProgressBar key={area.id} label={area.label} value={entry.scores[area.id]} />
              ))}
            </div>
          </section>

          <section className="rounded-xl bg-white p-4 shadow">
            <h3 className="mb-3 font-semibold">{entry.issueTotal} issues found</h3>
            <div className="grid grid-cols-4 gap-2 text-center">
              {levels.map(level => (
                <div key={level} className="rounded-lg bg-cream p-2">
                  <p className="text-xl font-bold">{entry.issueCounts[level]}</p>
                  <div className="mt-1 scale-90"><SeverityBadge severity={level} /></div>
                </div>
              ))}
            </div>

            {entry.topIssues.length > 0 && (
              <>
                <h4 className="mb-2 mt-4 text-sm font-semibold">Top issues</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {entry.topIssues.map(issue => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {!entry.hasFullReport && (
            <p className="rounded-lg bg-white/70 p-3 text-sm">
              This is an archived report. Only the summary is kept, so the full report and share links are
              not available.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {entry.hasFullReport && <Button to={`/reports/${entry.reportId}`}>Open full report</Button>}
            {hasRedesign && (
              <Button to={`/reports/${entry.reportId}/redesign`} variant="outline">View redesign</Button>
            )}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-peach pt-4">
            <Button variant="secondary" size="sm" onClick={() => onShare(entry)} disabled={!entry.hasFullReport}>
              {shareMessage || 'Copy share link'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onExport(entry)}>
              Download summary
            </Button>
            <button
              type="button"
              onClick={() => onDelete(entry)}
              className="ml-auto rounded-lg px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default ReportDetailsPanel
