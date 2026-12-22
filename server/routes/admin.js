import { Router } from 'express'
import User from '../models/User.js'
import Report from '../models/Report.js'
import Payment from '../models/Payment.js'
import Message from '../models/Message.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { monthlyValue, plans } from '../data/plans.js'
import { notifyUser } from '../services/notify.js'
import { averageScore } from './reports.js'
import { toMessageJson } from './messages.js'

const router = Router()
router.use(requireAuth, requireAdmin)

const DAY = 24 * 60 * 60 * 1000
const monthKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
const fullName = user => (user ? `${user.firstName} ${user.lastName}`.trim() : 'Deleted user')

// Makes a lookup table { userId: user } so lists can show names.
async function usersById() {
  const users = await User.find()
  return Object.fromEntries(users.map(user => [user._id.toString(), user]))
}

// GET /api/admin/overview  -> numbers and charts for the admin home page
router.get('/overview', async (req, res) => {
  const [users, reports, payments, openMessages] = await Promise.all([
    User.find({ role: 'user' }),
    Report.find().select('-image -thumbnail'),
    Payment.find({ status: 'paid' }),
    Message.countDocuments({ status: 'open' }),
  ])
  const now = new Date()

  const paying = users.filter(user => user.plan !== 'free' && user.status === 'active')
  const mrr = paying.reduce((sum, user) => sum + monthlyValue(user.plan, user.billingCycle), 0)

  // Money collected in each of the last 6 months.
  const revenueByMonth = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)
    const key = monthKey(date)
    return {
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      value: payments.filter(payment => monthKey(payment.createdAt) === key).reduce((sum, payment) => sum + payment.amount, 0),
    }
  })

  // Analyses per day for the last 14 days.
  const analysesPerDay = Array.from({ length: 14 }, (_, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13 + index)
    const next = new Date(day.getTime() + DAY)
    return {
      label: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      short: String(day.getDate()),
      value: reports.filter(report => report.createdAt >= day && report.createdAt < next).length,
    }
  })

  const lookup = Object.fromEntries(users.map(user => [user._id.toString(), user]))

  res.json({
    kpis: {
      totalUsers: users.length,
      newUsersThisMonth: users.filter(user => monthKey(user.createdAt) === monthKey(now)).length,
      payingUsers: paying.length,
      mrr: Math.round(mrr * 100) / 100,
      analysesLast14Days: analysesPerDay.reduce((sum, day) => sum + day.value, 0),
      totalReports: reports.length,
      openMessages,
    },
    usersByPlan: Object.keys(plans).map(id => ({ label: plans[id].name, value: users.filter(user => user.plan === id).length })),
    revenueByMonth,
    analysesPerDay,
    newestUsers: [...users]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5)
      .map(user => ({ id: user._id, name: fullName(user), email: user.email, plan: user.plan, joined: user.createdAt })),
    latestReports: [...reports]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5)
      .map(report => ({ id: report._id, site: report.site, user: fullName(lookup[report.user.toString()]), score: report.overallScore })),
  })
})

// GET /api/admin/users
router.get('/users', async (req, res) => {
  const [users, reports] = await Promise.all([User.find().sort({ createdAt: -1 }), Report.find().select('user')])
  res.json({
    users: users.map(user => ({
      ...user.toPublic(),
      analyses: reports.filter(report => report.user.equals(user._id)).length,
      joined: user.createdAt,
      lastActive: user.lastActiveAt,
    })),
  })
})

// PATCH /api/admin/users/:id  { plan?, status? }
router.patch('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id).catch(() => null)
  if (!user) return res.status(404).json({ message: 'User not found.' })
  if (user._id.equals(req.user._id)) return res.status(400).json({ message: 'You cannot change your own admin account here.' })

  const { plan, status } = req.body
  if (plan && plans[plan] && plan !== user.plan) {
    user.plan = plan
    await notifyUser(user._id, `An admin changed your plan to ${plans[plan].name}.`, '/account?tab=billing')
  }
  if (status && ['active', 'suspended'].includes(status)) user.status = status
  await user.save()
  res.json({ user: user.toPublic() })
})

// GET /api/admin/reports  -> every analysis (without the big images)
router.get('/reports', async (req, res) => {
  const [reports, lookup] = await Promise.all([Report.find().select('-image -thumbnail').sort({ createdAt: -1 }), usersById()])
  res.json({
    reports: reports.map(report => {
      const owner = lookup[report.user.toString()]
      return {
        id: report._id,
        site: report.site,
        user: fullName(owner),
        plan: owner?.plan ?? 'free',
        date: report.createdAt,
        score: report.overallScore ?? averageScore(report.scores),
        issues: report.issues.length,
        source: report.source,
        analyzedBy: report.analyzedBy,
      }
    }),
  })
})

// GET /api/admin/payments
router.get('/payments', async (req, res) => {
  const [payments, lookup] = await Promise.all([Payment.find().sort({ createdAt: -1 }), usersById()])
  res.json({
    payments: payments.map(payment => ({
      id: payment.invoiceNumber,
      user: fullName(lookup[payment.user.toString()]),
      plan: payment.plan,
      billingCycle: payment.billingCycle,
      amount: payment.amount,
      date: payment.createdAt,
      status: payment.status,
    })),
  })
})

// GET /api/admin/messages  -> every question and comment, newest activity first
router.get('/messages', async (req, res) => {
  const [messages, lookup] = await Promise.all([Message.find().sort({ updatedAt: -1 }), usersById()])
  res.json({
    messages: messages.map(message => toMessageJson({ ...message.toObject(), _id: message._id, replies: message.replies, user: lookup[message.user.toString()] })),
  })
})

export default router
