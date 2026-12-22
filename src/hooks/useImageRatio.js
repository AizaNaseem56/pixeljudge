import { useEffect, useState } from 'react'

// Returns width / height of the image at `src` (fallback until it loads).
export function useImageRatio(src, fallback = 16 / 10) {
  const [ratio, setRatio] = useState({ src: null, value: fallback })

  useEffect(() => {
    if (!src) return
    let alive = true
    const img = new Image()
    img.onload = () => {
      if (alive && img.naturalWidth && img.naturalHeight) {
        setRatio({ src, value: img.naturalWidth / img.naturalHeight })
      }
    }
    img.src = src
    return () => {
      alive = false
    }
  }, [src])

  return ratio.src === src ? ratio.value : fallback
}
