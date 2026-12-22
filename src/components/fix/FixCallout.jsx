import Button from '../ui/Button'

// Card on the report page that sends the user to the step-by-step Fix editor.
function FixCallout({ reportId, issueCount, imageState }) {
  const steps = [
    { icon: '🎨', title: 'Change colours', text: 'Make faint text and buttons pass WCAG 4.5:1.' },
    { icon: '🔤', title: 'Change text & font', text: 'Rewrite text with a new font, size or weight.' },
    { icon: '↕️', title: 'Move things', text: 'Fix spacing by moving a part of the page.' },
    { icon: '⬇️', title: 'Download', text: 'Get a ready-to-use corrected screenshot.' },
  ]

  return (
    <section className="rounded-xl bg-plum p-6 text-white shadow">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">Fix these {issueCount} issues on your screenshot</h3>
          <p className="mt-1 text-sm text-white/80">
            Go through the issues one step at a time. Every step starts with a suggested fix that you can change.
          </p>
        </div>
        <Button to={`/reports/${reportId}/fix`} state={imageState} variant="secondary">
          Fix step by step →
        </Button>
      </div>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-lg bg-white/10 p-3">
            <p className="font-semibold">
              <span aria-hidden="true">{step.icon}</span> {index + 1}. {step.title}
            </p>
            <p className="mt-1 text-sm text-white/80">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default FixCallout
