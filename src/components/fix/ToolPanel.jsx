import SeverityBadge from '../report/SeverityBadge'
import { FONTS, TARGET_RATIO } from '../../utils/imageEditor'

const tools = [
  { id: 'colour', label: 'Colours', icon: '🎨' },
  { id: 'text', label: 'Text & font', icon: '🔤' },
  { id: 'move', label: 'Move', icon: '↕️' },
  { id: 'skip', label: 'Leave as is', icon: '⏭️' },
]

// The controls for ONE step (one issue): choose a tool and change its settings.
// Every change calls onChange({ field: value }) and the preview updates at once.
function ToolPanel({ issue, number, total, edit, result, sourceSize, onChange, onSuggest }) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-brown/60">
          Step {number} of {total}
        </p>
        <h3 className="mt-1 text-lg font-bold">{issue.title}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <SeverityBadge severity={issue.severity} />
          <span className="text-xs capitalize text-brown/70">{issue.category}</span>
        </div>
        {issue.explanation && <p className="mt-2 text-sm text-brown/80">{issue.explanation}</p>}
        <p className="mt-2 rounded-lg bg-cream p-3 text-sm">
          <span className="font-semibold">PixelJudge suggests:</span> {issue.fix}
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">1. Choose a tool</legend>
        <div className="grid grid-cols-2 gap-2">
          {tools.map(tool => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onChange({ tool: tool.id })}
              aria-pressed={edit.tool === tool.id}
              className={`rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${
                edit.tool === tool.id ? 'bg-plum text-white' : 'bg-cream hover:bg-peach'
              }`}
            >
              <span aria-hidden="true">{tool.icon}</span> {tool.label}
            </button>
          ))}
        </div>
      </fieldset>

      {edit.tool !== 'skip' && (
        <fieldset className="space-y-4">
          <legend className="mb-2 text-sm font-semibold">2. Change it</legend>
          {edit.tool === 'colour' && <ColourTool edit={edit} onChange={onChange} onSuggest={onSuggest} />}
          {edit.tool === 'text' && <TextTool edit={edit} onChange={onChange} />}
          {edit.tool === 'move' && <MoveTool edit={edit} onChange={onChange} sourceSize={sourceSize} />}
        </fieldset>
      )}

      {edit.tool !== 'skip' && <AreaControls box={edit.box} onChange={box => onChange({ box })} />}

      <ResultLine edit={edit} result={result} />
    </div>
  )
}

function ColourTool({ edit, onChange, onSuggest }) {
  return (
    <>
      <ColourField label="Text colour" value={edit.textColour} onChange={value => onChange({ textColour: value })} />
      <ColourField label="Background colour" value={edit.backgroundColour} onChange={value => onChange({ backgroundColour: value })} />
      <button type="button" onClick={onSuggest} className="text-sm font-semibold text-plum hover:underline">
        ✨ Suggest accessible colours
      </button>
    </>
  )
}

function TextTool({ edit, onChange }) {
  return (
    <>
      <label className="block text-sm">
        <span className="font-medium">Text</span>
        <input
          value={edit.content}
          onChange={event => onChange({ content: event.target.value })}
          placeholder="Type the words you want here"
          className="mt-1 w-full rounded-lg border border-brown/40 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-plum"
        />
      </label>
      <label className="block text-sm">
        <span className="font-medium">Font</span>
        <select
          value={edit.font}
          onChange={event => onChange({ font: event.target.value })}
          className="mt-1 w-full rounded-lg border border-brown/40 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-plum"
          style={{ fontFamily: edit.font }}
        >
          {FONTS.map(font => (
            <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
          ))}
        </select>
      </label>
      <RangeField label="Size" unit="px" min={8} max={120} value={edit.size} onChange={value => onChange({ size: value })} />
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={edit.bold} onChange={event => onChange({ bold: event.target.checked })} className="h-4 w-4 accent-plum" />
          Bold
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={edit.align === 'center'} onChange={event => onChange({ align: event.target.checked ? 'center' : 'left' })} className="h-4 w-4 accent-plum" />
          Centre in the area
        </label>
      </div>
      <ColourField label="Text colour" value={edit.textColour} onChange={value => onChange({ textColour: value })} />
      <ColourField label="Background colour" value={edit.backgroundColour} onChange={value => onChange({ backgroundColour: value })} />
    </>
  )
}

