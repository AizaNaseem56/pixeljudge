import { Router } from 'express'
import Notification from '../models/Notification.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/notifications  -> my latest 20 notifications and how many are unread
router.get('/', async (req, res) => {
  const [items, unread] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ])
  res.json({
    unread,
    notifications: items.map(item => ({
      id: item._id.toString(),
      text: item.text,
      link: item.link,
      read: item.read,
      date: item.createdAt,
    })),
  })
})

// PATCH /api/notifications/read-all
router.patch('/read-all', async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true })
  res.json({ message: 'All read.' })
})

// PATCH /api/notifications/:id/read
router.patch('/:id/read', async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true }).catch(() => null)
  res.json({ message: 'Read.' })
})

export default router
