import { useAccount } from '../../hooks/useAccount'

// First name and email of the logged-in user, shown in the top bar.
function UserChip() {
  const { account } = useAccount()
  if (!account) return null

  return (
    <div className="hidden text-right leading-tight sm:block">
      <p className="text-sm font-semibold">{account.firstName}</p>
      <p className="text-xs text-brown/70">{account.email}</p>
    </div>
  )
}

export default UserChip
