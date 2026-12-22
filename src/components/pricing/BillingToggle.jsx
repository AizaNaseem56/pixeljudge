import { bestYearlySavingPercent } from '../../data/plans'

// Monthly / yearly switch for the pricing page.
function BillingToggle({ cycle, onChange, light = false }) {
  const options = [
    { id: 'monthly', label: 'Monthly' },
    { id: 'yearly', label: 'Yearly' },
  ]

  return (
    <div className="flex items-center justify-center gap-3">
      <div
        role="radiogroup"
        aria-label="Billing period"
        className={`inline-flex rounded-full p-1 ${light ? 'bg-white/10' : 'bg-white shadow'}`}
      >
        {options.map(option => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={cycle === option.id}
            onClick={() => onChange(option.id)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              cycle === option.id
                ? 'bg-blush text-brown'
                : light ? 'text-white/85 hover:text-white' : 'text-brown/70 hover:text-brown'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${light ? 'bg-white/15 text-white' : 'bg-peach'}`}>
        Save up to {bestYearlySavingPercent()}% yearly
      </span>
    </div>
  )
}

export default BillingToggle
