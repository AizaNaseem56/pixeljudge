import { useEffect, useRef, useState } from 'react'

// Shows the edited screenshot on a canvas, with the current issue's area outlined.
// "Hold to see original" shows the untouched screenshot while pressed.
function EditPreview({ edited, source, box }) {
  const canvasRef = useRef(null)
  const [peeking, setPeeking] = useState(false)

  // Copy the edited (or original) picture into the visible canvas.
  useEffect(() => {
    const canvas = canvasRef.current
    const picture = peeking ? source : edited
    if (!canvas || !picture) return
    canvas.width = picture.width
    canvas.height = picture.height
    canvas.getContext('2d').drawImage(picture, 0, 0)
  }, [edited, source, peeking])

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-lg ring-1 ring-brown/10">
        <canvas ref={canvasRef} className="block h-auto w-full" aria-label="Preview of your edited screenshot" role="img" />
        {box && !peeking && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded border-2 border-dashed border-plum shadow-[0_0_0_9999px_rgba(43,18,48,0.25)]"
            style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brown/70">
        <span>{peeking ? 'Showing the original' : 'The dashed box is the part this step changes.'}</span>
        <button
          type="button"
          onPointerDown={() => setPeeking(true)}
          onPointerUp={() => setPeeking(false)}
          onPointerLeave={() => setPeeking(false)}
          onKeyDown={event => event.key === ' ' && setPeeking(true)}
          onKeyUp={() => setPeeking(false)}
          className="rounded-lg bg-blush px-3 py-1.5 text-sm font-semibold text-brown hover:bg-peach"
        >
          Hold to see original
        </button>
      </div>
    </div>
  )
}

export default EditPreview
