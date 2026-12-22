import { useEffect, useRef, useState } from 'react'
import { api } from '../../api/client'

const greeting = {
  role: 'assistant',
  text: 'Hi! I can answer questions about our plans, prices and billing. What would you like to know?',
}

const suggestions = [
  'What does Pro include?',
  'Monthly or yearly: which is cheaper?',
  'Can I cancel any time?',
]

// Small chat box on the pricing page. Questions go to the server, which asks
// the AI (the API key stays on the server). Without a key it gives demo answers.
function PricingChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([greeting])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef(null)

  // Keep the newest message in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, open])

  async function send(text) {
    const question = text.trim()
    if (!question || sending) return

    const next = [...messages, { role: 'user', text: question }]
    setMessages(next)
    setDraft('')
    setError('')
    setSending(true)
    try {
      const { reply } = await api('/ai/chat', { method: 'POST', body: { messages: next } })
      setMessages([...next, { role: 'assistant', text: reply }])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-full bg-plum px-5 py-3 font-semibold text-white shadow-xl hover:bg-midnight"
      >
        <span aria-hidden="true">💬</span> Questions about pricing?
      </button>
    )
  }

  return (
    <section
      aria-label="Pricing assistant"
      className="fixed bottom-6 right-6 z-30 flex h-[28rem] w-[calc(100vw-3rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
    >
      <header className="flex items-center justify-between bg-linear-to-r from-midnight to-plum px-4 py-3 text-white">
        <div>
          <p className="font-semibold">Pricing assistant</p>
          <p className="text-xs text-white/80">Answers by AI · may make mistakes</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="text-2xl leading-none hover:text-blush">
          ×
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-cream p-4" aria-live="polite">
        {messages.map((message, index) => (
          <p
            key={index}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
              message.role === 'user' ? 'ml-auto bg-plum text-white' : 'bg-white shadow-sm'
            }`}
          >
            {message.text}
          </p>
        ))}
        {sending && <p className="w-fit rounded-2xl bg-white px-3 py-2 text-sm text-brown/60 shadow-sm">Typing…</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {suggestions.map(suggestion => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="rounded-full border border-plum/40 bg-white px-3 py-1 text-xs font-medium text-plum hover:bg-peach"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={event => {
          event.preventDefault()
          send(draft)
        }}
        className="flex gap-2 border-t border-peach p-3"
      >
        <label className="sr-only" htmlFor="pricing-question">Your question</label>
        <input
          id="pricing-question"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          placeholder="Ask about plans or billing…"
          maxLength={500}
          className="min-w-0 flex-1 rounded-full border border-brown/30 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="rounded-full bg-plum px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </section>
  )
}

export default PricingChat
