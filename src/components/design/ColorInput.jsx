import { useId, useState } from 'react'
import { normalizeHex } from '../../utils/colorHelpers'

function ColorInput({ label, value, onChange }) {
  const id = useId()
  const [draft, setDraft] = useState(null)

  const isInvalid = draft !== null && normalizeHex(draft) === null

  function handleTextChange(event) {
    const text = event.target.value
    setDraft(text)

    const hex = normalizeHex(text)
    if (hex) {
      onChange(hex)
    }
  }

  function handlePickerChange(event) {
    setDraft(null)
    onChange(event.target.value.toUpperCase())
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>

      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value.toLowerCase()}
          onChange={handlePickerChange}
          aria-label={`${label} color picker`}
          className="h-10 w-12 cursor-pointer rounded-lg border border-brown/40 bg-white p-1"
        />

        <input
          id={id}
          type="text"
          value={draft ?? value}
          onChange={handleTextChange}
          onBlur={() => setDraft(null)}
          maxLength={7}
          spellCheck={false}
          aria-invalid={isInvalid}
          className={`w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm uppercase outline-none focus:ring-2 focus:ring-plum ${
            isInvalid ? 'border-red-700' : 'border-brown/50'
          }`}
        />
      </div>

      {isInvalid && (
        <p className="mt-1 text-sm text-red-700" role="alert">
          Enter a color like #3B2A20.
        </p>
      )}
    </div>
  )
}

export default ColorInput