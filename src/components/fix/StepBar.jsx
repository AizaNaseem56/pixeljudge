// The row of steps at the top: one per issue, then "Finish".
// Green = this issue was changed, grey = left as it is, plum = the current step.
function StepBar({ issues, results, step, onStep }) {
  const finish = issues.length

  return (
    <nav aria-label="Fix steps" className="overflow-x-auto rounded-xl bg-white p-3 shadow">
      <ol className="flex min-w-max items-center gap-2">
        {issues.map((issue, index) => {
          const changed = results[index]?.changed
          const current = index === step
          return (
            <li key={issue.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onStep(index)}
                aria-current={current ? 'step' : undefined}
                title={issue.title}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  current ? 'bg-plum text-white' : changed ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-cream hover:bg-peach'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/80 text-xs text-plum">
                  {changed ? '✓' : index + 1}
                </span>
                <span className="max-w-36 truncate">{issue.title}</span>
              </button>
              <span aria-hidden="true" className="text-brown/40">›</span>
            </li>
          )
        })}
        <li>
          <button
            type="button"
            onClick={() => onStep(finish)}
            aria-current={step === finish ? 'step' : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              step === finish ? 'bg-plum text-white' : 'bg-cream hover:bg-peach'
            }`}
          >
            Finish &amp; download
          </button>
        </li>
      </ol>
    </nav>
  )
}

export default StepBar
