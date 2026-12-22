import { useState } from 'react'
import { Link } from 'react-router-dom'

const itemClass = 'block w-full px-4 py-2 text-left text-sm hover:bg-peach/50 disabled:cursor-not-allowed disabled:opacity-50'

// "⋯" menu with the actions for one report.
function ActionsMenu({ entry, onDetails, onShare, onExport, onDelete }) {
  const [open, setOpen] = useState(false)

  function run(action) {
    setOpen(false)
    action(entry)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Actions for ${entry.site}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold hover:bg-peach focus-visible:ring-2 focus-visible:ring-plum"
      >
        ⋯
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 z-30 mt-1 w-52 rounded-lg bg-white py-2 shadow-lg">
            {entry.hasFullReport ? (
              <Link role="menuitem" to={`/reports/${entry.reportId}`} className={itemClass}>
                Open full report
              </Link>
            ) : (
              <button role="menuitem" type="button" disabled className={itemClass} title="Only a summary is kept for archived reports">
                Full report archived
              </button>
            )}
            <button role="menuitem" type="button" onClick={() => run(onDetails)} className={itemClass}>
              View details
            </button>
            <button role="menuitem" type="button" onClick={() => run(onShare)} disabled={!entry.hasFullReport} className={itemClass}>
              Copy share link
            </button>
            <button role="menuitem" type="button" onClick={() => run(onExport)} className={itemClass}>
              Download summary (JSON)
            </button>
            <div className="my-1 border-t border-peach" />
            <button role="menuitem" type="button" onClick={() => run(onDelete)} className={`${itemClass} text-red-700`}>
              Delete report
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ActionsMenu
