import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ChangeList from '../components/redesign/ChangeList'
import ChangeMarkers from '../components/redesign/ChangeMarkers'
import CompareToolbar from '../components/redesign/CompareToolbar'
import OverlayView from '../components/redesign/OverlayView'
import SideBySideView from '../components/redesign/SideBySideView'
import SliderView from '../components/redesign/SliderView'
import UploadCompare from '../components/redesign/UploadCompare'
import SaveDesignDialog from '../components/fix/SaveDesignDialog'
import { useImageRatio } from '../hooks/useImageRatio'
import { useZoomPan } from '../hooks/useZoomPan'
import { useReport } from '../hooks/useReport'
import { getRedesign } from '../data/redesigns'

function RedesignPreview() {
  const { reportId } = useParams()
  const location = useLocation()
  const { report, loading } = useReport(reportId)
  const sampleRedesign = getRedesign(reportId)

  // Images chosen by the user for uploaded screenshots (no AI redesign yet).
  const [custom, setCustom] = useState(null)
  const images = sampleRedesign ?? custom

  if (loading) {
    return <p className="text-brown/70">Loading…</p>
  }

  if (!report) {
    return (
      <Card>
        <EmptyState
          icon="🔍"
          title="Report not found"
          text="We could not find this report, so there is no redesign to show."
          actionLabel="New analysis"
          actionTo="/analyze"
        />
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to={`/reports/${reportId}`} state={location.state} className="text-sm font-semibold text-plum hover:underline">
            ← Back to report
          </Link>
          <h2 className="mt-1 text-2xl font-bold">{report.site}: before and after</h2>
          <p className="text-brown/70">
            {images
              ? 'Scroll to zoom, drag to pan, double-click to zoom in or reset.'
              : 'Upload an improved version to compare it with the original.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {custom && (
            <button
              type="button"
              onClick={() => setCustom(null)}
              className="text-sm font-semibold text-plum hover:underline"
            >
              Use different images
            </button>
          )}
          {images && (
            <SaveDesignDialog
              key={images.after}
              image={images.after}
              reportId={reportId}
              site={report.site}
              kind="redesign"
              fixes={(sampleRedesign ? report.issues : []).map(issue => ({
                issueId: issue.id, title: issue.title, category: issue.category, mode: 'redesigned', fix: issue.fix,
              }))}
              defaultName={`${report.site} – redesign`}
            />
          )}
        </div>
      </div>

      {images ? (
        <Comparison
          key={images.after}
          before={images.before}
          after={images.after}
          issues={sampleRedesign ? report.issues : []}
          sampleNote={Boolean(sampleRedesign)}
        />
      ) : (
        <UploadCompare
          initialBefore={report.isSample ? location.state?.image : report.image}
          onReady={(before, after) => setCustom({ before, after })}
        />
      )}
    </div>
  )
}

