import { plans } from '../data/plans.js'

export function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// How many analyses the user has used this month, and whether they hit the limit.
export function getUsage(user) {
  const used = user.usage.month === currentMonthKey() ? user.usage.count : 0
  const limit = plans[user.plan].limit
  return { used, limit, atLimit: limit !== null && used >= limit }
}

// Adds one analysis to this month's count (resets when the month changes).
export function addUsage(user) {
  const month = currentMonthKey()
  const count = user.usage.month === month ? user.usage.count + 1 : 1
  user.usage = { month, count }
}
