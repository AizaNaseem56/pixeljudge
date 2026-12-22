import { createStore } from './storage'
import { getPlan } from '../data/plans'
import { api, getToken, setToken, setUnauthorizedHandler } from '../api/client'

// The logged-in user, loaded from the server.
// status: 'loading' (checking the saved login), 'ready' (logged in) or 'guest'.
export const accountStore = createStore({
  status: getToken() ? 'loading' : 'guest',
  user: null,
  invoices: [],
})

export function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// How many analyses are used and left this month (same rule as the server).
export function getUsage(user) {
  const plan = getPlan(user?.plan)
  const used = user?.usage?.month === currentMonthKey() ? user.usage.count : 0
  const limit = plan.limit
  return {
    used,
    limit,
    remaining: limit === null ? null : Math.max(limit - used, 0),
    percent: limit === null ? 0 : Math.min((used / limit) * 100, 100),
    atLimit: limit !== null && used >= limit,
  }
}

function setUser(user) {
  accountStore.set(state => ({ ...state, status: 'ready', user }))
}

// Loads the user and their invoices again (after an analysis, upgrade, ...).
export async function refreshAccount() {
  const { user, invoices } = await api('/auth/me')
  accountStore.set({ status: 'ready', user, invoices })
  return user
}

// On page load: if a login token is saved, check it is still valid.
export async function loadSession() {
  if (!getToken()) return
  try {
    await refreshAccount()
  } catch {
    logout(false)
  }
}

export async function login(email, password) {
  const { token } = await api('/auth/login', { method: 'POST', body: { email, password } })
  setToken(token)
  return refreshAccount()
}

export async function signup(name, email, password) {
  const { token } = await api('/auth/signup', { method: 'POST', body: { name, email, password } })
  setToken(token)
  return refreshAccount()
}

// byChoice = true when the user clicked "Log out" (then the login page should
// not send the next person back to this user's last page).
export function logout(byChoice = true) {
  setToken(null)
  accountStore.set({ status: 'guest', user: null, invoices: [], loggedOut: byChoice })
}

// Expired or invalid login: go to the login page and come back afterwards.
setUnauthorizedHandler(() => logout(false))

export async function updateAccount(changes) {
  const { user } = await api('/auth/me', { method: 'PATCH', body: changes })
  setUser(user)
}

export function changePassword(current, next) {
  return api('/auth/password', { method: 'POST', body: { current, next } })
}

// After this, the page should navigate away and then call logout().
export async function deleteAccount() {
  await api('/auth/me', { method: 'DELETE' })
}

export async function changePlan(planId, cycle, card) {
  await api('/billing/upgrade', { method: 'POST', body: { planId, cycle, card } })
  await refreshAccount()
}

export async function cancelSubscription() {
  const { user } = await api('/billing/cancel', { method: 'POST' })
  setUser(user)
}

export async function resumeSubscription() {
  const { user } = await api('/billing/resume', { method: 'POST' })
  setUser(user)
}
