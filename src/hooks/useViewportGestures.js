import { useEffect, useRef } from 'react'

// Wheel / trackpad pinch to zoom, drag to pan, double-click to zoom in or reset.
// Elements marked with data-no-pan (slider handle, change markers) are ignored.
export function useViewportGestures(ref, { view, zoomAt, panBy, reset }) {
  const drag = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width
      const ny = (e.clientY - r.top) / r.height
      // Trackpad pinch sends ctrlKey + small deltas, so make it more sensitive.
      const speed = e.ctrlKey ? 0.01 : 0.0015
      zoomAt(Math.exp(-e.deltaY * speed), nx, ny)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [ref, zoomAt])

  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('[data-no-pan]')) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    panBy((e.clientX - d.x) / r.width, (e.clientY - d.y) / r.height)
    d.x = e.clientX
    d.y = e.clientY
  }

  const endDrag = (e) => {
    if (drag.current?.id === e.pointerId) drag.current = null
  }

  const onDoubleClick = (e) => {
    if (e.target.closest('[data-no-pan]') || !ref.current) return
    if (view.scale > 1) {
      reset()
      return
    }
    const r = ref.current.getBoundingClientRect()
    zoomAt(2.5, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onDoubleClick,
  }
}
