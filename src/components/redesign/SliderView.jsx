import { useRef } from 'react'
import FitBox from './FitBox'
import Viewport, { Chip, ZoomLayer } from './Viewport'
import { IconChevrons } from './icons'
import { clamp } from '../../utils/zoom'

// first = left/top of the divider, second = right/bottom.
// Each side is { src, label, overlay }.
function SliderView({ first, second, ratio, zoom, position, onPositionChange, orientation, showGrid }) {
  const vertical = orientation === 'vertical'
  const clip = vertical ? `inset(${position}% 0 0 0)` : `inset(0 0 0 ${position}%)`

  return (
    <FitBox ratio={ratio}>
      <Viewport zoom={zoom} showGrid={showGrid}>
        <ZoomLayer src={first.src} alt={first.label} view={zoom.view}>
          {first.overlay}
        </ZoomLayer>
        <ZoomLayer src={second.src} alt={second.label} view={zoom.view} style={{ clipPath: clip }}>
          {second.overlay}
        </ZoomLayer>

        <SliderHandle position={position} onChange={onPositionChange} vertical={vertical} />

        <Chip className="left-3 top-3">{first.label}</Chip>
        <Chip className={vertical ? 'bottom-3 left-3' : 'right-3 top-3'}>{second.label}</Chip>
      </Viewport>
    </FitBox>
  )
}

function SliderHandle({ position, onChange, vertical }) {
  const dragging = useRef(false)

  function update(event) {
    const rect = event.currentTarget.parentElement.getBoundingClientRect()
    const fraction = vertical
      ? (event.clientY - rect.top) / rect.height
      : (event.clientX - rect.left) / rect.width
    onChange(clamp(fraction * 100, 0, 100))
  }

  function handleKeyDown(event) {
    const step = event.shiftKey ? 10 : 1
    const moves = {
      ArrowLeft: -step, ArrowUp: -step, ArrowRight: step, ArrowDown: step,
      Home: -100, End: 100, PageUp: -10, PageDown: 10,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    event.stopPropagation()
    onChange(clamp(position + moves[event.key], 0, 100))
  }

  const placement = vertical
    ? { top: `${position}%`, left: 0, right: 0 }
    : { left: `${position}%`, top: 0, bottom: 0 }

  return (
    <div
      data-no-pan
      role="slider"
      tabIndex={0}
      aria-label="Comparison divider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId)
        dragging.current = true
        update(event)
      }}
      onPointerMove={event => dragging.current && update(event)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={handleKeyDown}
      style={placement}
      className={`group absolute z-10 flex items-center justify-center outline-none ${
        vertical ? 'h-8 -translate-y-1/2 cursor-row-resize' : 'w-8 -translate-x-1/2 cursor-col-resize'
      }`}
    >
      <div className={`bg-white shadow-[0_0_0_1px_rgba(25,0,25,0.25)] ${vertical ? 'h-0.5 w-full' : 'h-full w-0.5'}`} />
      <div className="absolute grid size-9 place-items-center rounded-full bg-white text-plum shadow-lg ring-1 ring-brown/15 transition group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-plum">
        <IconChevrons className={vertical ? 'rotate-90' : ''} />
      </div>
    </div>
  )
}

export default SliderView
