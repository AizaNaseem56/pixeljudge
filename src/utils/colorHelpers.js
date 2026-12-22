export function normalizeHex(value) {
  const text = value.trim().replace('#', '')

  if (/^[0-9a-fA-F]{3}$/.test(text)) {
    const [r, g, b] = text
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase()
  }

  if (/^[0-9a-fA-F]{6}$/.test(text)) {
    return `#${text}`.toUpperCase()
  }

  return null
}

export function hexToRgb(hex) {
  const number = parseInt(hex.slice(1), 16)

  return {
    r: (number >> 16) & 255,
    g: (number >> 8) & 255,
    b: number & 255,
  }
}

function rgbToHex({ r, g, b }) {
  const toHex = value => Math.round(value).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

function channelToLinear(value) {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b)
}

export function contrastRatio(hexA, hexB) {
  const luminanceA = relativeLuminance(hexA)
  const luminanceB = relativeLuminance(hexB)

  const lighter = Math.max(luminanceA, luminanceB)
  const darker = Math.min(luminanceA, luminanceB)

  return (lighter + 0.05) / (darker + 0.05)
}

export function mixColors(hexA, hexB, amount) {
  const a = hexToRgb(hexA)
  const b = hexToRgb(hexB)

  return rgbToHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount,
  })
}

export function suggestTextColor(textHex, backgroundHex, target = 4.5) {
  const goal =
    contrastRatio('#000000', backgroundHex) >= contrastRatio('#FFFFFF', backgroundHex)
      ? '#000000'
      : '#FFFFFF'

  for (let step = 1; step <= 20; step++) {
    const candidate = mixColors(textHex, goal, step / 20)

    if (contrastRatio(candidate, backgroundHex) >= target) {
      return candidate
    }
  }

  return goal
}

export function getWcagResults(ratio) {
  return [
    { id: 'aa-normal', level: 'AA', textType: 'Normal text', required: 4.5, passed: ratio >= 4.5 },
    { id: 'aa-large', level: 'AA', textType: 'Large text', required: 3, passed: ratio >= 3 },
    { id: 'aaa-normal', level: 'AAA', textType: 'Normal text', required: 7, passed: ratio >= 7 },
    { id: 'aaa-large', level: 'AAA', textType: 'Large text', required: 4.5, passed: ratio >= 4.5 },
    { id: 'ui', level: 'AA', textType: 'Icons and UI borders', required: 3, passed: ratio >= 3 },
  ]
}

export function formatRatio(ratio) {
  return (Math.floor(ratio * 100) / 100).toFixed(2)
}
// WCAG counts text as "large" from 24px, or from 18.66px (14pt) when bold.
export function isLargeText(size, bold) {
  return size >= 24 || (bold && size >= 18.66)
}