function Comparison({ before, after, issues, sampleNote }) {
  const [mode, setMode] = useState('slider')
  const [position, setPosition] = useState(50)
  const [orientation, setOrientation] = useState('horizontal')
  const [opacity, setOpacity] = useState(0.5)
  const [difference, setDifference] = useState(false)
  const [showAfter, setShowAfter] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [showMarkers, setShowMarkers] = useState(true)
  const [swapped, setSwapped] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const zoom = useZoomPan()
  const { zoomAt, reset, focusArea } = zoom
  const stageRef = useRef(null)
  const ratio = useImageRatio(before)

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen()
    else stageRef.current?.requestFullscreen?.()
  }, [])

  useEffect(() => {
    function handleChange() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleChange)
    return () => document.removeEventListener('fullscreenchange', handleChange)
  }, [])

  const selectChange = useCallback(
    id => {
      const issue = issues.find(item => item.id === id)
      if (!issue) return
      setActiveId(id)
      setShowMarkers(true)
      focusArea(issue.box)
    },
    [issues, focusArea]
  )

  function clearSelection() {
    setActiveId(null)
    reset()
  }

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return

      switch (event.key) {
        case '1': setMode('slider'); break
        case '2': setMode('side'); break
        case '3': setMode('overlay'); break
        case '4': setMode('toggle'); break
        case '+':
        case '=': zoomAt(1.25); break
        case '-':
        case '_': zoomAt(0.8); break
        case '0': reset(); break
        case 'g': setShowGrid(value => !value); break
        case 'm': setShowMarkers(value => !value); break
        case 's': setSwapped(value => !value); break
        case 'f': toggleFullscreen(); break
        case 'Escape': setActiveId(null); break
        case ' ':
          if (event.target.closest?.('button, a, [role="slider"]')) return
          event.preventDefault()
          setMode('toggle')
          setShowAfter(value => !value)
          break
        default:
          return
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [zoomAt, reset, toggleFullscreen])

  const hasChanges = issues.length > 0
  const markers = hasChanges && showMarkers ? (
    <ChangeMarkers changes={issues} activeId={activeId} scale={zoom.view.scale} onSelect={selectChange} />
  ) : null

  const original = { src: before, label: 'Original', overlay: null }
  const redesign = { src: after, label: 'Redesign', overlay: markers }
  const [first, second] = swapped ? [redesign, original] : [original, redesign]
  const shared = { first, second, ratio, zoom, showGrid }

  let view
  if (mode === 'slider') {
    view = <SliderView {...shared} position={position} onPositionChange={setPosition} orientation={orientation} />
  } else if (mode === 'side') {
    view = <SideBySideView {...shared} />
  } else if (mode === 'overlay') {
    view = (
      <OverlayView
        {...shared}
        opacity={opacity}
        difference={difference}
        label={difference ? 'Difference: changed areas light up' : `${second.label} at ${Math.round(opacity * 100)}%`}
      />
    )
  } else {
    view = (
      <OverlayView
        {...shared}
        opacity={showAfter ? 1 : 0}
        difference={false}
        label={`${showAfter ? second.label : first.label} · press Space to flip`}
      />
    )
  }

  return (
    <section ref={stageRef} className={`flex flex-col gap-3 ${isFullscreen ? 'h-screen bg-cream p-4' : ''}`}>
      <CompareToolbar
        mode={mode}
        onModeChange={setMode}
        zoomPercent={Math.round(zoom.view.scale * 100)}
        canZoomIn={zoom.canZoomIn}
        canZoomOut={zoom.canZoomOut}
        onZoomIn={() => zoomAt(1.25)}
        onZoomOut={() => zoomAt(0.8)}
        onZoomReset={reset}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(value => !value)}
        hasChanges={hasChanges}
        showMarkers={showMarkers}
        onToggleMarkers={() => setShowMarkers(value => !value)}
        swapped={swapped}
        onSwap={() => setSwapped(value => !value)}
        orientation={orientation}
        onToggleOrientation={() => setOrientation(value => (value === 'horizontal' ? 'vertical' : 'horizontal'))}
        opacity={opacity}
        onOpacityChange={setOpacity}
        difference={difference}
        onDifferenceChange={setDifference}
        flipLabel={showAfter ? second.label : first.label}
        onFlip={() => setShowAfter(value => !value)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      <div className={`grid min-h-0 gap-4 ${hasChanges ? 'lg:grid-cols-[minmax(0,1fr)_320px]' : ''} ${isFullscreen ? 'flex-1' : ''}`}>
        <div className={`min-h-[320px] rounded-xl bg-white p-2 shadow ${isFullscreen ? 'h-full' : 'h-[65vh]'}`}>
          {view}
        </div>
        {hasChanges && (
          <div className={`min-h-0 ${isFullscreen ? 'h-full' : 'lg:h-[65vh]'}`}>
            <ChangeList changes={issues} activeId={activeId} onSelect={selectChange} onClear={clearSelection} />
          </div>
        )}
      </div>

      {sampleNote && !isFullscreen && (
        <p className="text-xs text-brown/70">
          Sample redesign: each numbered fix matches an issue from the report. Real AI redesigns will
          appear here once analysis is connected.
        </p>
      )}
    </section>
  )
}

export default RedesignPreview
