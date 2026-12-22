import { useState } from 'react'
import PlanCard from '../components/pricing/PlanCard'
import BillingToggle from '../components/pricing/BillingToggle'
import PlanComparison from '../components/pricing/PlanComparison'
import PricingChat from '../components/pricing/PricingChat'
import { plans, pricingFaq } from '../data/plans'
import { useAccount } from '../hooks/useAccount'

const planOrder = ['free', 'pro', 'agency']

function Pricing() {
  const { account, usage } = useAccount()
  const [cycle, setCycle] = useState(account?.billingCycle ?? 'monthly')

  function actionLabel(plan) {
    const isUpgrade = planOrder.indexOf(plan.id) > planOrder.indexOf(account?.plan)
    return isUpgrade ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-linear-to-b from-midnight via-plum to-mauve px-6 pb-12 pt-10 text-white">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Choose the plan that fits your work</h2>
          <p className="mx-auto mt-2 max-w-xl text-white/85">
            You have used {usage.used}
            {usage.limit !== null && ` of ${usage.limit}`} analyses this month. Upgrade any time, and
            cancel whenever you like.
          </p>
        </div>

        <div className="mt-6">
          <BillingToggle cycle={cycle} onChange={setCycle} light />
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 text-brown md:grid-cols-3">
          {plans.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              cycle={cycle}
              currentPlanId={account?.plan}
              actionTo={`/upgrade/${plan.id}?cycle=${cycle}`}
              actionLabel={actionLabel(plan)}
            />
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold">Compare plans</h3>
        <PlanComparison currentPlanId={account?.plan} />
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold">Questions about billing</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {pricingFaq.map(item => (
            <div key={item.question} className="rounded-xl bg-white p-5 shadow">
              <p className="font-semibold">{item.question}</p>
              <p className="mt-2 text-sm text-brown/75">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <PricingChat />
    </div>
  )
}

export default Pricing
