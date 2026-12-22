// Pricing plans. Used by the landing page, the pricing page, upgrade flow,
// account settings and usage limits.
// The server has its own copy of the prices in server/data/plans.js: keep both the same.

export const plans = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'For trying PixelJudge on a few designs.',
    monthly: 0,
    yearly: 0,
    limit: 3,
    features: [
      '3 analyses per month',
      'Design score and issue list',
      'Color, typography and spacing checks',
      'Before-and-after redesign preview',
      'Report history',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For freelancers and students who review often.',
    monthly: 10,
    yearly: 30,
    limit: 100,
    popular: true,
    features: [
      '100 analyses per month',
      'PDF export and share links',
      'Priority analysis queue',
      'Email support',
      'Everything in Free',
    ],
  },
  {
    id: 'agency',
    name: 'Agency',
    tagline: 'For teams reviewing client websites.',
    monthly: 50,
    yearly: 80,
    limit: null,
    features: [
      'Unlimited analyses',
      '5 team seats',
      'White-label PDF reports',
      'Client folders',
      'Everything in Pro',
    ],
  },
]

// Rows for the "Compare plans" table. true / false shows a tick or a dash.
export const comparisonRows = [
  { label: 'Analyses per month', values: { free: '3', pro: '100', agency: 'Unlimited' } },
  { label: 'Design score and issues', values: { free: true, pro: true, agency: true } },
  { label: 'Color, typography and spacing', values: { free: true, pro: true, agency: true } },
  { label: 'Redesign preview', values: { free: true, pro: true, agency: true } },
  { label: 'PDF export and share links', values: { free: false, pro: true, agency: true } },
  { label: 'Team seats', values: { free: '1', pro: '1', agency: '5' } },
  { label: 'White-label reports', values: { free: false, pro: false, agency: true } },
  { label: 'Support', values: { free: 'Community', pro: 'Email', agency: 'Priority email' } },
]

export const pricingFaq = [
  {
    question: 'Can I change plans later?',
    answer: 'Yes. Upgrades start straight away. Downgrades take effect at the end of your billing period.',
  },
  {
    question: 'What counts as an analysis?',
    answer: 'Each screenshot or sample you send for review counts as one analysis. Opening old reports is free.',
  },
  {
    question: 'Do unused analyses roll over?',
    answer: 'No. Your allowance resets on the first day of each month.',
  },
]

export function getPlan(id) {
  return plans.find(plan => plan.id === id) ?? plans[0]
}

// Price shown per month. Yearly plans are shown as their monthly equivalent.
export function monthlyPrice(plan, cycle) {
  if (cycle === 'yearly') return Math.round((plan.yearly / 12) * 100) / 100
  return plan.monthly
}

export function formatMoney(amount) {
  return amount % 1 === 0 ? `$${amount}` : `$${amount.toFixed(2)}`
}

export function yearlySavings(plan) {
  return plan.monthly * 12 - plan.yearly
}

// Biggest yearly saving across the paid plans, in percent (for the "Save up to" label).
export function bestYearlySavingPercent() {
  const paid = plans.filter(plan => plan.monthly > 0)
  return Math.max(...paid.map(plan => Math.round((yearlySavings(plan) / (plan.monthly * 12)) * 100)))
}
