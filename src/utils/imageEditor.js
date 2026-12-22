import { contrastRatio, mixColors, relativeLuminance } from './colorHelpers'

// FIX EDITOR: changes the pixels of a screenshot, one issue at a time.
//
// The screenshot is drawn on a <canvas> so we can read and change its pixels.
// Each issue gets ONE edit, made with one of four tools:
//
//   'colour' : repaint the text and/or background colour
//   'text'   : erase the area and write the text again (new font, size, colour)
//   'move'   : move the area left/right/up/down (to fix spacing)
//   'skip'   : leave this part as it is
//
// An edit looks like this:
//   { issueId: 1, tool: 'colour', box: { x, y, w, h },   <- box in % of the image
//     textColour: '#3B2A20', backgroundColour: '#FFF4E6',
//     content: 'Get started', font: 'Arial', size: 24, bold: true, align: 'left',
//     dx: 0, dy: 20 }                                      <- move in pixels
// Only the fields the tool needs are used.

export const TARGET_RATIO = 4.5
export const FONTS = ['Arial', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Georgia', 'Times New Roman', 'Courier New']
const MAX_WIDTH = 1600 // bigger screenshots are scaled down to keep files small

// ---------- loading and saving images ----------

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load the screenshot.'))
    image.src = src
  })
}

function newCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

const contextOf = canvas => canvas.getContext('2d', { willReadFrequently: true })

// The original screenshot on a canvas. Every edit starts from this.
export function makeSourceCanvas(image) {
  const scale = Math.min(1, MAX_WIDTH / image.naturalWidth)
  const canvas = newCanvas(Math.round(image.naturalWidth * scale), Math.round(image.naturalHeight * scale))
  contextOf(canvas).drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

// WebP keeps text sharp and files small. Browsers without WebP give PNG.
export function canvasToDataUrl(canvas) {
  return canvas.toDataURL('image/webp', 0.92)
}

// Turns any image (also SVG) into a WebP/PNG data URL, e.g. before saving.
export async function rasterize(src) {
  return canvasToDataUrl(makeSourceCanvas(await loadImage(src)))
}

// ---------- colour helpers ----------

const toHex = ({ r, g, b }) =>
  '#' + [r, g, b].map(value => Math.round(value).toString(16).padStart(2, '0')).join('').toUpperCase()

const fromHex = hex => {
  const number = parseInt(hex.slice(1), 16)
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 }
}

const distance = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b)

// Groups similar pixels and returns the groups, biggest first.
function colourGroups(pixels) {
  const groups = new Map()
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue // skip see-through pixels
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2]
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)
    const group = groups.get(key) ?? { r: 0, g: 0, b: 0, count: 0 }
    group.r += r; group.g += g; group.b += b; group.count++
    groups.set(key, group)
  }
  return [...groups.values()]
    .map(group => ({ r: group.r / group.count, g: group.g / group.count, b: group.b / group.count, count: group.count }))
    .sort((a, b) => b.count - a.count)
}

// Dark text gets darker, light text gets lighter, until the pair passes 4.5:1.
// If the text is already black/white and still fails, the background changes too.
export function accessiblePair(text, background, target = TARGET_RATIO + 0.1) {
  const textIsDarker = relativeLuminance(text) < relativeLuminance(background)
  const textGoal = textIsDarker ? '#000000' : '#FFFFFF'
  const backgroundGoal = textIsDarker ? '#FFFFFF' : '#000000'

  let newText = text
  for (let step = 0.05; step <= 1 && contrastRatio(newText, background) < target; step += 0.05) {
    newText = mixColors(text, textGoal, step)
  }
  let newBackground = background
  for (let step = 0.05; step <= 1 && contrastRatio(newText, newBackground) < target; step += 0.05) {
    newBackground = mixColors(background, backgroundGoal, step)
  }
  return { text: newText, background: newBackground }
}

// ---------- looking at one area ----------

// Turns a box in percent into whole pixels on the canvas.
export function boxToPixels(box, canvas) {
  const x = Math.max(0, Math.floor((box.x / 100) * canvas.width))
  const y = Math.max(0, Math.floor((box.y / 100) * canvas.height))
  const w = Math.max(1, Math.min(canvas.width - x, Math.ceil((box.w / 100) * canvas.width)))
  const h = Math.max(1, Math.min(canvas.height - y, Math.ceil((box.h / 100) * canvas.height)))
  return { x, y, w, h }
}

