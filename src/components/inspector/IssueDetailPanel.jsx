import IssueCard from '../report/IssueCard'
import Card from '../ui/Card'

function describeLocation(box) {
  const centerX = box.x + box.w / 2
  const centerY = box.y + box.h / 2

  const horizontal = centerX < 33 ? 'left' : centerX < 66 ? 'center' : 'right'
  const vertical = centerY < 33 ? 'top' : centerY < 66 ? 'middle' : 'bottom'

  if (horizontal === 'center' && vertical === 'middle') {
    return 'center of the page'
  }

  return `${vertical} ${horizontal} of the page`
}

function IssueDetailPanel({ issue }) {
  if (!issue) {
    return (
      <Card>
        <p className="text-sm text-brown/70">Select a marker to see its details.</p>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      <IssueCard issue={issue} />
      <p className="px-1 text-sm text-brown/70">
        Location: {describeLocation(issue.box)}
      </p>
    </div>
  )
}

export default IssueDetailPanel