import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/ui/EmptyState'
import MessageThread from '../../components/messages/MessageThread'
import { useApi } from '../../hooks/useApi'
import { timeAgo } from '../../utils/timeAgo'

const filters = [
  { id: 'open', label: 'Waiting for reply' },
  { id: 'answered', label: 'Answered' },
  { id: 'all', label: 'All' },
]

// Admin inbox: every question and report comment from users.
function AdminMessages() {
  const { data, loading, error, reload } = useApi('/admin/messages')
  const [filter, setFilter] = useState('open')
  const [selectedId, setSelectedId] = useState(null)

  const messages = useMemo(() => data?.messages ?? [], [data])
  const visible = messages.filter(message => filter === 'all' || message.status === filter)
  const selected = messages.find(message => message.id === selectedId) ?? visible[0]

  if (loading) return <p className="text-brown/70">Loading…</p>
  if (error) return <p className="text-red-700">{error}</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {filters.map(item => {
          const count = item.id === 'all' ? messages.length : messages.filter(message => message.status === item.id).length
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${filter === item.id ? 'bg-plum text-white' : 'bg-white hover:bg-peach'}`}
            >
              {item.label} ({count})
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl bg-white shadow">
          <EmptyState icon="📭" title="Nothing here" text="No messages in this list." />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          <ul className="space-y-2 lg:col-span-2">
            {visible.map(message => (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(message.id)}
                  className={`w-full rounded-xl bg-white p-4 text-left shadow transition ${
                    selected?.id === message.id ? 'ring-2 ring-plum' : 'hover:bg-cream'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{message.subject}</span>
                    <span className="shrink-0 text-xs text-brown/60">{timeAgo(message.updatedAt)}</span>
                  </span>
                  <span className="mt-1 block truncate text-sm text-brown/75">{message.body}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium">{message.user?.name}</span>
                    <span className="rounded-full bg-cream px-2 py-0.5">{message.type === 'comment' ? 'Report comment' : 'Question'}</span>
                    {message.status === 'open' && <span className="rounded-full bg-blush px-2 py-0.5 font-semibold">Needs reply</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <section className="rounded-xl bg-white p-5 shadow lg:col-span-3">
              <h2 className="text-lg font-semibold">{selected.subject}</h2>
              <p className="text-sm text-brown/70">
                From {selected.user?.name} ({selected.user?.email})
                {selected.type === 'comment' && selected.reportId && (
                  <>
                    {' '}·{' '}
                    <Link to={`/reports/${selected.reportId}`} className="font-semibold text-plum hover:underline">
                      Open report: {selected.reportSite}
                    </Link>
                  </>
                )}
              </p>
              <div className="mt-4 rounded-xl bg-cream/60 p-4">
                <MessageThread key={selected.id} message={selected} viewer="admin" onUpdated={reload} />
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminMessages
