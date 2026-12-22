import { severityStyles, severityLabels } from '../../data/severity'

function SeverityBadge({ severity }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${severityStyles[severity]}`}>
      {severityLabels[severity]}
    </span>
  )
}

export default SeverityBadge