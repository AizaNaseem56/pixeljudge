import { useEffect, useState } from 'react'

function Dropdown({ trigger, label, width = 'w-64', children }) {
  const [open, setOpen] = useState(false)

  // Close with the Escape key.
  useEffect(() => {
    if (!open) return
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label={label}
        aria-expanded={open}
        className="rounded-full focus-visible:ring-2 focus-visible:ring-plum"
      >
        {trigger}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            onClick={event => {
              // Close after choosing a link or a button marked data-close.
              if (event.target.closest('a, [data-close]')) setOpen(false)
            }}
            className={`absolute right-0 z-20 mt-2 rounded-lg bg-white py-2 shadow-lg ${width}`}
          >
            {children}
          </div>
        </>
      )}
    </div>
  )
}

export default Dropdown