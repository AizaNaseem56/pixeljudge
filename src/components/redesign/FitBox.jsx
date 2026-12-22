import { useLayoutEffect, useRef, useState } from 'react'

// Fills its parent and renders a centered box with the given aspect ratio
// (width / height), as large as fits. Children are placed inside that box.
export default function FitBox({ ratio, children }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      let w = width
      let h = w / ratio
      if (h > height) {
        h = height
        w = h * ratio
      }
      setSize({ w: Math.floor(w), h: Math.floor(h) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ratio])

  return (
    <div ref={ref} className="flex h-full min-h-0 w-full min-w-0 items-center justify-center">
      {size && (
        <div className="relative" style={{ width: size.w, height: size.h }}>
          {children}
        </div>
      )}
    </div>
  )
}
