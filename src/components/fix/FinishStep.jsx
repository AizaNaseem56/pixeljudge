import { useMemo, useState } from 'react'
import SliderView from '../redesign/SliderView'
import SaveDesignDialog from './SaveDesignDialog'
import { useImageRatio } from '../../hooks/useImageRatio'
import { useZoomPan } from '../../hooks/useZoomPan'
import { canvasToDataUrl, editsToFixes } from '../../utils/imageEditor'

// Last step: before/after slider, list of what changed, then save or download.
function FinishStep({ issues, edits, results, original, edited, reportId, site, onStep }) {
  const [position, setPosition] = useState(50)
  const zoom = useZoomPan()
  const ratio = useImageRatio(original)

  const image = useMemo(() => canvasToDataUrl(edited), [edited])
  const fixes = editsToFixes(issues, edits, results)
  const fixedCount = results.filter(result => result.changed).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl bg-white p-5 shadow">
        <div>
          <h3 className="text-lg font-bold">Your corrected screenshot is ready</h3>
          <p className="text-sm text-brown/80">
            {fixedCount} of {issues.length} issues changed. Drag the slider to compare, then download it or save it to your account.
          </p>
        </div>
        <SaveDesignDialog
          image={image}
          reportId={reportId}
          site={site}
          kind="edited"
          fixes={fixes}
          defaultName={`${site} – corrected`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="h-[60vh] min-h-[320px] rounded-xl bg-white p-2 shadow">
          <SliderView
            first={{ src: original, label: 'Before', overlay: null }}
            second={{ src: image, label: 'After', overlay: null }}
            ratio={ratio}
            zoom={zoom}
            position={position}
            onPositionChange={setPosition}
            orientation="horizontal"
            showGrid={false}
          />
        </div>

        <div className="rounded-xl bg-white p-4 shadow">
          <h4 className="font-semibold">What changed</h4>
          <ul className="mt-3 space-y-3">
            {issues.map((issue, index) => (
              <li key={issue.id} className="text-sm">
                <button type="button" onClick={() => onStep(index)} className="text-left font-semibold hover:text-plum hover:underline">
                  {results[index].changed ? '✓' : '–'} {index + 1}. {issue.title}
                </button>
                <p className="text-xs text-brown/70">{results[index].summary}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-brown/70">Click a step to go back and change it.</p>
        </div>
      </div>
    </div>
  )
}

export default FinishStep
