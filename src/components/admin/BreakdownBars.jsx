// Labelled horizontal bars, e.g. users per plan. Each row names its category,
// so colour never has to carry meaning.
function BreakdownBars({ rows, formatValue = value => value }) {
  const max = Math.max(...rows.map(row => row.value), 1)
  const total = rows.reduce((sum, row) => sum + row.value, 0)

  return (
    <ul className="space-y-4">
      {rows.map(row => (
        <li key={row.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium">{row.label}</span>
            <span className="tabular-nums">
              <span className="font-semibold">{formatValue(row.value)}</span>
              <span className="ml-1 text-brown/60">({total ? Math.round((row.value / total) * 100) : 0}%)</span>
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-peach">
            <div className="h-2.5 rounded-full bg-plum" style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default BreakdownBars