function MoveTool({ edit, onChange, sourceSize }) {
  const maxX = Math.round(sourceSize.width / 4)
  const maxY = Math.round(sourceSize.height / 4)
  return (
    <>
      <RangeField label="Left ↔ right" unit="px" min={-maxX} max={maxX} value={edit.dx} onChange={value => onChange({ dx: value })} />
      <RangeField label="Up ↕ down" unit="px" min={-maxY} max={maxY} value={edit.dy} onChange={value => onChange({ dy: value })} />
      <ColourField label="Fill the empty space with" value={edit.backgroundColour} onChange={value => onChange({ backgroundColour: value })} />
      <p className="text-xs text-brown/70">Tip: to add space above something, mark it with “Adjust the area” and move it down.</p>
    </>
  )
}

// Lets the user correct the area if the AI's box is not exactly right.
function AreaControls({ box, onChange }) {
  const fields = [
    { key: 'x', label: 'From left' },
    { key: 'y', label: 'From top' },
    { key: 'w', label: 'Width' },
    { key: 'h', label: 'Height' },
  ]
  return (
    <details className="rounded-lg bg-cream p-3">
      <summary className="cursor-pointer text-sm font-semibold">Adjust the area (if the dashed box is not exactly right)</summary>
      <div className="mt-3 space-y-3">
        {fields.map(field => (
          <RangeField
            key={field.key}
            label={field.label}
            unit="%"
            min={field.key === 'w' || field.key === 'h' ? 1 : 0}
            max={100}
            step={0.5}
            value={box[field.key]}
            onChange={value => onChange({ ...box, [field.key]: value })}
          />
        ))}
      </div>
    </details>
  )
}

function ResultLine({ edit, result }) {
  if (!result) return null
  const showContrast = result.changed && result.after && edit.tool !== 'move'
  const passes = result.after >= TARGET_RATIO
  return (
    <div className={`rounded-lg p-3 text-sm ${result.changed ? 'bg-green-50' : 'bg-cream'}`} role="status">
      <p className="font-semibold">{result.changed ? '✓ ' : ''}{result.summary}</p>
      {showContrast && (
        <p className="mt-1 flex flex-wrap items-center gap-2">
          Contrast {result.before ? `${result.before.toFixed(1)}:1 → ` : ''}
          <strong>{result.after.toFixed(1)}:1</strong>
          <span className={`rounded px-2 py-0.5 text-xs font-semibold ${passes ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {passes ? 'Passes WCAG AA' : 'Still too low'}
          </span>
        </p>
      )}
      {result.shrunk && <p className="mt-1 text-xs text-brown/70">The text was made smaller so it fits the area.</p>}
    </div>
  )
}

function ColourField({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="font-medium">{label}</span>
      <span className="flex items-center gap-2">
        <span className="font-mono text-xs text-brown/70">{value}</span>
        <input
          type="color"
          value={value.toLowerCase()}
          onChange={event => onChange(event.target.value.toUpperCase())}
          className="h-9 w-12 cursor-pointer rounded border border-brown/30 bg-white"
        />
      </span>
    </label>
  )
}

function RangeField({ label, unit, min, max, step = 1, value, onChange }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between font-medium">
        {label}
        <span className="font-normal text-brown/70">{value}{unit}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={event => onChange(Number(event.target.value))}
        className="mt-1 w-full accent-plum"
      />
    </label>
  )
}

export default ToolPanel
