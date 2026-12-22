import { useState } from 'react'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import { formatMoney } from '../../data/plans'
import { cancelSubscription, resumeSubscription } from '../../utils/accountStore'
import { downloadFile } from '../../utils/exportHelpers'
import { formatDate } from '../../utils/historyStore'

function downloadInvoice(invoice, account) {
  const text = [
    'PixelJudge receipt (demo)',
    '',
    `Invoice: ${invoice.id}`,
    `Date: ${invoice.date}`,
    `Billed to: ${account.name} <${account.email}>`,
    '',
    `${invoice.description}: ${formatMoney(invoice.amount)}`,
    `Total paid: ${formatMoney(invoice.amount)}`,
  ].join('\n')
  downloadFile(`${invoice.id}.txt`, text)
}

function BillingSettings({ account, plan, usage }) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const paid = plan.monthly > 0
  const price = account.billingCycle === 'yearly' ? plan.yearly : plan.monthly

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-linear-to-br from-midnight to-plum p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-white/80">Current plan</p>
            <p className="text-3xl font-bold">{plan.name}</p>
            <p className="mt-1 text-sm text-white/85">
              {paid
                ? `${formatMoney(price)} per ${account.billingCycle === 'yearly' ? 'year' : 'month'}`
                : 'Free forever'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button to="/pricing" variant="secondary" size="sm">
              {account.plan === 'agency' ? 'Change plan' : 'Upgrade plan'}
            </Button>
          </div>
        </div>

        {paid && (
          <p className="mt-4 rounded-lg bg-white/10 px-3 py-2 text-sm">
            {account.cancelAtPeriodEnd
              ? `Cancelled. You keep ${plan.name} until ${formatDate(account.renewsOn)}, then move to Free.`
              : `Renews on ${formatDate(account.renewsOn)}.`}
          </p>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="font-semibold">Usage this month</h3>
          <span className="text-sm text-brown/70">Resets on the 1st</span>
        </div>
        <div className="rounded-xl bg-cream p-4">
          <p className="text-2xl font-bold text-plum">
            {usage.used}
            <span className="text-base font-medium text-brown/70">
              {usage.limit === null ? ' analyses (unlimited)' : ` of ${usage.limit} analyses`}
            </span>
          </p>
          {usage.limit !== null && (
            <div
              role="progressbar"
              aria-label="Analyses used"
              aria-valuenow={usage.used}
              aria-valuemin={0}
              aria-valuemax={usage.limit}
              className="mt-3 h-2.5 rounded-full bg-peach"
            >
              <div
                className={`h-2.5 rounded-full ${usage.atLimit ? 'bg-red-700' : 'bg-plum'}`}
                style={{ width: `${usage.percent}%` }}
              />
            </div>
          )}
          {usage.atLimit && (
            <p className="mt-2 text-sm font-semibold text-red-700">
              You have reached your limit. Upgrade to keep analyzing this month.
            </p>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-2 font-semibold">Payment method</h3>
        {account.card ? (
          <div className="flex items-center gap-3 rounded-xl bg-cream p-4 text-sm">
            <span className="rounded bg-midnight px-2 py-1 text-xs font-bold text-white">{account.card.brand}</span>
            •••• {account.card.last4}
            <span className="text-brown/70">expires {account.card.expiry}</span>
          </div>
        ) : (
          <p className="text-sm text-brown/70">No card on file. You will add one when you upgrade.</p>
        )}
      </section>

      <section>
        <h3 className="mb-2 font-semibold">Billing history</h3>
        {account.invoices.length === 0 ? (
          <p className="text-sm text-brown/70">No payments yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-peach">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream text-xs uppercase tracking-wide text-brown/70">
                <tr>
                  <th className="px-4 py-2 font-semibold">Invoice</th>
                  <th className="px-4 py-2 font-semibold">Date</th>
                  <th className="px-4 py-2 font-semibold">Description</th>
                  <th className="px-4 py-2 text-right font-semibold">Amount</th>
                  <th className="px-4 py-2"><span className="sr-only">Download</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-peach">
                {account.invoices.map(invoice => (
                  <tr key={invoice.id}>
                    <td className="px-4 py-2 font-mono text-xs">{invoice.id}</td>
                    <td className="px-4 py-2">{formatDate(invoice.date)}</td>
                    <td className="px-4 py-2">{invoice.description}</td>
                    <td className="px-4 py-2 text-right font-semibold">{formatMoney(invoice.amount)}</td>
                    <td className="px-4 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => downloadInvoice(invoice, account)}
                        className="text-xs font-semibold text-plum hover:underline"
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {paid && (
        <section className="rounded-xl border border-peach p-4">
          {account.cancelAtPeriodEnd ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">Changed your mind? Keep your {plan.name} plan.</p>
              <Button size="sm" onClick={() => resumeSubscription().catch(() => {})}>Resume subscription</Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-brown/75">
                Cancel any time. You keep {plan.name} until the end of the billing period.
              </p>
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Cancel subscription
              </button>
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={confirmCancel}
        danger
        title={`Cancel your ${plan.name} plan?`}
        message={`You keep ${plan.name} features until ${formatDate(account.renewsOn)}. After that you move to the Free plan with 3 analyses a month. Your reports are kept.`}
        confirmLabel="Cancel subscription"
        cancelLabel={`Keep ${plan.name}`}
        onConfirm={() => {
          cancelSubscription().catch(() => {})
          setConfirmCancel(false)
        }}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  )
}

export default BillingSettings
