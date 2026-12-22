import Button from '../ui/Button'
import { formatMoney, monthlyPrice, yearlySavings } from '../../data/plans'

// One pricing plan. The popular plan is highlighted, the current plan is marked.
function PlanCard({ plan, cycle, currentPlanId, actionTo, actionLabel }) {
  const price = monthlyPrice(plan, cycle)
  const isCurrent = plan.id === currentPlanId
  const highlighted = plan.popular

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-6 shadow-lg transition-transform ${
        highlighted ? 'bg-white ring-4 ring-blush md:-translate-y-3' : 'bg-white/95'
      }`}
    >
      {highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blush px-3 py-1 text-xs font-semibold">
          Most popular
        </span>
      )}

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        {isCurrent && (
          <span className="rounded-full bg-peach px-2.5 py-1 text-xs font-semibold text-plum">Current plan</span>
        )}
      </div>
      <p className="mt-1 text-sm text-brown/70">{plan.tagline}</p>

      <p className="mt-6 flex items-baseline gap-1">
        <span className="text-5xl font-bold text-plum">{formatMoney(price)}</span>
        <span className="text-sm text-brown/70">/ month</span>
      </p>
      <p className="mt-1 h-5 text-xs text-brown/70">
        {plan.monthly === 0
          ? 'Free forever'
          : cycle === 'yearly'
            ? `${formatMoney(plan.yearly)} billed yearly · save ${formatMoney(yearlySavings(plan))}`
            : 'Billed monthly'}
      </p>

      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {plan.features.map(feature => (
          <li key={feature} className="flex gap-2">
            <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-peach text-xs font-bold text-plum">
              ✓
            </span>
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {isCurrent ? (
          <span className="block rounded-lg bg-cream py-3 text-center text-sm font-semibold text-brown/70">
            Your current plan
          </span>
        ) : (
          <Button to={actionTo} variant={highlighted ? 'primary' : 'outline'} className="w-full text-center">
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  )
}

export default PlanCard
