// Plan prices used by the server (checkout, revenue, pricing chatbot).
// Keep these the same as src/data/plans.js in the frontend.
export const plans = {
  free: { name: 'Free', monthly: 0, yearly: 0, limit: 3 },
  pro: { name: 'Pro', monthly: 10, yearly: 30, limit: 100 },
  agency: { name: 'Agency', monthly: 50, yearly: 80, limit: null }, // null = unlimited
}

export function priceFor(planId, cycle) {
  const plan = plans[planId]
  return cycle === 'yearly' ? plan.yearly : plan.monthly
}

// Yearly payments count as 1/12 per month in "monthly recurring revenue".
export function monthlyValue(planId, cycle) {
  return cycle === 'yearly' ? plans[planId].yearly / 12 : plans[planId].monthly
}
