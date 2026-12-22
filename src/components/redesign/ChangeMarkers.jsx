import { severityStyles } from '../../data/severity'

// Numbered boxes on the redesign showing where each issue was fixed.
// Borders and badges are counter-scaled so they stay crisp when zoomed in.
function ChangeMarkers({ changes, activeId, scale, onSelect }) {
  return changes.map((change, index) => {
    const active = change.id === activeId
    const { x, y, w, h } = change.box

    return (
      <button
        key={change.id}
        type="button"
        data-no-pan
        onClick={() => onSelect(change.id)}
        aria-label={`Fix ${index + 1}: ${change.title}`}
        title={change.title}
        className={`absolute cursor-pointer rounded-md border-solid border-white transition-colors ${
          active ? 'bg-plum/20' : 'bg-transparent hover:bg-plum/10'
        }`}
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: `${w}%`,
          height: `${h}%`,
          borderWidth: 2 / scale,
          boxShadow: `0 0 0 ${(active ? 4 : 1.5) / scale}px ${active ? '#522B5B' : 'rgba(82,43,91,.7)'}`,
        }}
      >
        <span
          className={`absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-lg ${
            severityStyles[change.severity]
          }`}
          style={{ transform: `translate(-50%, -50%) scale(${(active ? 1.2 : 1) / scale})` }}
        >
          {index + 1}
        </span>
      </button>
    )
  })
}

export default ChangeMarkers
