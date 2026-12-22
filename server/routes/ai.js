import { Router } from 'express'
import Report from '../models/Report.js'
import { requireAuth } from '../middleware/auth.js'
import { aiStatus, analyzeScreenshot, pricingChat } from '../services/ai.js'
import { addUsage } from '../services/usage.js'
import { notifyUser } from '../services/notify.js'
import { averageScore, checkUsage, toDetail } from './reports.js'

const router = Router()

// GET /api/ai/status  -> which AI is used (never the key itself)
router.get('/status', (req, res) => {
  const { provider, model, connected } = aiStatus()
  res.json({ provider, model, connected })
})

// POST /api/ai/analyze  { image, thumbnail, fileName }
// Sends the screenshot to the AI, saves the result as a report.
router.post('/analyze', requireAuth, async (req, res) => {
  if (!checkUsage(req, res)) return
  const { image, thumbnail, fileName = 'Uploaded design' } = req.body
  if (!image) return res.status(400).json({ message: 'No screenshot was sent.' })

  let result
  try {
    result = await analyzeScreenshot(image)
  } catch (error) {
    console.error('AI analysis failed:', error.message)
    return res.status(502).json({ message: `The AI could not analyze this screenshot: ${error.message}` })
  }

  const report = await Report.create({
    user: req.user._id,
    site: result.siteName === 'Uploaded design' ? fileName : result.siteName,
    url: 'upload',
    source: 'upload',
    scores: result.scores,
    overallScore: averageScore(result.scores),
    summary: result.summary,
    issues: result.issues,
    colorPairs: result.colorPairs,
    image,
    thumbnail,
    analyzedBy: result.analyzedBy,
    model: result.model,
  })

  addUsage(req.user)
  await req.user.save()
  await notifyUser(req.user._id, `Your report for ${report.site} is ready.`, `/reports/${report._id}`)
  res.status(201).json({ report: toDetail(report) })
})

// POST /api/ai/chat  { messages: [{ role: 'user' | 'assistant', text }] }
// Pricing questions. Works without logging in so visitors can ask too.
router.post('/chat', async (req, res) => {
  const messages = Array.isArray(req.body.messages) ? req.body.messages : []
  const clean = messages
    .filter(message => ['user', 'assistant'].includes(message.role) && typeof message.text === 'string')
    .map(message => ({ role: message.role, text: message.text.slice(0, 1000) }))
  if (!clean.length || clean.at(-1).role !== 'user') {
    return res.status(400).json({ message: 'Send a question.' })
  }

  try {
    res.json(await pricingChat(clean))
  } catch (error) {
    console.error('AI chat failed:', error.message)
    res.status(502).json({ message: 'The assistant is not available right now. Please try again.' })
  }
})

export default router
