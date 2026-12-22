import { useState } from 'react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import KpiCard from '../../components/admin/KpiCard'
import BarChart from '../../components/admin/BarChart'
import BreakdownBars from '../../components/admin/BreakdownBars'
import PlanBadge from '../../components/admin/PlanBadge'
import StatusBadge from '../../components/admin/StatusBadge'
import { useApi } from '../../hooks/useApi'
import { downloadFile } from '../../utils/exportHelpers'
import { formatCurrency } from '../../utils/formatters'
import { formatDate } from '../../utils/historyStore'

function exportPayments(rows) {
  const lines = [
    'Invoice,Customer,Plan,Billing,Amount,Date,Status',
    ...rows.map(row => [row.id, `"${row.user}"`, row.plan, row.billingCycle, row.amount, String(row.date).slice(0, 10), row.status].join(',')),
  ]
  downloadFile('pixeljudge-payments.csv', lines.join('\n'), 'text/csv')
}

function AdminRevenue() {
  const overview = useApi('/admin/overview')
  const payments = useApi('/admin/payments')
  const [status, setStatus] = useState('all')

  if (overview.loading || payments.loading) return <p className="text-brown/70">Loading…</p>
  if (overview.error || payments.error) return <p className="text-red-700">{overview.error || payments.error}</p>

  const { kpis, revenueByMonth } = overview.data
  const all = payments.data.payments
  const paid = all.filter(item => item.status === 'paid')
  const refunded = all.filter(item => item.status === 'refunded')
  const visible = all.filter(item => status === 'all' || item.status === status)
  const totalCollected = paid.reduce((sum, item) => sum + item.amount, 0)
  const byPlan = ['pro', 'agency'].map(plan => ({
    label: plan === 'pro' ? 'Pro' : 'Agency',
    value: paid.filter(item => item.plan === plan).reduce((sum, item) => sum + item.amount, 0),
  }))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Monthly recurring revenue" value={formatCurrency(kpis.mrr)} hint="From active paid plans" />
        <KpiCard label="Total collected" value={formatCurrency(totalCollected)} hint={`${paid.length} paid invoices`} />
        <KpiCard label="Paying customers" value={kpis.payingUsers} />
        <KpiCard
          label="Refunded"
          value={formatCurrency(refunded.reduce((sum, item) => sum + item.amount, 0))}
          hint={`${refunded.length} refunded payments`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow xl:col-span-2">
          <h3 className="mb-4 text-lg font-semibold">Money collected, last 6 months</h3>
          <BarChart data={revenueByMonth} formatValue={formatCurrency} label="Payments collected per month" />
        </div>
        <Card>
          <h3 className="mb-4 text-lg font-semibold">Collected by plan</h3>
          <BreakdownBars rows={byPlan} formatValue={formatCurrency} />
        </Card>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Payments</h3>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter by status"
              value={status}
              onChange={event => setStatus(event.target.value)}
              className="rounded-lg border border-brown/30 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
            >
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
              <option value="failed">Failed</option>
            </select>
            <Button variant="outline" size="sm" onClick={() => exportPayments(visible)}>Export CSV</Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-brown/70">
              <tr>
                <th className="px-4 py-3 font-semibold">Invoice</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-peach">
              {visible.map(item => (
                <tr key={item.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3 font-mono text-xs">{item.id}</td>
                  <td className="px-4 py-3 font-medium">{item.user}</td>
                  <td className="px-4 py-3">
                    <PlanBadge plan={item.plan} /> <span className="text-xs text-brown/70">{item.billingCycle}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(item.date)}</td>
                  <td className={`px-4 py-3 text-right font-semibold tabular-nums ${item.status !== 'paid' ? 'text-brown/60 line-through' : ''}`}>
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <p className="p-6 text-center text-sm text-brown/70">No payments with this status.</p>}
        </div>
      </section>
    </div>
  )
}

export default AdminRevenue
