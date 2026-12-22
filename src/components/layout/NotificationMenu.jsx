import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Dropdown from '../ui/Dropdown'
import { api } from '../../api/client'
import { timeAgo } from '../../utils/timeAgo'

// How often to check the server for new notifications.
const CHECK_EVERY = 20 * 1000

// The bell in the top bar. Used on both the user dashboard and the admin dashboard.
function NotificationMenu() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Load now, then check again every 20 seconds.
  useEffect(() => {
    function load() {
      api('/notifications')
        .then(data => {
          setNotifications(data.notifications)
          setUnreadCount(data.unread)
        })
        .catch(() => {}) // Not logged in or server offline: keep the last list.
    }
    load()
    const timer = setInterval(load, CHECK_EVERY)
    return () => clearInterval(timer)
  }, [])

  async function markAllRead() {
    setNotifications(notifications.map(item => ({ ...item, read: true })))
    setUnreadCount(0)
    await api('/notifications/read-all', { method: 'PATCH' }).catch(() => {})
  }

  async function open(item) {
    if (!item.read) {
      setNotifications(notifications.map(other => (other.id === item.id ? { ...other, read: true } : other)))
      setUnreadCount(count => Math.max(count - 1, 0))
      api(`/notifications/${item.id}/read`, { method: 'PATCH' }).catch(() => {})
    }
    if (item.link) navigate(item.link)
  }

  return (
    <Dropdown
      label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
      width="w-80"
      trigger={
        <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-sm">
          🔔
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-plum px-1 text-xs font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </span>
      }
    >
      <div className="flex items-center justify-between px-4 pb-2">
        <p className="font-semibold">Notifications</p>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-xs font-semibold text-plum hover:underline">
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-brown/70">No notifications yet.</p>
      ) : (
        <ul className="max-h-80 divide-y divide-peach overflow-y-auto">
          {notifications.map(item => (
            <li key={item.id}>
              <button
                type="button"
                data-close
                onClick={() => open(item)}
                className={`block w-full px-4 py-3 text-left text-sm hover:bg-peach/30 ${item.read ? '' : 'bg-peach/40'}`}
              >
                <span className="flex items-start gap-2">
                  {!item.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-plum" aria-label="Unread" />}
                  <span>
                    <span className="block">{item.text}</span>
                    <span className="mt-1 block text-xs text-brown/70">{timeAgo(item.date)}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  )
}

export default NotificationMenu
