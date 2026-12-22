import { useRef } from 'react'
import { useViewportGestures } from '../../hooks/useViewportGestures'
import { toTransform } from '../../utils/zoom'

const CHECKERBOARD = {
  backgroundColor: '#fbf6f3',
  backgroundImage:
    'linear-gradient(45deg,#efe3dd 25%,transparent 25%),linear-gradient(-45deg,#efe3dd 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#efe3dd 75%),linear-gradient(-45deg,transparent 75%,#efe3dd 75%)',
  backgroundSize: '16px 16px',
  backgroundPosition: '0 0,0 8px,8px -8px,-8px 0',
}

const GRID = {
  backgroundImage:
    'linear-gradient(to right, rgba(82,43,91,.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(82,43,91,.35) 1px, transparent 1px)',
  backgroundSize: '8.333% 8.333%',
}

// The frame every comparison mode uses: zoom/pan gestures, a checkerboard
// behind transparent areas and the optional 12-column layout grid.
function Viewport({ zoom, showGrid, children }) {
  const ref = useRef(null)
  const handlers = useViewportGestures(ref, zoom)
  const zoomed = zoom.view.scale > 1

  return (
    <div
      ref={ref}
      {...handlers}
      style={CHECKERBOARD}
      className={`relative isolate h-full w-full touch-none select-none overflow-hidden rounded-lg ring-1 ring-brown/15 ${
        zoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
      }`}
    >
      {children}
      {showGrid && <div className="pointer-events-none absolute inset-0 z-[5]" style={GRID} />}
    </div>
  )
}

// One image layer, zoomed and panned with the shared view.
// `style` goes on the outer layer (clip-path, opacity, blend mode).
export function ZoomLayer({ src, alt, view, style, children }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={style}>
      <div
        className="absolute inset-0"
        style={{ transform: toTransform(view), transformOrigin: '0 0' }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="pointer-events-none h-full w-full object-contain"
        />
        {children}
      </div>
    </div>
  )
}

export function Chip({ className = '', children }) {
  return (
    <span
      className={`pointer-events-none absolute z-10 rounded-md bg-brown/80 px-2 py-1 text-xs font-semibold text-white backdrop-blur ${className}`}
    >
      {children}
    </span>
  )
}

export default Viewport
