import { useState } from 'react'
import Button from '../ui/Button'
import ColorInput from './ColorInput'
import ColorSwatch from './ColorSwatch'
import ContrastRatioCard from './ContrastRatioCard'
import WCAGResult from './WCAGResult'
import ScreenshotColorPicker from './ScreenshotColorPicker'
import { contrastRatio, suggestTextColor, formatRatio, isLargeText } from '../../utils/colorHelpers'

function ContrastChecker({ presets = [], imageSrc }) {
  const first = presets[0]

  const [textColor, setTextColor] = useState(first?.text ?? '#6B7280')
  const [backgroundColor, setBackgroundColor] = useState(first?.background ?? '#FFFFFF')
  const [activeId, setActiveId] = useState(first?.id ?? null)
  const [textSize, setTextSize] = useState(16)
  const [bold, setBold] = useState(false)
  const [pickTarget, setPickTarget] = useState('text')

  const ratio = contrastRatio(textColor, backgroundColor)
  const large = isLargeText(textSize, bold)
  const target = large ? 3 : 4.5
  const suggestion = ratio < target ? suggestTextColor(textColor, backgroundColor, target) : null

  function handlePick(hex) {
    if (pickTarget === 'text') handleTextChange(hex)
    else handleBackgroundChange(hex)
  }

  function loadPreset(preset) {
    setTextColor(preset.text)
    setBackgroundColor(preset.background)
    setActiveId(preset.id)
  }

  function handleTextChange(hex) {
    setTextColor(hex)
    setActiveId(null)
  }

  function handleBackgroundChange(hex) {
    setBackgroundColor(hex)
    setActiveId(null)
  }

  function swapColors() {
    setTextColor(backgroundColor)
    setBackgroundColor(textColor)
    setActiveId(null)
  }

  return (
    <div className="space-y-6">
      {presets.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">Colors found in this design</p>

          <div className="flex flex-wrap gap-2">
            {presets.map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => loadPreset(preset)}
                aria-pressed={preset.id === activeId}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  preset.id === activeId ? 'bg-plum text-white' : 'bg-cream hover:bg-peach'
                }`}
              >
                <ColorSwatch color={preset.background} size="sm" />
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <ColorInput label="Text color" value={textColor} onChange={handleTextChange} />
          <ColorInput label="Background color" value={backgroundColor} onChange={handleBackgroundChange} />

          <Button variant="outline" size="sm" onClick={swapColors}>
            ⇅ Swap colors
          </Button>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              Text size
              <input
                type="number"
                min={8}
                max={96}
                value={textSize}
                onChange={event => setTextSize(Number(event.target.value) || 0)}
                className="w-20 rounded-lg border border-brown/50 bg-white px-3 py-1.5 outline-none focus:ring-2 focus:ring-plum"
              />
              px
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bold}
                onChange={event => setBold(event.target.checked)}
                className="h-4 w-4 accent-plum"
              />
              Bold
            </label>
          </div>

          <div className="rounded-xl p-5" style={{ backgroundColor, color: textColor }}>
            <p className="text-2xl font-bold">Large sample text</p>
            <p className="mt-1" style={{ fontSize: `${textSize || 16}px`, fontWeight: bold ? 700 : 400 }}>
              Your text at {textSize || 16}px: the quick brown fox jumps over the lazy dog.
            </p>
            <p className="mt-3 flex items-center gap-3 text-sm">
              <span className="rounded-md border-2 px-3 py-1 font-semibold" style={{ borderColor: textColor }}>
                Button
              </span>
              <span aria-hidden="true" className="text-xl">★</span>
              Icons and borders need 3 : 1
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <ContrastRatioCard ratio={ratio} />
          <WCAGResult ratio={ratio} large={large} />
        </div>
      </div>

      {imageSrc && (
        <ScreenshotColorPicker
          imageSrc={imageSrc}
          target={pickTarget}
          onTargetChange={setPickTarget}
          onPick={handlePick}
        />
      )}

      {suggestion && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-peach/50 p-4 text-sm">
          <ColorSwatch color={suggestion} />

          <p className="flex-1">
            <span className="font-semibold">Suggested fix: </span>
            change the text color to{' '}
            <span className="font-mono font-semibold">{suggestion}</span> to reach{' '}
            {formatRatio(contrastRatio(suggestion, backgroundColor))} : 1 (AA for {large ? 'large' : 'normal'} text).
          </p>

          <Button size="sm" onClick={() => handleTextChange(suggestion)}>
            Apply
          </Button>
        </div>
      )}
    </div>
  )
}

export default ContrastChecker