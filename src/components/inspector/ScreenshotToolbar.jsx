import Button from '../ui/Button'

function ScreenshotToolbar({ zoom, minZoom, maxZoom, onZoomIn, onZoomOut, onFit, onReset }) {
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button variant="outline" size="sm" onClick={onZoomOut} disabled={zoom <= minZoom} aria-label="Zoom out">
        −
      </Button>

      <span className="w-14 text-center text-sm font-semibold">{Math.round(zoom * 100)}%</span>

      <Button variant="outline" size="sm" onClick={onZoomIn} disabled={zoom >= maxZoom} aria-label="Zoom in">
        +
      </Button>

      <Button variant="outline" size="sm" onClick={onFit}>
        Fit to screen
      </Button>
      <Button variant="outline" size="sm" onClick={onReset}>
        Reset
      </Button>
    </div>
  )
}

export default ScreenshotToolbar