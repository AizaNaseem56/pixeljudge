import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import UploadDropzone from '../components/upload/UploadDropzone'
import ImagePreview from '../components/upload/ImagePreview'
import FileInfo from '../components/upload/FileInfo'
import SampleGallery from '../components/upload/SampleGallery'
import AnalysisOptions from '../components/upload/AnalysisOptions'
import AnalyzeButton from '../components/upload/AnalyzeButton'
import AnalysisLoading from '../components/upload/AnalysisLoading'
import FormError from '../components/ui/FormError'
import { sampleWebsites } from '../data/sampleWebsites'
import { focusAreas } from '../data/focusAreas'
import { makeThumbnail, readFileAsDataUrl, validateScreenshot } from '../utils/fileHelpers'
import UsageLimitNotice from '../components/pricing/UsageLimitNotice'
import { useAccount } from '../hooks/useAccount'
import { refreshAccount } from '../utils/accountStore'
import { reportDetails } from '../data/reportDetails'
import { api } from '../api/client'

function Analyze() {
  const navigate = useNavigate()
  const { usage } = useAccount()

  const [screenshot, setScreenshot] = useState(null)
  const [dimensions, setDimensions] = useState(null)
  const [error, setError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [options, setOptions] = useState({
    focus: focusAreas.map(area => area.id),
    depth: 'quick',
  })

  // Sends the screenshot to the server. The server asks the AI, saves the
  // report in MongoDB and sends it back. Samples use their built-in report.
  async function startAnalysis() {
    setAnalyzing(true)
    setError('')
    try {
      let reportId
      if (screenshot.sampleId) {
        const sample = reportDetails[screenshot.sampleId]
        await api('/reports/sample', {
          method: 'POST',
          body: {
            sampleId: screenshot.sampleId,
            site: screenshot.name,
            url: screenshot.url,
            scores: sample.scores,
            issues: sample.issues,
          },
        })
        reportId = screenshot.sampleId
      } else {
        const image = await readFileAsDataUrl(screenshot.file)
        const thumbnail = await makeThumbnail(image)
        const { report } = await api('/ai/analyze', {
          method: 'POST',
          body: { image, thumbnail, fileName: screenshot.name },
        })
        reportId = report.id
      }
      await refreshAccount()
      navigate(`/reports/${reportId}`)
    } catch (requestError) {
      setError(requestError.message)
      setAnalyzing(false)
      if (requestError.code === 'LIMIT') refreshAccount()
    }
  }

  function releaseCurrentImage() {
    if (screenshot?.isUpload) {
      URL.revokeObjectURL(screenshot.src)
    }
  }

  function handleFileSelected(file) {
    const message = validateScreenshot(file)

    if (message) {
      setError(message)
      return
    }

    setError('')
    releaseCurrentImage()
    setScreenshot({
      name: file.name,
      size: file.size,
      src: URL.createObjectURL(file),
      file,
      isUpload: true,
    })
  }

  function handleSampleSelected(sample) {
    setError('')
    releaseCurrentImage()
    setScreenshot({ name: sample.name, src: sample.image, sampleId: sample.id, url: sample.url })
  }

  function handleRemove() {
    releaseCurrentImage()
    setScreenshot(null)
    setDimensions(null)
  }

  let hint = ''
  if (usage.atLimit) {
    hint = 'You have used all analyses on your plan this month.'
  } else if (!screenshot) {
    hint = 'Choose a screenshot or a sample first.'
  } else if (options.focus.length === 0) {
    hint = 'Select at least one thing to check.'
  }
  const canAnalyze = hint === ''

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Review a website design</h2>
        <p className="text-brown/70">
          Upload a screenshot or pick a sample, then start the analysis.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {screenshot ? (
            <div className="space-y-3">
              <ImagePreview
                src={screenshot.src}
                alt={`Preview of ${screenshot.name}`}
                onReplace={handleFileSelected}
                onRemove={handleRemove}
                onLoad={setDimensions}
              />
              <FileInfo
                name={screenshot.name}
                size={screenshot.size}
                dimensions={dimensions}
              />
              <FormError message={error} />
            </div>
          ) : (
            <UploadDropzone onFileSelected={handleFileSelected} error={error} />
          )}

          <SampleGallery
            samples={sampleWebsites}
            selectedId={screenshot?.sampleId}
            onSelect={handleSampleSelected}
          />
        </div>

        <div className="space-y-4">
          {usage.atLimit && <UsageLimitNotice limit={usage.limit} />}
          <AnalysisOptions options={options} onChange={setOptions} />
          <AnalyzeButton
            disabled={!canAnalyze}
            hint={hint}
            onClick={startAnalysis}
          />
        </div>
      </div>

      {analyzing && <AnalysisLoading duration={screenshot?.sampleId ? 2000 : 15000} />}
    </div>
  )
}

export default Analyze