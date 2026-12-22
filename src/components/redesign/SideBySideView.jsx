import FitBox from './FitBox'
import Viewport, { Chip, ZoomLayer } from './Viewport'

// Two synced panes: zooming or panning one moves the other.
function SideBySideView({ first, second, ratio, zoom, showGrid }) {
  return (
    <div className="grid h-full min-h-0 grid-rows-2 gap-3 md:grid-cols-2 md:grid-rows-1">
      {[first, second].map((side, index) => (
        <div key={index} className="min-h-0 min-w-0">
          <FitBox ratio={ratio}>
            <Viewport zoom={zoom} showGrid={showGrid}>
              <ZoomLayer src={side.src} alt={side.label} view={zoom.view}>
                {side.overlay}
              </ZoomLayer>
              <Chip className="left-3 top-3">{side.label}</Chip>
            </Viewport>
          </FitBox>
        </div>
      ))}
    </div>
  )
}

export default SideBySideView
