// Shared helpers for the before/after preview zoom + pan.
// The view is stored in *normalized* units (fractions of the stage size),
// so the same view works for any stage size and for both panes in
// side-by-side mode.

export const MIN_SCALE = 1
export const MAX_SCALE = 8

export const INITIAL_VIEW = { scale: 1, x: 0, y: 0 }

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

// Keep the zoomed content covering the whole stage (no empty edges).
export function clampView(view) {
  const scale = clamp(view.scale, MIN_SCALE, MAX_SCALE)
  return {
    scale,
    x: clamp(view.x, 1 - scale, 0),
    y: clamp(view.y, 1 - scale, 0),
  }
}

// translate(%) is relative to the element's own size, which is the stage size.
export function toTransform(view) {
  return `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.scale})`
}
