import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import StepBar from '../components/fix/StepBar'
import EditPreview from '../components/fix/EditPreview'
import ToolPanel from '../components/fix/ToolPanel'
import FinishStep from '../components/fix/FinishStep'
import { useReport } from '../hooks/useReport'
import { loadImage, makeSourceCanvas, renderEdits, suggestEdit } from '../utils/imageEditor'
import { sampleWebsites } from '../data/sampleWebsites'

// Fix editor: go through the report's issues one step at a time, fix each one
// on the screenshot (colours, text and font, position), then download or save it.
function FixEditor() {
  const { reportId } = useParams()
  const location = useLocation()
  const { report, loading, error } = useReport(reportId)

  if (loading) return <p className="text-brown/70">Loading…</p>
  if (!report) {
    return (
      <Card>
        <EmptyState icon="🔍" title="Report not found" text={error || 'We could not find this report.'} actionLabel="New analysis" actionTo="/analyze" />
      </Card>
    )
  }

  // Same image the report page shows.
  const original = report.image ?? location.state?.image ?? sampleWebsites[0].image
  return <Editor key={reportId} reportId={reportId} report={report} original={original} backState={location.state} />
}

function Editor({ reportId, report, original, backState }) {
  const issues = report.issues
  const [source, setSource] = useState(null) // the original screenshot on a canvas
  const [edits, setEdits] = useState([]) // one edit per issue
  const [step, setStep] = useState(0) // issue index; issues.length = Finish
  const [loadError, setLoadError] = useState('')

  // 1. Load the screenshot and make a suggested fix for every issue.
  useEffect(() => {
    let cancelled = false
    loadImage(original)
      .then(image => {
        if (cancelled) return
        const canvas = makeSourceCanvas(image)
        setSource(canvas)
        setEdits(issues.map(issue => suggestEdit(issue, canvas)))
      })
      .catch(imageError => !cancelled && setLoadError(imageError.message))
    return () => {
      cancelled = true
    }
  }, [original, issues])

  // 2. Every time an edit changes, apply all edits to a fresh copy.
  const rendered = useMemo(() => (source && edits.length ? renderEdits(source, edits) : null), [source, edits])

  if (loadError) return <p className="text-red-700">{loadError}</p>
  if (!rendered) return <p className="text-brown/70">Preparing the editor…</p>

  const finish = issues.length
  const edit = edits[step]

  function changeEdit(changes) {
    setEdits(list => list.map((item, index) => (index === step ? { ...item, ...changes } : item)))
  }

  // Re-runs the automatic suggestion for the current area (keeps the chosen tool).
  function suggestAgain() {
    const fresh = suggestEdit(issues[step], source, edit.box)
    changeEdit({ textColour: fresh.textColour, backgroundColour: fresh.backgroundColour })
  }

  function goTo(index) {
    setStep(Math.max(0, Math.min(finish, index)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to={`/reports/${reportId}`} state={backState} className="text-sm font-semibold text-plum hover:underline">
            ← Back to report
          </Link>
          <h2 className="mt-1 text-2xl font-bold">Fix {report.site} step by step</h2>
          <p className="max-w-2xl text-brown/70">
            Each step is one issue PixelJudge found. We start with a suggested fix: change the colours, the text and
            font, or move things until you like it. At the end, download your corrected screenshot.
          </p>
        </div>
        {step < finish && (
          <Button variant="secondary" size="sm" onClick={() => goTo(finish)}>
            Use all suggestions &amp; finish
          </Button>
        )}
      </div>

      <StepBar issues={issues} results={rendered.results} step={step} onStep={goTo} />

      {step === finish ? (
        <FinishStep
          issues={issues}
          edits={edits}
          results={rendered.results}
          original={original}
          edited={rendered.canvas}
          reportId={reportId}
          site={report.site}
          onStep={goTo}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="self-start rounded-xl bg-white p-3 shadow lg:sticky lg:top-24">
            <EditPreview edited={rendered.canvas} source={source} box={edit.tool === 'skip' ? null : edit.box} />
          </div>

          <div className="rounded-xl bg-white p-5 shadow">
            <ToolPanel
              issue={issues[step]}
              number={step + 1}
              total={issues.length}
              edit={edit}
              result={rendered.results[step]}
              sourceSize={{ width: source.width, height: source.height }}
              onChange={changeEdit}
              onSuggest={suggestAgain}
            />
            <div className="mt-6 flex justify-between gap-3 border-t border-peach pt-4">
              <Button variant="outline" size="sm" disabled={step === 0} onClick={() => goTo(step - 1)}>
                ← Back
              </Button>
              <Button size="sm" onClick={() => goTo(step + 1)}>
                {step === finish - 1 ? 'Finish →' : 'Next step →'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FixEditor
