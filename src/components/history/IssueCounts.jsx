import { severityStyles } from '../../data/severity'

const levels = [
  { id: 'critical', short: 'Critical' },
  { id: 'high', short: 'High' },
  { id: 'medium', short: 'Medium' },
  { id: 'low', short: 'Low' },
]

// Compact row of issue counts by severity, e.g. "1 Critical · 2 Medium".
function IssueCounts({ counts }) {
  const shown = levels.filter(level => counts[level.id] > 0)

  if (shown.length === 0) {
    return <span className="text-sm text-brown/70">No issues</span>
  }

  return (
    <span className="flex flex-wrap gap-1.5">
      {shown.map(level => (
        <span
          key={level.id}
          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${severityStyles[level.id]}`}
        >
          {counts[level.id]} {level.short}
        </span>
      ))}
    </span>
  )
}

export default IssueCounts
