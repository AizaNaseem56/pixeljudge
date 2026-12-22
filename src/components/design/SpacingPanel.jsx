import CheckResult from './CheckResult'
import { checkSpacing, isOnGrid } from '../../utils/designChecks'

const measurements = [
  { key: 'cardGap', label: 'Gap between cards' },
  { key: 'sectionGap', label: 'Space between sections' },
  { key: 'buttonPadding', label: 'Button padding (top and bottom)' },
  { key: 'pageMargin', label: 'Page side margin' },
]

const FULL_BAR = 80

function SpacingPanel({ spacing }) {
  const checks = checkSpacing(spacing)

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 text-sm font-semibold">Measured spacing</h4>

        <div className="space-y-3">
          {measurements.map(item => {
            const value = spacing[item.key]

            return (
              <div key={item.key}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{item.label}</span>
                  <span className="font-semibold">{value}px</span>
                </div>

                <div className="h-2.5 rounded-full bg-peach">
                  <div
                    className="h-2.5 rounded-full bg-plum"
                    style={{ width: `${Math.min((value / FULL_BAR) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Spacing values found</h4>

        <div className="flex flex-wrap gap-2">
          {spacing.values.map((value, index) => (
            <span
              key={`${value}-${index}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isOnGrid(value) ? 'bg-peach' : 'bg-brown text-white'
              }`}
            >
              {value}px{isOnGrid(value) ? '' : ' (off-grid)'}
            </span>
          ))}
        </div>

        <p className="mt-2 text-xs text-brown/70">
          Values that are multiples of 4px follow a standard spacing grid.
        </p>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Feedback</h4>
        <ul className="space-y-2">
          {checks.map(check => (
            <CheckResult key={check.id} check={check} />
          ))}
        </ul>
      </div>
    </div>
  )
}

export default SpacingPanel