// Finds what is inside an area of the ORIGINAL screenshot:
// - background: the most common colour
// - text: the most common clearly different colour
// - edge: the most common colour on the border of the area
// - ink: where the text pixels are (used to place new text and guess its size)
export function inspectArea(source, box) {
  const area = boxToPixels(box, source)
  const pixels = contextOf(source).getImageData(area.x, area.y, area.w, area.h).data
  const groups = colourGroups(pixels)
  const total = groups.reduce((sum, group) => sum + group.count, 0)
  const background = groups[0] ?? { r: 255, g: 255, b: 255 }
  const text = groups.find(group => distance(group, background) > 40 && group.count > total * 0.005)

  // Rows and columns that contain "ink" (pixels far from the background).
  let top = area.h, bottom = -1, left = area.w
  for (let row = 0; row < area.h; row++) {
    for (let col = 0; col < area.w; col++) {
      const i = (row * area.w + col) * 4
      if (distance({ r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] }, background) > 60) {
        if (row < top) top = row
        if (row > bottom) bottom = row
        if (col < left) left = col
      }
    }
  }
  const hasInk = bottom >= 0

  // The colour around the edge of the area (usually the page background).
  // Used to fill the gap left behind when something is moved.
  const edgePixels = []
  for (let row = 0; row < area.h; row++) {
    for (let col = 0; col < area.w; col++) {
      if (row === 0 || col === 0 || row === area.h - 1 || col === area.w - 1) {
        const i = (row * area.w + col) * 4
        edgePixels.push(pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3])
      }
    }
  }
  const edge = colourGroups(edgePixels)[0] ?? background

  return {
    area,
    background: toHex(background),
    edge: toHex(edge),
    text: text ? toHex(text) : null,
    ratio: text ? contrastRatio(toHex(text), toHex(background)) : null,
    inkLeft: hasInk ? left : 0,
    inkTop: hasInk ? top : 0,
    inkHeight: hasInk ? bottom - top + 1 : area.h,
  }
}

// ---------- suggestions ----------

// The tool each kind of issue starts with.
function suggestedTool(issue) {
  if (issue.category === 'color' || issue.category === 'accessibility') return 'colour'
  if (issue.text) return 'text' // typography or layout problem with words in it
  return 'move'
}

// Guesses the font size of the text that is already there (in pixels).
export function guessFontSize(info) {
  return Math.max(8, Math.round(info.inkHeight * 1.1))
}

// The starting edit for an issue: our best automatic fix.
export function suggestEdit(issue, source, box = issue.box) {
  const info = inspectArea(source, box)
  const oldText = info.text ?? (relativeLuminance(info.background) > 0.4 ? '#333333' : '#EEEEEE')
  const better = accessiblePair(oldText, info.background)
  const tool = suggestedTool(issue)
  const isTypography = issue.category === 'typography' || issue.category === 'layout'

  return {
    issueId: issue.id,
    tool,
    box: { ...box },
    // colour tool
    textColour: better.text,
    backgroundColour: tool === 'colour' ? better.background : tool === 'move' ? info.edge : info.background,
    // text tool: a bit bigger and bold for typography problems
    content: issue.text ?? '',
    font: 'Arial',
    size: Math.round(guessFontSize(info) * (isTypography ? 1.15 : 1)),
    bold: isTypography,
    align: 'left',
    // move tool
    dx: 0,
    // Spacing problems usually need more space above: start by moving the part down a little.
    dy: tool === 'move' && issue.category === 'spacing' ? Math.round(source.height * 0.04) : 0,
  }
}

// ---------- the four tools ----------

// Repaints the pixels "between" the old background and old text colour,
// so smooth letter edges stay smooth.
function repaintArea(context, area, old, next) {
  const imageData = context.getImageData(area.x, area.y, area.w, area.h)
  const pixels = imageData.data
  const bg = fromHex(old.background), fg = fromHex(old.text)
  const newBg = fromHex(next.background), newFg = fromHex(next.text)
  const line = { r: fg.r - bg.r, g: fg.g - bg.g, b: fg.b - bg.b }
  const lengthSquared = line.r ** 2 + line.g ** 2 + line.b ** 2 || 1

  for (let i = 0; i < pixels.length; i += 4) {
    const p = { r: pixels[i] - bg.r, g: pixels[i + 1] - bg.g, b: pixels[i + 2] - bg.b }
    // t = how far this pixel is from background (0) to text (1)
    const t = (p.r * line.r + p.g * line.g + p.b * line.b) / lengthSquared
    if (t < -0.15 || t > 1.15) continue
    // Skip pixels of a different colour altogether (photos, icons...).
    if (Math.hypot(p.r - t * line.r, p.g - t * line.g, p.b - t * line.b) > 40) continue
    const amount = Math.min(1, Math.max(0, t))
    pixels[i] = newBg.r + (newFg.r - newBg.r) * amount
    pixels[i + 1] = newBg.g + (newFg.g - newBg.g) * amount
    pixels[i + 2] = newBg.b + (newFg.b - newBg.b) * amount
  }
  context.putImageData(imageData, area.x, area.y)
}

