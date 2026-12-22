import { Link, NavLink } from 'react-router-dom'
import { useAccount } from '../../hooks/useAccount'

const links = [
  { label: 'Dashboard', to: '/dashboard', icon: '🏠' },
  { label: 'New Analysis', to: '/analyze', icon: '📤' },
  { label: 'Report History', to: '/history', icon: '🗂️' },
  { label: 'Saved Designs', to: '/designs', icon: '💾' },
  { label: 'Help & Messages', to: '/messages', icon: '💬' },
  { label: 'Pricing', to: '/pricing', icon: '💎' },
  { label: 'Account', to: '/account', icon: '⚙️' },
]

function Sidebar({ open, onClose }) {
  const { account, plan, usage } = useAccount()

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-linear-to-b from-plum via-midnight to-brown p-4 text-peach transition-transform md:translate-x-0 print:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Link to="/" className="mb-8 block px-3 font-brand text-2xl text-white">
          PixelJudge
        </Link>

        <nav className="space-y-1">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-mauve text-white' : 'hover:bg-white/10'
                }`
              }
            >
              <span>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <Link to="/account?tab=billing" onClick={onClose} className="block rounded-lg bg-white/10 p-3 text-sm hover:bg-white/15">
            <span className="flex justify-between font-semibold text-white">
              {plan.name} plan
              <span className="font-normal text-peach">
                {usage.limit === null ? `${usage.used} used` : `${usage.used}/${usage.limit}`}
              </span>
            </span>
            {usage.limit !== null && (
              <span className="mt-2 block h-1.5 rounded-full bg-white/20">
                <span className="block h-1.5 rounded-full bg-blush" style={{ width: `${usage.percent}%` }} />
              </span>
            )}
            {account?.plan === 'free' && <span className="mt-2 block text-xs text-blush">Upgrade for more analyses →</span>}
          </Link>

          {account?.role === 'admin' && (
            <Link to="/admin" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-white/10">
              <span>🛡️</span>
              Admin dashboard
            </Link>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar