import { comparisonRows, plans } from '../../data/plans'

function Cell({ value }) {
  if (value === true) {
    return (
      <span className="font-bold text-plum">
        ✓<span className="sr-only">Included</span>
      </span>
    )
  }
  if (value === false) {
    return (
      <span className="text-brown/40">
        –<span className="sr-only">Not included</span>
      </span>
    )
  }
  return <span>{value}</span>
}

// Feature-by-feature table of all plans.
function PlanComparison({ currentPlanId }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full min-w-[560px] text-sm">
        <caption className="sr-only">Compare plans</caption>
        <thead>
          <tr className="border-b border-peach">
            <th scope="col" className="px-5 py-4 text-left font-semibold">Feature</th>
            {plans.map(plan => (
              <th key={plan.id} scope="col" className={`px-5 py-4 text-center font-semibold ${plan.popular ? 'bg-peach/50' : ''}`}>
                {plan.name}
                {plan.id === currentPlanId && <span className="block text-xs font-normal text-plum">Current</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-peach">
          {comparisonRows.map(row => (
            <tr key={row.label}>
              <th scope="row" className="px-5 py-3 text-left font-normal">{row.label}</th>
              {plans.map(plan => (
                <td key={plan.id} className={`px-5 py-3 text-center ${plan.popular ? 'bg-peach/30' : ''}`}>
                  <Cell value={row.values[plan.id]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default PlanComparison
