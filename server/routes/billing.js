import { Router } from 'express'
import Payment from '../models/Payment.js'
import { requireAuth } from '../middleware/auth.js'
import { plans, priceFor } from '../data/plans.js'
import { notifyAdmins, notifyUser } from '../services/notify.js'

const router = Router()
router.use(requireAuth)

function addMonths(months) {
  const date = new Date()
  date.setMonth(date.getMonth() + months)
  return date
}

// POST /api/billing/upgrade  { planId, cycle, card: { brand, last4, expiry } }
// Demo checkout: no real money is taken, but a payment record is saved.
router.post('/upgrade', async (req, res) => {
  const { planId, cycle, card } = req.body
  if (!['pro', 'agency'].includes(planId)) return res.status(400).json({ message: 'Choose Pro or Agency.' })
  if (!['monthly', 'yearly'].includes(cycle)) return res.status(400).json({ message: 'Choose monthly or yearly billing.' })
  if (!/^\d{4}$/.test(card?.last4 ?? '')) return res.status(400).json({ message: 'Card details are missing.' })

  const amount = priceFor(planId, cycle)
  const payment = await Payment.create({
    user: req.user._id,
    plan: planId,
    billingCycle: cycle,
    amount,
    invoiceNumber: `INV-${Date.now().toString().slice(-8)}`,
  })

  const user = req.user
  user.plan = planId
  user.billingCycle = cycle
  user.renewsOn = addMonths(cycle === 'yearly' ? 12 : 1)
  user.cancelAtPeriodEnd = false
  user.card = { brand: card.brand || 'Card', last4: card.last4, expiry: card.expiry }
  await user.save()

  await notifyUser(user._id, `You are now on the ${plans[planId].name} plan. Receipt ${payment.invoiceNumber} is in Billing.`, '/account?tab=billing')
  await notifyAdmins(`${user.firstName} upgraded to ${plans[planId].name} (${cycle}, $${amount})`, '/admin/revenue')
  res.json({ user: user.toPublic() })
})

// POST /api/billing/cancel  -> keep the plan until renewsOn, then move to Free
router.post('/cancel', async (req, res) => {
  if (req.user.plan === 'free') return res.status(400).json({ message: 'You are already on the Free plan.' })
  req.user.cancelAtPeriodEnd = true
  await req.user.save()
  await notifyAdmins(`${req.user.firstName} cancelled their ${plans[req.user.plan].name} plan`, '/admin/users')
  res.json({ user: req.user.toPublic() })
})

// POST /api/billing/resume
router.post('/resume', async (req, res) => {
  req.user.cancelAtPeriodEnd = false
  await req.user.save()
  res.json({ user: req.user.toPublic() })
})

export default router
