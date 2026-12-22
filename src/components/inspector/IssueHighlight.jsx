function IssueHighlight({ box, selected }) {
  return (
    <div
      style={{
        left: `${box.x}%`,
        top: `${box.y}%`,
        width: `${box.w}%`,
        height: `${box.h}%`,
      }}
      className={`pointer-events-none absolute rounded-md border-2 border-white transition-all ${
        selected ? 'bg-plum/20 ring-4 ring-plum' : 'ring-1 ring-plum/60'
      }`}
    />
  )
}

export default IssueHighlight