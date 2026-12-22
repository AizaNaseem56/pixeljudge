import { useMemo, useState } from 'react'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import StatusBadge from '../../components/admin/StatusBadge'
import { useApi } from '../../hooks/useApi'
import { api } from '../../api/client'
import { getInitials } from '../../utils/formatters'
import { formatDate } from '../../utils/historyStore'

const selectClass = 'rounded-lg border border-brown/30 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum'

function AdminUsers() {
  const { data, loading, error, reload } = useApi('/admin/users')
  const [search, setSearch] = useState('')
  const [plan, setPlan] = useState('all')
  const [status, setStatus] = useState('all')
  const [pending, setPending] = useState(null)
  const [actionError, setActionError] = useState('')

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase()
    return (data?.users ?? [])
      .filter(user => !text || `${user.name} ${user.email}`.toLowerCase().includes(text))
      .filter(user => plan === 'all' || user.plan === plan)
      .filter(user => status === 'all' || user.status === status)
  }, [data, search, plan, status])

  // Saves a change to one user in MongoDB, then reloads the list.
  async function updateUser(id, changes) {
    setActionError('')
    try {
      await api(`/admin/users/${id}`, { method: 'PATCH', body: changes })
      await reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  async function confirmStatusChange() {
    await updateUser(pending.id, { status: pending.status === 'suspended' ? 'active' : 'suspended' })
    setPending(null)
  }

  if (loading) return <p className="text-brown/70">Loading…</p>
  if (error) return <p className="text-red-700">{error}</p>

  const suspending = pending?.status !== 'suspended'

  return (
    <div className="space-y-4">
      <p className="text-sm text-brown/70">
        {data.users.length} accounts in the database. Plan changes and suspensions are saved straight to MongoDB.
      </p>

      <div className="flex flex-wrap gap-3 rounded-xl bg-white p-3 shadow">
        <input
          type="search"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search by name or email"
          aria-label="Search users"
          className="min-w-56 flex-1 rounded-lg border border-brown/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
        />
        <select aria-label="Filter by plan" value={plan} onChange={event => setPlan(event.target.value)} className={selectClass}>
          <option value="all">All plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="agency">Agency</option>
        </select>
        <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)} className={selectClass}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {actionError && <p className="text-sm text-red-700">{actionError}</p>}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        {visible.length === 0 ? (
          <EmptyState icon="👥" title="No users match" text="Try a different search or filter." />
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-brown/70">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Analyses</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold">Last active</th>
                <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-peach">
              {visible.map(user => {
                const isAdmin = user.role === 'admin'
                return (
                  <tr key={user.id} className={user.status === 'suspended' ? 'bg-red-50/50' : 'hover:bg-cream/60'}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mauve text-xs font-semibold text-white">
                          {getInitials(user.name)}
                        </span>
                        <span>
                          <span className="block font-medium">
                            {user.name} {isAdmin && <span className="ml-1 rounded bg-midnight px-1.5 py-0.5 text-[10px] font-semibold text-white">ADMIN</span>}
                          </span>
                          <span className="block text-xs text-brown/70">{user.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Plan for ${user.name}`}
                        value={user.plan}
                        disabled={isAdmin}
                        onChange={event => updateUser(user.id, { plan: event.target.value })}
                        className="rounded-md border border-brown/30 bg-white px-2 py-1 text-xs font-semibold disabled:opacity-50"
                      >
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                        <option value="agency">Agency</option>
                      </select>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={user.status} /></td>
                    <td className="px-4 py-3 text-right tabular-nums">{user.analyses}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(user.joined)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(user.lastActive)}</td>
                    <td className="px-4 py-3 text-right">
                      {!isAdmin && (
                        <button
                          type="button"
                          onClick={() => setPending(user)}
                          className={`rounded-md px-2 py-1 text-xs font-semibold ${
                            user.status === 'suspended' ? 'text-plum hover:bg-peach' : 'text-red-700 hover:bg-red-50'
                          }`}
                        >
                          {user.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={pending !== null}
        danger={suspending}
        title={suspending ? `Suspend ${pending?.name}?` : `Reactivate ${pending?.name}?`}
        message={
          suspending
            ? 'They will not be able to log in or run analyses until you reactivate them. Their reports are kept.'
            : 'They will be able to log in and run analyses again.'
        }
        confirmLabel={suspending ? 'Suspend user' : 'Reactivate'}
        onConfirm={confirmStatusChange}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}

export default AdminUsers
