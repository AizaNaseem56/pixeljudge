import { formatRatio } from '../../utils/colorHelpers'

function getVerdict(ratio) {
  if (ratio >= 7) return 'Excellent'
  if (ratio >= 4.5) return 'Good'
  if (ratio >= 3) return 'Low'
  return 'Poor'
}

function ContrastRatioCard({ ratio }) {
  return (
    <div className="rounded-xl bg-peach/50 p-5 text-center">
      <p className="text-sm text-brown/70">Contrast ratio</p>
      <p className="mt-1 text-4xl font-bold text-plum">{formatRatio(ratio)} : 1</p>
      <p className="mt-1 text-sm font-semibold">{getVerdict(ratio)}</p>
    </div>
  )
}

export default ContrastRatioCard