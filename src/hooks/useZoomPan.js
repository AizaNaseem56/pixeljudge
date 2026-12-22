import { useCallback, useState } from 'react'
import { INITIAL_VIEW, MAX_SCALE, MIN_SCALE, clamp, clampView } from '../utils/zoom'

export function useZoomPan() {
  const [view, setView] = useState(INITIAL_VIEW)

  // factor > 1 zooms in. (nx, ny) is the point to zoom around, 0–1 of the stage.
  const zoomAt = useCallback((factor, nx = 0.5, ny = 0.5) => {
    setView((v) => {
      const scale = clamp(v.scale * factor, MIN_SCALE, MAX_SCALE)
      const k = scale / v.scale
      return clampView({ scale, x: nx - (nx - v.x) * k, y: ny - (ny - v.y) * k })
    })
  }, [])

  // dx, dy are fractions of the stage size.
  const panBy = useCallback((dx, dy) => {
    setView((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }))
  }, [])

  const reset = useCallback(() => setView(INITIAL_VIEW), [])

  // area = { x, y, w, h } in percent of the image. Zooms so the area fills ~80% of the stage.
  const focusArea = useCallback((area) => {
    const ax = area.x / 100
    const ay = area.y / 100
    const aw = Math.max(area.w / 100, 0.01)
    const ah = Math.max(area.h / 100, 0.01)
    const scale = clamp(0.8 * Math.min(1 / aw, 1 / ah), MIN_SCALE, MAX_SCALE)
    setView(
      clampView({
        scale,
        x: 0.5 - (ax + aw / 2) * scale,
        y: 0.5 - (ay + ah / 2) * scale,
      }),
    )
  }, [])

  return {
    view,
    zoomAt,
    panBy,
    reset,
    focusArea,
    canZoomIn: view.scale < MAX_SCALE,
    canZoomOut: view.scale > MIN_SCALE,
  }
}
