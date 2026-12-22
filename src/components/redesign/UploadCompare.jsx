import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../ui/Card'
import Button from '../ui/Button'
import FormError from '../ui/FormError'
import { validateScreenshot } from '../../utils/fileHelpers'
import { sampleWebsites } from '../../data/sampleWebsites'

// Shown for uploaded screenshots: AI redesigns are not connected yet, so the
// user can upload their own improved version to compare against the original.
function UploadCompare({ initialBefore, onReady }) {
  const [before, setBefore] = useState(initialBefore ? { src: initialBefore, name: 'Analyzed screenshot' } : null)
  const [after, setAfter] = useState(null)
  const [error, setError] = useState('')

  return (
    <Card>
      <h3 className="text-lg font-semibold">Compare your own redesign</h3>
      <p className="mt-1 text-sm text-brown/70">
        AI-generated redesigns are not connected yet. Upload the original and your improved version to
        compare them with the slider, side by side, or as an overlay.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <DropSlot label="Original design" value={before} onChange={setBefore} onError={setError} />
        <DropSlot label="Improved design" value={after} onChange={setAfter} onError={setError} />
      </div>

      <FormError message={error} />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button disabled={!before || !after} onClick={() => onReady(before.src, after.src)}>
          Compare designs
        </Button>
        <span className="text-sm text-brown/70">or see a sample redesign:</span>
        {sampleWebsites.map(sample => (
          <Link
            key={sample.id}
            to={`/reports/${sample.id}/redesign`}
            className="rounded-full bg-cream px-3 py-1.5 text-sm font-medium hover:bg-peach"
          >
            {sample.name}
          </Link>
        ))}
      </div>
    </Card>
  )
}

function DropSlot({ label, value, onChange, onError }) {
  const inputRef = useRef(null)
  const [over, setOver] = useState(false)

  function readFile(file) {
    if (!file) return
    const message = validateScreenshot(file)
    if (message) {
      onError(message)
      return
    }
    onError('')
    const reader = new FileReader()
    reader.onload = () => onChange({ src: reader.result, name: file.name })
    reader.readAsDataURL(file)
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={event => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={event => {
          event.preventDefault()
          setOver(false)
          readFile(event.dataTransfer.files?.[0])
        }}
        className={`flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
          over ? 'border-plum bg-peach/50' : 'border-brown/30 bg-cream hover:border-plum'
        }`}
      >
        {value ? (
          <img src={value.src} alt={label} className="h-full w-full object-contain" />
        ) : (
          <span className="px-4 text-center text-sm text-brown/70">
            Drop an image here or <span className="font-semibold text-plum">browse</span>
          </span>
        )}
      </button>
      {value && <p className="mt-1 truncate text-xs text-brown/70">{value.name}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={event => {
          readFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
    </div>
  )
}

export default UploadCompare
