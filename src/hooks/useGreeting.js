import { useEffect, useState } from 'react'
import { getGreeting } from '../utils/greeting'

// Returns the greeting and checks the clock every minute,
// so "Good morning" changes to "Good afternoon" without a page refresh.
export function useGreeting() {
  const [greeting, setGreeting] = useState(() => getGreeting())

  useEffect(() => {
    const timer = setInterval(() => setGreeting(getGreeting()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  return greeting
}
