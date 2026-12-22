import ActionsMenu from './ActionsMenu'
import IssueCounts from './IssueCounts'
import ScorePill from './ScorePill'
import { formatDate } from '../../utils/historyStore'

function HistoryTable({ entries, selectedIds, onToggleSelect, onToggleAll, actions }) {
  const allSelected = entries.length > 0 && entries.every(entry => selectedIds.includes(entry.id))

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-cream text-xs uppercase tracking-wide text-brown/70">
          <tr>
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                aria-label="Select all reports"
                className="h-4 w-4 accent-plum"
              />
            </th>
            <th className="px-4 py-3 font-semibold">Website</th>
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold">Score</th>
            <th className="px-4 py-3 font-semibold">Issues</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="w-12 px-4 py-3"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>

        <tbody className="divide-y divide-peach">
          {entries.map(entry => {
            const selected = selectedIds.includes(entry.id)

            return (
              <tr key={entry.id} className={selected ? 'bg-peach/40' : 'hover:bg-cream/60'}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggleSelect(entry.id)}
                    aria-label={`Select ${entry.site}`}
                    className="h-4 w-4 accent-plum"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => actions.onDetails(entry)}
                    className="flex items-center gap-3 text-left hover:text-plum"
                  >
                    {entry.thumbnail ? (
                      <img src={entry.thumbnail} alt="" className="h-10 w-16 rounded object-cover" />
                    ) : (
                      <span className="flex h-10 w-16 items-center justify-center rounded bg-peach">🖼️</span>
                    )}
                    <span>
                      <span className="block font-semibold">{entry.site}</span>
                      <span className="block text-xs text-brown/70">
                        {entry.url === 'upload' ? 'Uploaded screenshot' : entry.url}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="whitespace-nowrap px-4 py-3">{formatDate(entry.date)}</td>
                <td className="px-4 py-3"><ScorePill score={entry.score} /></td>
                <td className="px-4 py-3"><IssueCounts counts={entry.issueCounts} /></td>
                <td className="px-4 py-3 text-xs">
                  {entry.hasFullReport ? (
                    <span className="rounded-full bg-cream px-2 py-1 font-semibold text-plum">Full report</span>
                  ) : (
                    <span className="rounded-full bg-cream px-2 py-1 text-brown/70">Archived</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <ActionsMenu entry={entry} {...actions} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default HistoryTable
