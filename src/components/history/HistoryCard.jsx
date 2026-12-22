import ActionsMenu from './ActionsMenu'
import IssueCounts from './IssueCounts'
import ScorePill from './ScorePill'
import { formatDate } from '../../utils/historyStore'

function Thumbnail({ entry }) {
  if (entry.thumbnail) {
    return <img src={entry.thumbnail} alt="" className="aspect-[8/5] w-full rounded-lg object-cover" />
  }

  return (
    <div className="flex aspect-[8/5] w-full items-center justify-center rounded-lg bg-peach text-4xl">
      🖼️
    </div>
  )
}

function HistoryCard({ entry, selected, onToggleSelect, actions }) {
  return (
    <article
      className={`group relative flex flex-col rounded-xl bg-white p-4 shadow transition-shadow hover:shadow-lg ${
        selected ? 'ring-2 ring-plum' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => actions.onDetails(entry)}
        className="block text-left focus-visible:outline-none"
        aria-label={`View details for ${entry.site}`}
      >
        <Thumbnail entry={entry} />
      </button>

      <label className="absolute left-6 top-6 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-white/90 shadow">
        <input
          type="checkbox"
          checked={selected}
          onChange={() => onToggleSelect(entry.id)}
          aria-label={`Select ${entry.site}`}
          className="h-4 w-4 accent-plum"
        />
      </label>

      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{entry.site}</h3>
          <p className="truncate text-sm text-brown/70">
            {entry.url === 'upload' ? 'Uploaded screenshot' : entry.url} · {formatDate(entry.date)}
          </p>
        </div>
        <ScorePill score={entry.score} />
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <IssueCounts counts={entry.issueCounts} />
        <ActionsMenu entry={entry} {...actions} />
      </div>

      {!entry.hasFullReport && (
        <p className="mt-3 rounded-md bg-cream px-2 py-1 text-xs text-brown/70">Archived · summary only</p>
      )}
    </article>
  )
}

export default HistoryCard
