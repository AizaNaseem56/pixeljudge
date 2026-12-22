import { getWcagResults } from '../../utils/colorHelpers'

function appliesTo(result, large) {
  if (result.id === 'ui') return true
  return large ? result.id.endsWith('large') : result.id.endsWith('normal')
}

function WCAGResult({ ratio, large = false }) {
  const results = getWcagResults(ratio)

  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold">WCAG results</h4>
      <p className="mb-2 text-xs text-brown/70">
        Highlighted rows apply to your text size ({large ? 'large' : 'normal'} text).
      </p>

      <ul className="space-y-2">
        {results.map(result => (
          <li
            key={result.id}
            className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
              appliesTo(result, large) ? 'bg-cream ring-1 ring-plum/30' : 'bg-cream/50 text-brown/60'
            }`}
          >
            <span>
              <span className="font-semibold">{result.level}</span> · {result.textType}
              <span className="block text-xs text-brown/70">Needs {result.required} : 1</span>
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                result.passed ? 'bg-plum text-white' : 'bg-blush text-brown'
              }`}
            >
              {result.passed ? '✓ Pass' : '✕ Fail'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default WCAGResult