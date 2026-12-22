import { useEffect, useState } from 'react'
import Card from '../ui/Card'
import MessageThread from '../messages/MessageThread'
import { api } from '../../api/client'

// Comments on this report. The support team is notified and can reply.
function ReportComments({ reportId, reportSite }) {
  const [comments, setComments] = useState([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api(`/messages?reportId=${encodeURIComponent(reportId)}`)
      .then(data => !cancelled && setComments(data.messages))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [reportId])

  async function addComment(event) {
    event.preventDefault()
    if (draft.trim().length < 3) return
    setSending(true)
    setError('')
    try {
      const { message } = await api('/messages', {
        method: 'POST',
        body: { type: 'comment', body: draft, reportId, reportSite },
      })
      setComments([message, ...comments])
      setDraft('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  function replaceComment(updated) {
    setComments(comments.map(comment => (comment.id === updated.id ? updated : comment)))
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold">Comments and questions</h3>
      <p className="text-sm text-brown/70">
        Not sure about a result? Ask here. Our team gets a notification and replies on this page.
      </p>

      <form onSubmit={addComment} className="mt-4 space-y-2">
        <label className="sr-only" htmlFor="report-comment">Your comment</label>
        <textarea
          id="report-comment"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Does the contrast rule also apply to the big heading?"
          className="w-full rounded-lg border border-brown/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
        />
        <div className="flex items-center justify-between gap-3">
          {error ? <p className="text-sm text-red-700">{error}</p> : <span />}
          <button
            type="submit"
            disabled={sending || draft.trim().length < 3}
            className="rounded-lg bg-plum px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {sending ? 'Posting…' : 'Post comment'}
          </button>
        </div>
      </form>

      {comments.length > 0 && (
        <ul className="mt-6 space-y-6">
          {comments.map(comment => (
            <li key={comment.id} className="rounded-xl bg-cream p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brown/60">
                {comment.status === 'answered' ? '✓ Answered' : 'Waiting for a reply'}
              </p>
              <MessageThread message={comment} onUpdated={replaceComment} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default ReportComments
