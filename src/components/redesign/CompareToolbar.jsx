import {
  IconExpand, IconEye, IconFit, IconGrid, IconMinus, IconPlus,
  IconRotate, IconShrink, IconSwap, IconTarget,
} from './icons'

const modes = [
  { id: 'slider', label: 'Slider', key: '1' },
  { id: 'side', label: 'Side by side', key: '2' },
  { id: 'overlay', label: 'Overlay', key: '3' },
  { id: 'toggle', label: 'Flip', key: '4' },
]

function CompareToolbar({
  mode, onModeChange,
  zoomPercent, canZoomIn, canZoomOut, onZoomIn, onZoomOut, onZoomReset,
  showGrid, onToggleGrid,
  hasChanges, showMarkers, onToggleMarkers,
  swapped, onSwap,
  orientation, onToggleOrientation,
  opacity, onOpacityChange, difference, onDifferenceChange,
  flipLabel, onFlip,
  isFullscreen, onToggleFullscreen,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2 shadow print:hidden">
      <div role="tablist" aria-label="Comparison mode" className="flex flex-wrap gap-1">
        {modes.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={mode === item.id}
            title={`${item.label} (${item.key})`}
            onClick={() => onModeChange(item.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === item.id ? 'bg-plum text-white' : 'bg-cream hover:bg-peach'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'slider' && (
        <ToolButton onClick={onToggleOrientation} title="Switch slider direction">
          <IconRotate />
          <span className="text-sm">{orientation === 'horizontal' ? 'Horizontal' : 'Vertical'}</span>
        </ToolButton>
      )}

      {mode === 'overlay' && (
        <div className="flex flex-wrap items-center gap-3 px-1 text-sm">
          <label className="flex items-center gap-2">
            Opacity
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(opacity * 100)}
              disabled={difference}
              onChange={event => onOpacityChange(Number(event.target.value) / 100)}
              className="w-28 accent-plum disabled:opacity-40"
            />
            <span className="w-9 tabular-nums text-brown/70">{Math.round(opacity * 100)}%</span>
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={difference}
              onChange={event => onDifferenceChange(event.target.checked)}
              className="h-4 w-4 accent-plum"
            />
            Difference
          </label>
        </div>
      )}

      {mode === 'toggle' && (
        <ToolButton onClick={onFlip} title="Flip between designs (Space)">
          <IconEye />
          <span className="text-sm">Showing {flipLabel}</span>
        </ToolButton>
      )}

      <div className="ml-auto flex flex-wrap items-center gap-1">
        <div className="flex items-center rounded-lg border border-brown/20">
          <ToolButton onClick={onZoomOut} disabled={!canZoomOut} title="Zoom out (−)">
            <IconMinus />
          </ToolButton>
          <button
            type="button"
            onClick={onZoomReset}
            title="Reset zoom (0)"
            className="w-14 text-center text-sm font-semibold tabular-nums hover:text-plum"
          >
            {zoomPercent}%
          </button>
          <ToolButton onClick={onZoomIn} disabled={!canZoomIn} title="Zoom in (+)">
            <IconPlus />
          </ToolButton>
        </div>
        <ToolButton onClick={onZoomReset} title="Fit to screen (0)">
          <IconFit />
        </ToolButton>

        <span className="mx-1 h-6 w-px bg-brown/15" aria-hidden="true" />

        <ToolButton onClick={onToggleGrid} active={showGrid} title="Layout grid (G)">
          <IconGrid />
        </ToolButton>
        {hasChanges && (
          <ToolButton onClick={onToggleMarkers} active={showMarkers} title="Change markers (M)">
            <IconTarget />
          </ToolButton>
        )}
        <ToolButton onClick={onSwap} active={swapped} title="Swap sides (S)">
          <IconSwap />
        </ToolButton>
        <ToolButton onClick={onToggleFullscreen} title="Fullscreen (F)">
          {isFullscreen ? <IconShrink /> : <IconExpand />}
        </ToolButton>
      </div>
    </div>
  )
}

function ToolButton({ children, onClick, title, active = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={active || undefined}
      disabled={disabled}
      className={`flex h-8 items-center gap-1.5 rounded-lg px-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? 'bg-plum text-white' : 'hover:bg-peach/60'
      }`}
    >
      {children}
    </button>
  )
}

export default CompareToolbar