// Covers the area with the background colour and writes the text again.
// Returns the font size really used (made smaller if the text did not fit).
function writeText(context, area, edit, info) {
  context.save()
  context.fillStyle = edit.backgroundColour
  context.fillRect(area.x, area.y, area.w, area.h)

  let size = edit.size
  const fontFor = px => `${edit.bold ? 'bold ' : ''}${px}px "${edit.font}"`
  context.font = fontFor(size)
  const canvasWidth = context.canvas.width
  const startX = edit.align === 'center' ? area.x + area.w / 2 : area.x + info.inkLeft
  // Text may grow past the area, but not past the edge of the screenshot.
  const room = edit.align === 'center'
    ? 2 * Math.min(startX, canvasWidth - startX) - 16
    : canvasWidth - startX - 16
  // Shrink the text until it fits.
  while (size > 8 && context.measureText(edit.content).width > room) {
    size -= 1
    context.font = fontFor(size)
  }

  context.fillStyle = edit.textColour
  context.textAlign = edit.align
  context.textBaseline = 'middle'
  context.fillText(edit.content, startX, area.y + area.h / 2)
  context.restore()
  return size
}

// Moves the pixels of the area. The empty space left behind is filled with the background.
function moveArea(context, area, edit) {
  const piece = context.getImageData(area.x, area.y, area.w, area.h)
  context.fillStyle = edit.backgroundColour
  context.fillRect(area.x, area.y, area.w, area.h)
  context.putImageData(piece, area.x + edit.dx, area.y + edit.dy)
}

// ---------- applying all edits ----------

// Draws the original and applies every edit in order.
// Returns the new canvas and, for each edit, what happened.
export function renderEdits(source, edits) {
  const canvas = newCanvas(source.width, source.height)
  const context = contextOf(canvas)
  context.drawImage(source, 0, 0)

  const results = edits.map(edit => {
    const info = inspectArea(source, edit.box)
    const area = info.area

    if (edit.tool === 'colour') {
      if (!info.text) return { changed: false, summary: 'No text found in this area. Try the Text tool.' }
      const old = { text: info.text, background: info.background }
      const next = { text: edit.textColour, background: edit.backgroundColour }
      const changed = old.text !== next.text || old.background !== next.background
      if (changed) repaintArea(context, area, old, next)
      return {
        changed,
        before: info.ratio,
        after: contrastRatio(next.text, next.background),
        summary: changed ? 'Colours repainted' : 'Colours not changed',
      }
    }

    if (edit.tool === 'text') {
      if (!edit.content.trim()) return { changed: false, summary: 'Type the text to write it again.' }
      const usedSize = writeText(context, area, edit, info)
      return {
        changed: true,
        before: info.ratio,
        after: contrastRatio(edit.textColour, edit.backgroundColour),
        summary: `Rewritten in ${edit.font} ${usedSize}px${edit.bold ? ' bold' : ''}`,
        shrunk: usedSize < edit.size,
      }
    }

    if (edit.tool === 'move') {
      if (!edit.dx && !edit.dy) return { changed: false, summary: 'Use the sliders to move this part.' }
      moveArea(context, area, edit)
      const parts = []
      if (edit.dx) parts.push(`${Math.abs(edit.dx)}px ${edit.dx > 0 ? 'right' : 'left'}`)
      if (edit.dy) parts.push(`${Math.abs(edit.dy)}px ${edit.dy > 0 ? 'down' : 'up'}`)
      return { changed: true, summary: `Moved ${parts.join(' and ')}` }
    }

    return { changed: false, summary: 'Left as it is' }
  })

  return { canvas, results }
}

// What gets stored with a saved design, one entry per issue.
export function editsToFixes(issues, edits, results) {
  const modes = { colour: 'repainted', text: 'text', move: 'moved' }
  return issues.map((issue, index) => {
    const result = results[index]
    const round = value => (value ? Math.round(value * 10) / 10 : undefined)
    return {
      issueId: issue.id,
      title: issue.title,
      category: issue.category,
      mode: result.changed ? modes[edits[index].tool] : 'skipped',
      fix: result.summary,
      before: result.changed ? round(result.before) : undefined,
      after: result.changed ? round(result.after) : undefined,
    }
  })
}
