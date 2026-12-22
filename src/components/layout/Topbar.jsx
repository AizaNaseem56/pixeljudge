import { useLocation } from 'react-router-dom'
import NotificationMenu from './NotificationMenu'
import ProfileMenu from './ProfileMenu'
import UserChip from './UserChip'
import { useGreeting } from '../../hooks/useGreeting'
import { useAccount } from '../../hooks/useAccount'

const titles = {
  '/analyze': 'New Analysis',
  '/history': 'Report History',
  '/designs': 'Saved Designs',
  '/pricing': 'Pricing',
  '/account': 'Account Settings',
  '/messages': 'Help & Messages',
}

function getTitle(pathname) {
  if (titles[pathname]) return titles[pathname]
  if (pathname.endsWith('/redesign')) return 'Redesign Preview'
  if (pathname.startsWith('/upgrade/')) return 'Upgrade'
  if (pathname.startsWith('/designs/')) return 'Saved Designs'
  if (pathname.endsWith('/fix')) return 'Fix Editor'
  if (pathname.startsWith('/reports/')) return 'Analysis Results'
  return 'PixelJudge'
}

function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const greeting = useGreeting()
  const { account } = useAccount()

  // On the dashboard the title greets the user by the time of day.
  const title = pathname === '/dashboard' ? `${greeting.text}, ${account?.firstName ?? ''}` : getTitle(pathname)

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between bg-cream px-6 py-4 shadow-sm print:hidden">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-2xl md:hidden" aria-label="Open menu">
          ☰
        </button>
        <h1 className="text-xl font-bold">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <UserChip />
        <NotificationMenu />
        <ProfileMenu />
      </div>
    </header>
  )
}

export default Topbar
