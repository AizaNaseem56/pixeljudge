import { useParams, useLocation } from 'react-router-dom'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import OverallScoreCard from '../components/report/OverallScoreCard'
import ScoreBreakdown from '../components/report/ScoreBreakdown'
import IssueSummary from '../components/report/IssueSummary'
import IssueList from '../components/report/IssueList'
import ReportActions from '../components/report/ReportActions'
import ReportComments from '../components/report/ReportComments'
import IssueInspector from '../components/inspector/IssueInspector'
import DesignDetails from '../components/design/DesignDetails'
import FixCallout from '../components/fix/FixCallout'
import { useReport } from '../hooks/useReport'
import { sampleWebsites } from '../data/sampleWebsites'

const providerNames = { gemini: 'Google Gemini', openai: 'OpenAI', anthropic: 'Anthropic Claude' }

// The message above the screenshot: who made this report and how far to trust it.
function getNotice(report, hasUploadedImage) {
  if (report.isSample) {
    if (report.image) return ''
    return hasUploadedImage
      ? 'Demo analysis: this old demo report uses example markers, not a real review of your screenshot.'
      : 'Your uploaded screenshot is not available after a page refresh, so a sample image is shown. Marker positions are examples.'
  }
  if (report.analyzedBy === 'demo') {
    return 'Demo analysis: no AI key is set on the server yet, so these issues are examples, not a real review of your screenshot.'
  }
  const name = providerNames[report.analyzedBy] ?? 'AI'
  return `Analyzed by ${name}${report.model ? ` (${report.model})` : ''}. AI can make mistakes, so check that the markers point at the right places.`
}

function Report() {
  const { reportId } = useParams()
  const location = useLocation()
  const { report, loading, error } = useReport(reportId)

  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center gap-3 py-12 text-brown/70">
          <span className="h-6 w-6 animate-spin rounded-full border-4 border-peach border-t-plum" />
          Loading report…
        </div>
      </Card>
    )
  }

  if (!report) {
    return (
      <Card>
        <EmptyState
          icon="🔍"
          title="Report not found"
          text={error || 'We could not find this report. Start a new analysis to create one.'}
          actionLabel="New analysis"
          actionTo="/analyze"
        />
      </Card>
    )
  }

  const uploadedImage = location.state?.image
  const imageSrc = report.image ?? uploadedImage ?? sampleWebsites[0].image
  const notice = getNotice(report, Boolean(uploadedImage))

  const scoreValues = Object.values(report.scores)
  const overallScore = Math.round(scoreValues.reduce((sum, value) => sum + value, 0) / scoreValues.length)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{report.site}</h2>
          <p className="text-brown/70">Analyzed on {report.date}</p>
          {report.summary && <p className="mt-2 max-w-2xl text-brown/80">{report.summary}</p>}
        </div>
        <ReportActions reportId={reportId} image={report.isSample ? uploadedImage : undefined} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <OverallScoreCard score={overallScore} />
        <div className="lg:col-span-2">
          <ScoreBreakdown scores={report.scores} />
        </div>
      </div>

      <IssueSummary issues={report.issues} />
      <IssueInspector imageSrc={imageSrc} issues={report.issues} notice={notice} />
      {report.design && <DesignDetails key={reportId} details={report.design} imageSrc={imageSrc} />}
      <FixCallout reportId={reportId} issueCount={report.issues.length} imageState={location.state} />
      <IssueList issues={report.issues} />
      <ReportComments reportId={reportId} reportSite={report.site} />
    </div>
  )
}

export default Report
