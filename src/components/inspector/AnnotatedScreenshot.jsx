import { useRef, useEffect } from 'react'
import IssueHighlight from './IssueHighlight'
import IssueMarker from './IssueMarker'

function AnnotatedScreenshot({ imageSrc, issues, selectedId, onSelect, zoom }) {
  const scrollRef = useRef(null)
  const frameRef = useRef(null)

  useEffect(() => {
    const selected = issues.find(issue => issue.id === selectedId)
    if (!selected || zoom <= 1) return

    const scroller = scrollRef.current
    const frame = frameRef.current

    scroller.scrollTo({
      left: (selected.box.x / 100) * frame.offsetWidth - scroller.clientWidth / 2,
      top: (selected.box.y / 100) * frame.offsetHeight - scroller.clientHeight / 2,
      behavior: 'smooth',
    })
  }, [selectedId, zoom, issues])

  return (
    <div
      ref={scrollRef}
      className="max-h-[70vh] overflow-auto rounded-xl bg-white p-2 shadow print:max-h-none print:overflow-visible"
    >
      <div ref={frameRef} className="relative mx-auto" style={{ width: `${zoom * 100}%` }}>
        <img
          src={imageSrc}
          alt="Analyzed website screenshot"
          className="block h-auto w-full rounded-lg"
        />

        {issues.map(issue => (
          <IssueHighlight key={issue.id} box={issue.box} selected={issue.id === selectedId} />
        ))}

        {issues.map(issue => (
          <IssueMarker
            key={issue.id}
            issue={issue}
            selected={issue.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}

export default AnnotatedScreenshot