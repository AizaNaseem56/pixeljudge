const styles = {
  good: 'bg-plum text-white',
  warn: 'bg-mauve text-white',
  bad: 'bg-brown text-white',
}

const labels = {
  good: '✓ Good',
  warn: '! Improve',
  bad: '✕ Fix',
}

function CheckResult({ check }) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-lg bg-cream p-3">
      <div>
        <p className="text-sm font-semibold">
          {check.title} <span className="font-normal text-brown/70">· {check.value}</span>
        </p>
        <p className="mt-1 text-sm text-brown/80">{check.message}</p>
      </div>

      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${styles[check.status]}`}>
        {labels[check.status]}
      </span>
    </li>
  )
}

export default CheckResult