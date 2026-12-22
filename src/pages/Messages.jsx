import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import TextInput from '../components/ui/TextInput'
import EmptyState from '../components/ui/EmptyState'
import FormError from '../components/ui/FormError'
import MessageThread from '../components/messages/MessageThread'
import { api } from '../api/client'
import { timeAgo } from '../utils/timeAgo'

// Help & messages: ask the support team a question and read their replies.
function Messages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState(null)
  const [form, setForm] = useState({ subject: '', body: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    api('/messages')
      .then(data => {
        setMessages(data.messages)
        setOpenId(data.messages[0]?.id ?? null)
      })
      .catch(requestError => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (form.body.trim().length < 3) {
      setError('Write your question first.')
      return
    }
    setError('')
    try {
      const { message } = await api('/messages', { method: 'POST', body: { type: 'question', ...form } })
      setMessages([message, ...messages])
      setOpenId(message.id)
      setForm({ subject: '', body: '' })
      setSent(true)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function replaceMessage(updated) {
    setMessages(messages.map(message => (message.id === updated.id ? updated : message)))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Help and messages</h2>
        <p className="text-brown/70">Ask our team anything. You get a notification when we reply.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card>
            <h3 className="mb-4 text-lg font-semibold">Send a question</h3>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <TextInput
                label="Subject"
                name="subject"
                value={form.subject}
                onChange={event => setForm({ ...form, subject: event.target.value })}
                placeholder="e.g. Question about my report"
              />
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Message</span>
                <textarea
                  value={form.body}
                  onChange={event => {
                    setForm({ ...form, body: event.target.value })
                    setSent(false)
                  }}
                  rows={5}
                  maxLength={1000}
                  className="w-full rounded-lg border border-brown/50 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-plum"
                />
              </label>
              <FormError message={error} />
              {sent && <p role="status" className="text-sm font-semibold text-plum">✓ Sent! We will reply soon.</p>}
              <Button type="submit" className="w-full">Send message</Button>
            </form>
            <p className="mt-4 text-sm text-brown/70">
              Questions about plans? The <Link to="/pricing" className="font-semibold text-plum hover:underline">pricing assistant</Link> answers right away.
            </p>
          </Card>
        </div>

        <div className="space-y-3 lg:col-span-3">
          <h3 className="text-lg font-semibold">Your conversations</h3>
          {loading ? (
            <p className="text-brown/70">Loading…</p>
          ) : messages.length === 0 ? (
            <Card>
              <EmptyState icon="💬" title="No messages yet" text="Questions you send and comments on reports appear here." />
            </Card>
          ) : (
            messages.map(message => {
              const isOpen = openId === message.id
              return (
                <div key={message.id} className="rounded-xl bg-white shadow">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : message.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{message.subject}</span>
                      <span className="text-xs text-brown/70">
                        {message.type === 'comment' ? 'Comment on a report' : 'Question'} · {timeAgo(message.updatedAt)} ·{' '}
                        {message.replies.length} {message.replies.length === 1 ? 'reply' : 'replies'}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        message.status === 'answered' ? 'bg-peach text-plum' : 'bg-cream text-brown/70'
                      }`}
                    >
                      {message.status === 'answered' ? '✓ Answered' : 'Waiting'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-peach bg-cream/60 px-5 py-4">
                      {message.type === 'comment' && message.reportId && (
                        <Link to={`/reports/${message.reportId}`} className="mb-3 inline-block text-sm font-semibold text-plum hover:underline">
                          Open the report for {message.reportSite} →
                        </Link>
                      )}
                      <MessageThread message={message} onUpdated={replaceMessage} />
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default Messages
