import { Link, useNavigate } from 'react-router-dom'
import Dropdown from '../ui/Dropdown'
import { useAccount } from '../../hooks/useAccount'
import { getInitials } from '../../utils/formatters'
import { logout } from '../../utils/accountStore'

const itemClass = 'block px-4 py-2 text-sm hover:bg-peach/50'

function ProfileMenu() {
  const { account, plan } = useAccount()
  const navigate = useNavigate()

  if (!account) return null

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <Dropdown
      label="Account menu"
      width="w-60"
      trigger={
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-plum font-semibold text-white">
          {getInitials(account.name)}
        </span>
      }
    >
      <div className="border-b border-peach px-4 pb-3">
        <p className="truncate font-semibold">{account.name}</p>
        <p className="truncate text-xs text-brown/70">{account.email}</p>
        <span className="mt-2 inline-block rounded-full bg-peach px-2 py-0.5 text-xs font-semibold text-plum">
          {plan.name} plan
        </span>
      </div>
      <div className="py-1">
        <Link to="/account" className={itemClass}>Account settings</Link>
        <Link to="/account?tab=billing" className={itemClass}>Plan and billing</Link>
        <Link to="/pricing" className={itemClass}>Upgrade</Link>
        <Link to="/messages" className={itemClass}>Help and messages</Link>
        {account.role === 'admin' && <Link to="/admin" className={itemClass}>Admin dashboard</Link>}
      </div>
      <div className="border-t border-peach pt-1">
        <button type="button" onClick={handleLogout} className={`${itemClass} w-full text-left`}>Log out</button>
      </div>
    </Dropdown>
  )
}

export default ProfileMenu
