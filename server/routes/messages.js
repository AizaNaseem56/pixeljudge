import { Router } from 'express'
import Message from '../models/Message.js'
import { requireAuth } from '../middleware/auth.js'
import { notifyAdmins, notifyUser } from '../services/notify.js'

const router = Router()
router.use(requireAuth)

export function toMessageJson(message) {
  const user = message.user?.firstName ? message.user : null
  return {
    id: message._id.toString(),
    type: message.type,
    subject: message.subject,
    body: message.body,
    reportId: message.reportId,
    reportSite: message.reportSite,
    status: message.status,
    replies: message.replies.map(reply => ({
      id: reply._id.toString(),
      from: reply.from,
      name: reply.name,
      body: reply.body,
      date: reply.createdAt,
    })),
    date: message.createdAt,
    updatedAt: message.updatedAt,
    user: user ? { id: user._id.toString(), name: `${user.firstName} ${user.lastName}`.trim(), email: user.email } : undefined,
  }
}

// GET /api/messages?reportId=bakery  -> my messages (optionally for one report)
router.get('/', async (req, res) => {
  const filter = { user: req.user._id }
  if (req.query.reportId) filter.reportId = req.query.reportId
  const messages = await Message.find(filter).sort({ updatedAt: -1 })
  res.json({ messages: messages.map(toMessageJson) })
})

// POST /api/messages  { type, subject, body, reportId?, reportSite? }
router.post('/', async (req, res) => {
  const { type = 'question', subject = '', body = '', reportId = null, reportSite = null } = req.body
  if (body.trim().length < 3) return res.status(400).json({ message: 'Write a message first.' })

  const isComment = type === 'comment'
  const message = await Message.create({
    user: req.user._id,
    type: isComment ? 'comment' : 'question',
    subject: subject.trim() || (isComment ? `Comment on ${reportSite}` : 'Question'),
    body: body.trim(),
    reportId: isComment ? reportId : null,
    reportSite: isComment ? reportSite : null,
  })

  const what = isComment ? `commented on ${reportSite}` : `sent a question: "${message.subject}"`
  await notifyAdmins(`${req.user.firstName} ${what}`, '/admin/messages')
  res.status(201).json({ message: toMessageJson(message) })
})

// POST /api/messages/:id/replies  { body }  -> the user or an admin replies
router.post('/:id/replies', async (req, res) => {
  const message = await Message.findById(req.params.id).catch(() => null)
  const isAdmin = req.user.role === 'admin'
  if (!message || (!isAdmin && !message.user.equals(req.user._id))) {
    return res.status(404).json({ message: 'Message not found.' })
  }
  const body = String(req.body.body || '').trim()
  if (body.length < 2) return res.status(400).json({ message: 'Write a reply first.' })

  message.replies.push({ from: isAdmin ? 'admin' : 'user', name: req.user.firstName, body })
  message.status = isAdmin ? 'answered' : 'open'
  await message.save()

  if (isAdmin) {
    const link = message.type === 'comment' ? `/reports/${message.reportId}` : '/messages'
    await notifyUser(message.user, `Support replied to "${message.subject}"`, link)
  } else {
    await notifyAdmins(`${req.user.firstName} replied to "${message.subject}"`, '/admin/messages')
  }
  res.json({ message: toMessageJson(message) })
})

export default router
