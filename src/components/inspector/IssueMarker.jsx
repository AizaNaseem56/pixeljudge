import { severityStyles } from '../../data/severity'

function IssueMarker({ issue, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(issue.id)}
      aria-label={`Issue ${issue.id}: ${issue.title}`}
      aria-pressed={selected}
      style={{ left: `${issue.box.x}%`, top: `${issue.box.y}%` }}
      className={`absolute z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-sm font-bold shadow-lg transition-transform ${
        severityStyles[issue.severity]
      } ${selected ? 'scale-125 ring-4 ring-white/70' : 'hover:scale-110'}`}
    >
      {issue.id}
    </button>
  )
}

export default IssueMarker