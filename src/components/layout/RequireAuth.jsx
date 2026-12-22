import { Navigate, useLocation } from 'react-router-dom'
import { useAccount } from '../../hooks/useAccount'

// Wraps pages that need a login. Guests are sent to the login page.
function RequireAuth({ children }) {
  const { status, loggedOut } = useAccount()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-peach border-t-plum" role="status" aria-label="Loading" />
      </div>
    )
  }

  if (status === 'guest') {
    // Remember the page so the user comes back to it after logging in,
    // unless they just logged out on purpose.
    const state = loggedOut ? undefined : { from: location.pathname + location.search }
    return <Navigate to="/login" replace state={state} />
  }

  return children
}

export default RequireAuth
