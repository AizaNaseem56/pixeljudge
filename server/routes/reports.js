import { Router } from 'express'
import Report from '../models/Report.js'
import { requireAuth } from '../middleware/auth.js'
import { addUsage, getUsage } from '../services/usage.js'
import { notifyUser } from '../services/notify.js'

const router = Router()
router.use(requireAuth)

const severities = ['critical', 'high', 'medium', 'low']

export function averageScore(scores) {
  const values = Object.values(scores ?? {}).filter(value => typeof value === 'number')
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0
}

// Short version of a report for lists (no big image).
export function toListItem(report) {
  const issueCounts = Object.fromEntries(
    severities.map(level => [level, report.issues.filter(issue => issue.severity === level).length])
  )
  return {
    id: report._id.toString(),
    // The page to open: samples use their built-in report, uploads use the database id.
    reportId: report.sampleId ?? report._id.toString(),
    site: report.site,
    url: report.url,
    source: report.source,
    sampleId: report.sampleId,
    date: report.createdAt,
    scores: report.scores,
    score: report.overallScore ?? averageScore(report.scores),
    issueCounts,
    issueTotal: report.issues.length,
    topIssues: report.issues.slice(0, 3).map(issue => issue.title),
    thumbnail: report.thumbnail,
    analyzedBy: report.analyzedBy,
  }
}

// Full report for the report page.
export function toDetail(report) {
  return {
    ...toListItem(report),
    summary: report.summary,
    issues: report.issues,
    colorPairs: report.colorPairs,
    image: report.image,
    model: report.model,
  }
}

// Stops the request if the user has used all analyses this month.
export function checkUsage(req, res) {
  if (getUsage(req.user).atLimit) {
    res.status(403).json({ message: 'You have used all analyses on your plan this month. Upgrade to keep going.', code: 'LIMIT' })
    return false
  }
  return true
}

// GET /api/reports  -> my reports, newest first
router.get('/', async (req, res) => {
  const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({ reports: reports.map(toListItem) })
})

// GET /api/reports/:id  -> one of my reports (admins can open any)
router.get('/:id', async (req, res) => {
  const report = await Report.findById(req.params.id).catch(() => null)
  const allowed = report && (report.user.equals(req.user._id) || req.user.role === 'admin')
  if (!allowed) return res.status(404).json({ message: 'Report not found.' })
  res.json({ report: toDetail(report) })
})

// POST /api/reports/sample  { sampleId, site, url, scores, issues }
// Saves a review of one of the built-in sample websites.
router.post('/sample', async (req, res) => {
  if (!checkUsage(req, res)) return
  const { sampleId, site, url, scores, issues = [] } = req.body
  if (!sampleId || !site) return res.status(400).json({ message: 'Missing sample details.' })

  const report = await Report.create({
    user: req.user._id,
    site,
    url,
    source: 'sample',
    sampleId,
    scores,
    overallScore: averageScore(scores),
    issues,
    analyzedBy: 'sample',
  })
  addUsage(req.user)
  await req.user.save()
  await notifyUser(req.user._id, `Your report for ${site} is ready.`, `/reports/${sampleId}`)
  res.status(201).json({ report: toListItem(report) })
})

// DELETE /api/reports/:id
router.delete('/:id', async (req, res) => {
  const report = await Report.findById(req.params.id).catch(() => null)
  if (!report || !report.user.equals(req.user._id)) return res.status(404).json({ message: 'Report not found.' })
  await Report.deleteOne({ _id: report._id })
  res.json({ message: 'Report deleted.' })
})

export default router
