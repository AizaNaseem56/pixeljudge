import { useState } from 'react'
import { api } from '../../api/client'
import { timeAgo } from '../../utils/timeAgo'

// One question or comment with its replies, and a box to reply.
// Used by users (Help & messages, report comments) and admins (inbox).
function MessageThread({ message, onUpdated, viewer = 'user' }) {
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function sendReply(event) {
    event.preventDefault()
    if (!reply.trim()) return
    setSending(true)
    setError('')
    try {
      const data = await api(`/messages/${message.id}/replies`, { method: 'POST', body: { body: reply } })
      setReply('')
      onUpdated(data.message)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  const author = viewer === 'admin' ? message.user?.name ?? 'User' : 'You'

  return (
    <div className="space-y-3">
      <Bubble from="user" name={author} body={message.body} date={message.date} mine={viewer === 'user'} />
      {message.replies.map(item => (
        <Bubble
          key={item.id}
          from={item.from}
          name={item.from === 'admin' ? `${item.name} (support)` : viewer === 'user' ? 'You' : item.name}
          body={item.body}
          date={item.date}
          mine={item.from === viewer}
        />
      ))}

      <form onSubmit={sendReply} className="flex gap-2 pt-1">
        <label className="sr-only" htmlFor={`reply-${message.id}`}>Reply</label>
        <input
          id={`reply-${message.id}`}
          value={reply}
          onChange={event => setReply(event.target.value)}
          placeholder={viewer === 'admin' ? 'Write a reply to the user…' : 'Add a reply…'}
          maxLength={1000}
          className="min-w-0 flex-1 rounded-lg border border-brown/30 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
        />
        <button
          type="submit"
          disabled={sending || !reply.trim()}
          className="rounded-lg bg-plum px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {sending ? 'Sending…' : 'Reply'}
        </button>
      </form>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  )
}

function Bubble({ from, name, body, date, mine }) {
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${mine ? 'bg-plum text-white' : from === 'admin' ? 'bg-peach' : 'bg-white ring-1 ring-peach'}`}>
        <p className={`text-xs font-semibold ${mine ? 'text-white/80' : 'text-brown/70'}`}>
          {name} · {timeAgo(date)}
        </p>
        <p className="mt-0.5 whitespace-pre-wrap">{body}</p>
      </div>
    </div>
  )
}

export default MessageThread
