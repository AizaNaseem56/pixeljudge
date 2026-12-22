import { useRef, useState } from 'react'

function toHex(r, g, b) {
  return `#${[r, g, b].map(value => value.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

// Shows the analyzed screenshot. Clicking a pixel sends its color to the
// text or background field.
function ScreenshotColorPicker({ imageSrc, target, onTargetChange, onPick }) {
  const contextRef = useRef(null)
  const [hoverColor, setHoverColor] = useState(null)
  const [error, setError] = useState('')

  function prepareCanvas(image) {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.drawImage(image, 0, 0)
      context.getImageData(0, 0, 1, 1)
      contextRef.current = context
      setError('')
    } catch {
      contextRef.current = null
      setError('Colors cannot be read from this image. Type the colors in instead.')
    }
  }

  function colorAt(event) {
    const context = contextRef.current
    if (!context) return null

    const image = event.currentTarget
    const rect = image.getBoundingClientRect()
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * image.naturalWidth)
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * image.naturalHeight)
    if (x < 0 || y < 0 || x >= image.naturalWidth || y >= image.naturalHeight) return null

    const [r, g, b] = context.getImageData(x, y, 1, 1).data
    return toHex(r, g, b)
  }

  return (
    <div className="rounded-xl bg-cream p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">Click the screenshot to pick the</span>
          {['text', 'background'].map(option => (
            <button
              key={option}
              type="button"
              onClick={() => onTargetChange(option)}
              aria-pressed={target === option}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                target === option ? 'bg-plum text-white' : 'bg-white hover:bg-peach'
              }`}
            >
              {option === 'text' ? 'Text color' : 'Background color'}
            </button>
          ))}
        </div>

        {hoverColor && (
          <span className="flex items-center gap-2 font-mono text-xs">
            <span className="h-4 w-4 rounded border border-brown/30" style={{ backgroundColor: hoverColor }} />
            {hoverColor}
          </span>
        )}
      </div>

      <img
        src={imageSrc}
        alt="Screenshot to pick colors from"
        draggable={false}
        onLoad={event => prepareCanvas(event.currentTarget)}
        onMouseMove={event => setHoverColor(colorAt(event))}
        onMouseLeave={() => setHoverColor(null)}
        onClick={event => {
          const color = colorAt(event)
          if (color) onPick(color)
        }}
        className="mx-auto block max-h-72 max-w-full cursor-crosshair rounded-lg"
      />

      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}

export default ScreenshotColorPicker
