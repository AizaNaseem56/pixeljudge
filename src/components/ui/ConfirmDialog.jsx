import { useEffect, useRef } from 'react'
import Button from './Button'

// A small modal used before anything destructive: deleting reports,
// cancelling a plan, deleting the account, suspending users.
function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  danger = false, onConfirm, onCancel, children,
}) {
  const cancelRef = useRef(null)

  useEffect(() => {
    if (!open) return

    // Focus "Cancel" first so pressing Enter by accident is safe.
    cancelRef.current?.focus()

    function handleKey(event) {
      if (event.key === 'Escape') onCancel()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onCancel])

  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brown/50" onClick={onCancel} />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex gap-4">
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${
              danger ? 'bg-red-100 text-red-700' : 'bg-peach text-plum'
            }`}
          >
            {danger ? '!' : '?'}
          </span>
          <div>
            <h2 id="confirm-title" className="text-lg font-semibold">{title}</h2>
            <p id="confirm-message" className="mt-1 text-sm text-brown/75">{message}</p>
          </div>
        </div>

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-brown hover:bg-peach/60"
          >
            {cancelLabel}
          </button>
          {danger ? (
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
            >
              {confirmLabel}
            </button>
          ) : (
            <Button size="sm" onClick={onConfirm} className="px-4 py-2">
              {confirmLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
