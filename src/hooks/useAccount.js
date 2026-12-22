import { useSyncExternalStore } from 'react'
import { accountStore, getUsage } from '../utils/accountStore'
import { getPlan } from '../data/plans'

// The logged-in user, their plan and their usage this month.
export function useAccount() {
  const { status, user, invoices, loggedOut } = useSyncExternalStore(accountStore.subscribe, accountStore.get)
  const account = user ? { ...user, invoices } : null
  return { status, loggedOut, account, plan: getPlan(user?.plan), usage: getUsage(user) }
}
