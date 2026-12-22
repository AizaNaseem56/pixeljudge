import { Router } from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Report from '../models/Report.js'
import Message from '../models/Message.js'
import Notification from '../models/Notification.js'
import Payment from '../models/Payment.js'
import SavedDesign from '../models/SavedDesign.js'
import { createToken, requireAuth } from '../middleware/auth.js'
import { notifyAdmins, notifyUser } from '../services/notify.js'

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Splits "Sara Malik" into first and last name.
function splitName(fullName) {
  const [firstName, ...rest] = fullName.trim().split(/\s+/)
  return { firstName, lastName: rest.join(' ') }
}

// POST /api/auth/signup  { name, email, password }
router.post('/signup', async (req, res) => {
  const { name = '', email = '', password = '' } = req.body
  if (name.trim().length < 2) return res.status(400).json({ message: 'Enter your full name.' })
  if (!emailPattern.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' })

  const exists = await User.findOne({ email: email.toLowerCase() })
  if (exists) return res.status(409).json({ message: 'An account with this email already exists.' })

  const user = await User.create({
    ...splitName(name),
    email,
    passwordHash: await bcrypt.hash(password, 10),
  })

  await notifyUser(user._id, `Welcome to PixelJudge, ${user.firstName}! Upload a screenshot to start.`, '/analyze')
  await notifyAdmins(`New sign-up: ${user.firstName} ${user.lastName} (${user.email})`, '/admin/users')

  res.status(201).json({ token: createToken(user), user: user.toPublic() })
})

// POST /api/auth/login  { email, password }
router.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body
  const user = await User.findOne({ email: email.toLowerCase() })
  const correct = user && (await bcrypt.compare(password, user.passwordHash))
  if (!correct) return res.status(401).json({ message: 'Wrong email or password.' })
  if (user.status === 'suspended') return res.status(403).json({ message: 'Your account is suspended. Contact support.' })

  user.lastActiveAt = new Date()
  await user.save()
  res.json({ token: createToken(user), user: user.toPublic() })
})

// When the renewal date has passed: a cancelled plan drops to Free,
// otherwise the plan renews for another period (demo: no real charge).
function applyRenewal(user) {
  if (!user.renewsOn || user.renewsOn > new Date()) return
  if (user.cancelAtPeriodEnd || user.plan === 'free') {
    user.plan = 'free'
    user.renewsOn = null
    user.cancelAtPeriodEnd = false
    user.card = undefined
  } else {
    const next = new Date(user.renewsOn)
    next.setMonth(next.getMonth() + (user.billingCycle === 'yearly' ? 12 : 1))
    user.renewsOn = next
  }
}

// GET /api/auth/me  -> the logged-in user, plus their invoices
router.get('/me', requireAuth, async (req, res) => {
  applyRenewal(req.user)
  req.user.lastActiveAt = new Date()
  await req.user.save()
  const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({
    user: req.user.toPublic(),
    invoices: payments.map(payment => ({
      id: payment.invoiceNumber,
      date: payment.createdAt,
      description: `${payment.plan === 'pro' ? 'Pro' : 'Agency'} plan (${payment.billingCycle})`,
      amount: payment.amount,
      status: payment.status,
    })),
  })
})

// PATCH /api/auth/me  { name?, email?, company?, notifications? }
router.patch('/me', requireAuth, async (req, res) => {
  const { name, email, company, notifications } = req.body
  const user = req.user

  if (name !== undefined) {
    if (name.trim().length < 2) return res.status(400).json({ message: 'Enter your full name.' })
    Object.assign(user, splitName(name))
  }
  if (email !== undefined && email.toLowerCase() !== user.email) {
    if (!emailPattern.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    const taken = await User.findOne({ email: email.toLowerCase() })
    if (taken) return res.status(409).json({ message: 'This email is already used by another account.' })
    user.email = email
  }
  if (company !== undefined) user.company = company
  if (notifications) user.notificationSettings = { ...user.toObject().notificationSettings, ...notifications }

  await user.save()
  res.json({ user: user.toPublic() })
})

// POST /api/auth/password  { current, next }
router.post('/password', requireAuth, async (req, res) => {
  const { current = '', next = '' } = req.body
  if (!(await bcrypt.compare(current, req.user.passwordHash))) {
    return res.status(400).json({ message: 'Your current password is wrong.' })
  }
  if (next.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters.' })
  req.user.passwordHash = await bcrypt.hash(next, 10)
  await req.user.save()
  res.json({ message: 'Password updated.' })
})

// DELETE /api/auth/me  -> deletes the account and everything that belongs to it
router.delete('/me', requireAuth, async (req, res) => {
  const id = req.user._id
  await Promise.all([
    Report.deleteMany({ user: id }),
    Message.deleteMany({ user: id }),
    Notification.deleteMany({ user: id }),
    Payment.deleteMany({ user: id }),
    SavedDesign.deleteMany({ user: id }),
  ])
  await User.deleteOne({ _id: id })
  res.json({ message: 'Account deleted.' })
})

export default router
