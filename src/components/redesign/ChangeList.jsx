import SeverityBadge from '../report/SeverityBadge'

// Side panel listing every fix in the redesign. Clicking one zooms to it.
function ChangeList({ changes, activeId, onSelect, onClear }) {
  return (
    <aside className="flex min-h-0 flex-col rounded-xl bg-white shadow">
      <div className="flex items-center justify-between border-b border-peach px-4 py-3">
        <h3 className="font-semibold">
          What changed <span className="font-normal text-brown/70">({changes.length})</span>
        </h3>
        {activeId && (
          <button type="button" onClick={onClear} className="text-xs font-semibold text-plum hover:underline">
            Show all
          </button>
        )}
      </div>

      <ol className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        {changes.map((change, index) => {
          const active = change.id === activeId

          return (
            <li key={change.id}>
              <button
                type="button"
                onClick={() => (active ? onClear() : onSelect(change.id))}
                aria-pressed={active}
                className={`flex w-full gap-3 rounded-lg p-3 text-left transition-colors ${
                  active ? 'bg-peach/70 ring-2 ring-plum' : 'hover:bg-cream'
                }`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-plum text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{change.title}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={change.severity} />
                    <span className="text-xs capitalize text-brown/70">{change.category}</span>
                  </span>
                  <span className={`mt-2 block text-sm text-brown/80 ${active ? '' : 'line-clamp-2'}`}>
                    <span className="font-semibold">Fix: </span>
                    {change.fix}
                  </span>
                  {active && (
                    <span className="mt-1 block text-xs text-brown/70">Was: {change.explanation}</span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <p className="border-t border-peach px-4 py-2 text-xs text-brown/70">
        Click a change to zoom to it. Press Esc to clear.
      </p>
    </aside>
  )
}

export default ChangeList
