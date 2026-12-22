import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAccount } from '../../hooks/useAccount'
import { useGreeting } from '../../hooks/useGreeting'
import NotificationMenu from './NotificationMenu'
import ProfileMenu from './ProfileMenu'
import UserChip from './UserChip'
import Card from '../ui/Card'
import EmptyState from '../ui/EmptyState'

const links = [
  { label: 'Overview', to: '/admin', icon: '📊', end: true },
  { label: 'Users', to: '/admin/users', icon: '👥' },
  { label: 'Analyses', to: '/admin/analyses', icon: '🔍' },
  { label: 'Revenue', to: '/admin/revenue', icon: '💰' },
  { label: 'Messages', to: '/admin/messages', icon: '💬' },
]

const titles = {
  '/admin/messages': 'Messages',
  '/admin/users': 'Users',
  '/admin/analyses': 'Analyses',
  '/admin/revenue': 'Revenue',
}

// Separate shell for the admin area, so admins can't confuse it with their own account.
function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { account } = useAccount()
  const greeting = useGreeting()
  const title = pathname === '/admin' ? `${greeting.text}, ${account?.firstName ?? ''}` : titles[pathname] ?? 'Admin'

  return (
    <div className="min-h-screen bg-[#f6efec]">
      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-black/40 md:hidden" />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-brown p-4 text-peach transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Link to="/admin" className="mb-1 block px-3 font-brand text-2xl text-white">PixelJudge</Link>
        <span className="mb-8 ml-3 w-fit rounded-full bg-mauve px-2 py-0.5 text-xs font-semibold text-white">
          Admin
        </span>

        <nav className="space-y-1">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-plum text-white' : 'hover:bg-white/10'
                }`
              }
            >
              <span aria-hidden="true">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/dashboard" className="mt-auto rounded-lg px-3 py-2 text-sm hover:bg-white/10">
          ← Back to app
        </Link>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-10 flex items-center justify-between bg-white px-6 py-4 shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="text-2xl md:hidden" aria-label="Open admin menu">☰</button>
            <h1 className="text-xl font-bold">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <UserChip />
            <NotificationMenu />
            <ProfileMenu />
          </div>
        </header>

        <main className="p-6">
          {account?.role === 'admin' ? (
            <Outlet />
          ) : (
            <Card>
              <EmptyState icon="🔒" title="Admins only" text="Your account does not have access to the admin dashboard." actionLabel="Back to dashboard" actionTo="/dashboard" />
            </Card>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
