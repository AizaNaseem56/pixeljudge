import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import TextInput from '../components/ui/TextInput'
import BillingToggle from '../components/pricing/BillingToggle'
import { formatMoney, getPlan, plans, yearlySavings } from '../data/plans'
import { useAccount } from '../hooks/useAccount'
import { cancelSubscription, changePlan } from '../utils/accountStore'
import { formatDate } from '../utils/historyStore'
import { validateCard } from '../utils/validators'

// Demo test card, so nobody types real card details into a demo app.
const testCard = { name: 'Demo User', number: '4242 4242 4242 4242', expiry: '12/29', cvc: '123' }

function formatCardNumber(value) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

function Upgrade() {
  const { planId } = useParams()
  const [searchParams] = useSearchParams()
  const { account } = useAccount()
  const plan = plans.find(item => item.id === planId)

  const [cycle, setCycle] = useState(searchParams.get('cycle') === 'yearly' ? 'yearly' : 'monthly')
  const [card, setCard] = useState(testCard)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverError, setServerError] = useState('')

  if (!plan) {
    return (
      <Card>
        <p className="font-semibold">That plan does not exist.</p>
        <Link to="/pricing" className="text-sm font-semibold text-plum hover:underline">See all plans</Link>
      </Card>
    )
  }

  if (status === 'done') {
    return <UpgradeSuccess plan={plan} cycle={cycle} />
  }

  if (plan.id === 'free') {
    return <DowngradeToFree account={account} />
  }

  if (plan.id === account.plan && cycle === account.billingCycle && !account.cancelAtPeriodEnd) {
    return (
      <Card>
        <h2 className="text-xl font-bold">You are already on {plan.name}</h2>
        <p className="mt-1 text-brown/70">Your plan renews on {formatDate(account.renewsOn)}.</p>
        <div className="mt-4 flex gap-3">
          <Button to="/account?tab=billing">Manage subscription</Button>
          <Button to="/pricing" variant="outline">Compare plans</Button>
        </div>
      </Card>
    )
  }

  const total = cycle === 'yearly' ? plan.yearly : plan.monthly
  const current = getPlan(account.plan)

  function update(event) {
    const { name, value } = event.target
    setCard({ ...card, [name]: name === 'number' ? formatCardNumber(value) : value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = validateCard(card)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // Demo checkout: only the brand, last 4 digits and expiry are sent to the server.
    setStatus('processing')
    setServerError('')
    const digits = card.number.replace(/\s/g, '')
    changePlan(plan.id, cycle, { brand: 'Visa', last4: digits.slice(-4), expiry: card.expiry })
      .then(() => setStatus('done'))
      .catch(error => {
        setServerError(error.message)
        setStatus('idle')
      })
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/pricing" className="text-sm font-semibold text-plum hover:underline">← All plans</Link>
        <h2 className="mt-1 text-2xl font-bold">Upgrade to {plan.name}</h2>
        <p className="text-brown/70">You are currently on the {current.name} plan.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl bg-white p-6 shadow lg:col-span-3">
          <h3 className="text-lg font-semibold">Payment details</h3>

          <p className="rounded-lg bg-peach/60 p-3 text-sm">
            <span className="font-semibold">Demo checkout.</span> Payments are not connected, so no money is
            taken. A test card is filled in for you. Please do not enter real card details.
          </p>

          <TextInput label="Name on card" name="name" value={card.name} onChange={update} error={errors.name} />
          <TextInput
            label="Card number"
            name="number"
            value={card.number}
            onChange={update}
            error={errors.number}
            placeholder="4242 4242 4242 4242"
          />
          <div className="grid grid-cols-2 gap-4">
            <TextInput label="Expiry (MM/YY)" name="expiry" value={card.expiry} onChange={update} error={errors.expiry} placeholder="12/29" />
            <TextInput label="CVC" name="cvc" value={card.cvc} onChange={update} error={errors.cvc} placeholder="123" />
          </div>

          {serverError && <p className="text-sm text-red-700">{serverError}</p>}
          <Button type="submit" disabled={status === 'processing'} className="w-full">
            {status === 'processing' ? 'Processing…' : `Pay ${formatMoney(total)} and upgrade`}
          </Button>
        </form>

        <aside className="space-y-4 lg:col-span-2">
          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-lg font-semibold">Order summary</h3>
            <div className="mt-4">
              <BillingToggle cycle={cycle} onChange={setCycle} />
            </div>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt>{plan.name} plan ({cycle})</dt>
                <dd className="font-semibold">{formatMoney(total)}</dd>
              </div>
              {cycle === 'yearly' && (
                <div className="flex justify-between text-plum">
                  <dt>Yearly saving</dt>
                  <dd>−{formatMoney(yearlySavings(plan))}</dd>
                </div>
              )}
              <div className="flex justify-between text-brown/70">
                <dt>Tax</dt>
                <dd>$0</dd>
              </div>
              <div className="flex justify-between border-t border-peach pt-3 text-base font-bold">
                <dt>Due today</dt>
                <dd>{formatMoney(total)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="font-semibold">What you get</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {plan.features.map(feature => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden="true" className="font-bold text-plum">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}

function UpgradeSuccess({ plan, cycle }) {
  return (
    <Card>
      <div className="py-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-plum text-3xl text-white">✓</div>
        <h2 className="mt-4 text-2xl font-bold">You are now on {plan.name}</h2>
        <p className="mx-auto mt-2 max-w-md text-brown/70">
          Your {cycle} plan is active and your new analysis allowance is ready to use. A receipt has been
          added to your billing history.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button to="/analyze">Start an analysis</Button>
          <Button to="/account?tab=billing" variant="outline">View billing</Button>
        </div>
      </div>
    </Card>
  )
}

function DowngradeToFree({ account }) {
  const [done, setDone] = useState(false)
  const current = getPlan(account.plan)

  if (account.plan === 'free') {
    return (
      <Card>
        <h2 className="text-xl font-bold">You are already on the Free plan</h2>
        <div className="mt-4"><Button to="/pricing">Compare plans</Button></div>
      </Card>
    )
  }

  if (done || account.cancelAtPeriodEnd) {
    return (
      <Card>
        <h2 className="text-xl font-bold">Your plan will switch to Free</h2>
        <p className="mt-1 text-brown/70">
          You keep {current.name} features until {formatDate(account.renewsOn)}. You will not be charged again.
        </p>
        <div className="mt-4"><Button to="/account?tab=billing">Back to billing</Button></div>
      </Card>
    )
  }

  return (
    <Card>
      <h2 className="text-xl font-bold">Switch to the Free plan?</h2>
      <p className="mt-1 max-w-xl text-brown/70">
        You will keep {current.name} features until {formatDate(account.renewsOn)}. After that your
        allowance drops to 3 analyses a month. Your report history is kept.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => cancelSubscription().then(() => setDone(true)).catch(() => {})}
          className="rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold text-white hover:bg-red-800"
        >
          Switch to Free
        </button>
        <Button to="/account?tab=billing" variant="outline">Keep {current.name}</Button>
      </div>
    </Card>
  )
}

export default Upgrade
