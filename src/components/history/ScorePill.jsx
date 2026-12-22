import { scoreLabel } from '../../utils/historyStore'

// Score badge used across history cards, table and details.
// Colour follows the app's existing score style (plum = good, blush = weaker),
// and the label is always shown so the meaning never depends on colour alone.
function ScorePill({ score, showLabel = false }) {
  const tone =
    score >= 80 ? 'bg-plum text-white' : score >= 65 ? 'bg-mauve text-white' : 'bg-blush text-brown'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${tone}`}>
      {score}
      {showLabel && <span className="text-xs font-medium opacity-90">· {scoreLabel(score)}</span>}
    </span>
  )
}

export default ScorePill
