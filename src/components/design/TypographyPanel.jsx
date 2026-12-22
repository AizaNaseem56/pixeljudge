import CheckResult from './CheckResult'
import { checkTypography } from '../../utils/designChecks'

const levels = [
  { key: 'h1', label: 'Heading 1' },
  { key: 'h2', label: 'Heading 2' },
  { key: 'body', label: 'Body text' },
  { key: 'small', label: 'Small text' },
]

function InfoTile({ label, value }) {
  return (
    <div className="rounded-xl bg-peach/50 p-4">
      <p className="text-xs text-brown/70">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  )
}

function TypographyPanel({ typography }) {
  const checks = checkTypography(typography)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <InfoTile label="Fonts used" value={typography.fonts.join(', ')} />
        <InfoTile label="Body text size" value={`${typography.sizes.body}px`} />
        <InfoTile label="Line height" value={String(typography.lineHeight)} />
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Type scale (heading hierarchy)</h4>

        <div className="space-y-2 rounded-xl bg-cream p-4">
          {levels.map(level => (
            <div
              key={level.key}
              className="flex items-baseline justify-between gap-4 border-b border-brown/10 pb-2 last:border-0 last:pb-0"
            >
              <span
                className="truncate"
                style={{
                  fontSize: `${typography.sizes[level.key]}px`,
                  lineHeight: 1.2,
                  fontFamily: `${typography.fonts[0]}, sans-serif`,
                }}
              >
                The quick brown fox
              </span>
              <span className="shrink-0 text-xs text-brown/70">
                {level.label} · {typography.sizes[level.key]}px
              </span>
            </div>
          ))}
        </div>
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

export default TypographyPanel