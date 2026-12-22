import { useState } from 'react'
import ScreenshotToolbar from './ScreenshotToolbar'
import AnnotatedScreenshot from './AnnotatedScreenshot'
import IssueNavigation from './IssueNavigation'
import IssueDetailPanel from './IssueDetailPanel'

const MIN_ZOOM = 0.5
const MAX_ZOOM = 3
const ZOOM_STEP = 0.25

function IssueInspector({ imageSrc, issues, notice }) {
  const [selectedId, setSelectedId] = useState(issues[0]?.id ?? null)
  const [zoom, setZoom] = useState(1)

  if (issues.length === 0) {
    return null
  }

  const selectedIndex = issues.findIndex(issue => issue.id === selectedId)
  const selectedIssue = issues[selectedIndex]

  function changeZoom(amount) {
    setZoom(current => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current + amount)))
  }

  function goToIssue(step) {
    const nextIndex = (selectedIndex + step + issues.length) % issues.length
    setSelectedId(issues[nextIndex].id)
  }

  function handleReset() {
    setZoom(1)
    setSelectedId(issues[0].id)
  }

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold">Visual issue inspector</h3>

      {notice && (
        <p className="mb-4 rounded-lg bg-white/70 p-3 text-sm">{notice}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <ScreenshotToolbar
            zoom={zoom}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            onZoomIn={() => changeZoom(ZOOM_STEP)}
            onZoomOut={() => changeZoom(-ZOOM_STEP)}
            onFit={() => setZoom(1)}
            onReset={handleReset}
          />
          <AnnotatedScreenshot
            imageSrc={imageSrc}
            issues={issues}
            selectedId={selectedId}
            onSelect={setSelectedId}
            zoom={zoom}
          />
        </div>

        <div className="space-y-4">
          <IssueNavigation
            current={selectedIndex + 1}
            total={issues.length}
            onPrevious={() => goToIssue(-1)}
            onNext={() => goToIssue(1)}
          />
          <IssueDetailPanel issue={selectedIssue} />
        </div>
      </div>
    </section>
  )
}

export default IssueInspector