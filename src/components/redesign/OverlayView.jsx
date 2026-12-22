import FitBox from './FitBox'
import Viewport, { Chip, ZoomLayer } from './Viewport'

// Puts `second` on top of `first`.
// - opacity 0–1 fades between them (onion skin)
// - difference: identical pixels turn black, so only the changes light up
// Also used for "Flip" mode with opacity 0 or 1.
function OverlayView({ first, second, ratio, zoom, opacity, difference, showGrid, label }) {
  return (
    <FitBox ratio={ratio}>
      <Viewport zoom={zoom} showGrid={showGrid}>
        <ZoomLayer src={first.src} alt={first.label} view={zoom.view}>
          {first.overlay}
        </ZoomLayer>
        <ZoomLayer
          src={second.src}
          alt={second.label}
          view={zoom.view}
          style={{
            opacity: difference ? 1 : opacity,
            mixBlendMode: difference ? 'difference' : 'normal',
            transition: 'opacity 150ms ease',
          }}
        >
          {!difference && second.overlay}
        </ZoomLayer>
        <Chip className="left-3 top-3">{label}</Chip>
      </Viewport>
    </FitBox>
  )
}

export default OverlayView
