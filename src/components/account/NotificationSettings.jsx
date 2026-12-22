import Toggle from '../ui/Toggle'
import { updateAccount } from '../../utils/accountStore'

const options = [
  { id: 'reportReady', label: 'Report ready', description: 'Email me when an analysis finishes.' },
  { id: 'usageAlerts', label: 'Usage alerts', description: 'Warn me when I have 1 analysis left this month.' },
  { id: 'weeklySummary', label: 'Weekly summary', description: 'A short digest of my scores every Monday.' },
  { id: 'productNews', label: 'Product news', description: 'New features and tips, about once a month.' },
]

// Toggles save straight away, so there is no save button.
function NotificationSettings({ account }) {
  function setOption(id, value) {
    updateAccount({ notifications: { [id]: value } }).catch(() => {})
  }

  return (
    <div>
      <p className="mb-2 text-sm text-brown/70">Emails go to {account.email}. Changes save automatically.</p>
      <div className="divide-y divide-peach">
        {options.map(option => (
          <Toggle
            key={option.id}
            label={option.label}
            description={option.description}
            checked={account.notifications[option.id]}
            onChange={value => setOption(option.id, value)}
          />
        ))}
      </div>
    </div>
  )
}

export default NotificationSettings
