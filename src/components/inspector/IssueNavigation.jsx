import Button from '../ui/Button'

function IssueNavigation({ current, total, onPrevious, onNext }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 shadow print:hidden">
      <Button variant="outline" size="sm" onClick={onPrevious}>
        ← Previous
      </Button>
      <p className="text-sm font-medium">
        Issue {current} of {total}
      </p>
      <Button variant="outline" size="sm" onClick={onNext}>
        Next →
      </Button>
    </div>
  )
}

export default IssueNavigation