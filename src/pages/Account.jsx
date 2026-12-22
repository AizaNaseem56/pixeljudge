import { useSearchParams } from 'react-router-dom'
import ProfileSettings from '../components/account/ProfileSettings'
import BillingSettings from '../components/account/BillingSettings'
import NotificationSettings from '../components/account/NotificationSettings'
import SecuritySettings from '../components/account/SecuritySettings'
import { useAccount } from '../hooks/useAccount'

const tabs = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'billing', label: 'Plan and usage', icon: '💳' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'security', label: 'Security', icon: '🔒' },
]

function Account() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { account, plan, usage } = useAccount()
  const active = tabs.some(tab => tab.id === searchParams.get('tab')) ? searchParams.get('tab') : 'profile'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Account settings</h2>
        <p className="text-brown/70">Manage your profile, plan, notifications and security.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <nav aria-label="Account sections" className="flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSearchParams({ tab: tab.id })}
              aria-current={active === tab.id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                active === tab.id ? 'bg-plum text-white' : 'bg-white/60 hover:bg-white'
              }`}
            >
              <span aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <section className="rounded-xl bg-white p-6 shadow lg:col-span-3">
          <h3 className="mb-6 text-lg font-semibold">{tabs.find(tab => tab.id === active).label}</h3>
          {active === 'profile' && <ProfileSettings key={account.email} account={account} />}
          {active === 'billing' && <BillingSettings account={account} plan={plan} usage={usage} />}
          {active === 'notifications' && <NotificationSettings account={account} />}
          {active === 'security' && <SecuritySettings />}
        </section>
      </div>
    </div>
  )
}

export default Account
