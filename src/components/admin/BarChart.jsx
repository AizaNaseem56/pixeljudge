import { useState } from 'react'

// Single-series vertical bar chart in the brand plum.
// - hover or focus a bar to see its value
// - the highest and latest values are labelled directly
// - "Show as table" gives the same numbers without the chart
function BarChart({ data, formatValue = value => value, height = 200, label }) {
  const [active, setActive] = useState(null)
  const [showTable, setShowTable] = useState(false)

  const max = Math.max(...data.map(item => item.value), 1)
  const peakIndex = data.findIndex(item => item.value === max)
  const lastIndex = data.length - 1
  const gridLines = [0.25, 0.5, 0.75, 1]

  return (
    <figure>
      <div className="relative" style={{ height }} role="img" aria-label={label}>
        {gridLines.map(line => (
          <div
            key={line}
            className="absolute inset-x-0 border-t border-brown/10"
            style={{ bottom: `${line * 100}%` }}
            aria-hidden="true"
          />
        ))}

        <div className="absolute inset-0 flex items-end gap-[2px]">
          {data.map((item, index) => {
            const heightPercent = (item.value / max) * 100
            const showLabel = index === peakIndex || index === lastIndex || index === active

            return (
              <button
                key={item.label}
                type="button"
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                aria-label={`${item.label}: ${formatValue(item.value)}`}
                className="group relative flex h-full flex-1 items-end justify-center focus-visible:outline-none"
              >
                <span
                  className={`block w-full max-w-10 rounded-t transition-colors ${
                    active === null || active === index ? 'bg-plum' : 'bg-plum/45'
                  } group-focus-visible:ring-2 group-focus-visible:ring-mauve`}
                  style={{ height: `${heightPercent}%` }}
                />
                {showLabel && (
                  <span
                    className={`pointer-events-none absolute whitespace-nowrap text-xs font-semibold ${
                      active === index ? 'z-10 -translate-y-1 rounded bg-brown px-2 py-1 text-white shadow' : 'text-brown'
                    }`}
                    style={{ bottom: `calc(${heightPercent}% + 4px)` }}
                  >
                    {active === index ? `${item.label}: ${formatValue(item.value)}` : formatValue(item.value)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-2 flex gap-[2px] text-[11px] text-brown/70" aria-hidden="true">
        {data.map((item, index) => (
          <span key={item.label} className="flex-1 truncate text-center">
            {data.length > 12 && index % 2 === 1 && index !== lastIndex ? '' : item.short ?? item.label}
          </span>
        ))}
      </div>

      <figcaption className="mt-3">
        <button
          type="button"
          onClick={() => setShowTable(!showTable)}
          className="text-xs font-semibold text-plum hover:underline"
        >
          {showTable ? 'Hide table' : 'Show as table'}
        </button>
        {showTable && (
          <table className="mt-2 w-full text-left text-sm">
            <tbody className="divide-y divide-peach">
              {data.map(item => (
                <tr key={item.label}>
                  <td className="py-1">{item.label}</td>
                  <td className="py-1 text-right font-semibold tabular-nums">{formatValue(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </figcaption>
    </figure>
  )
}

export default BarChart
