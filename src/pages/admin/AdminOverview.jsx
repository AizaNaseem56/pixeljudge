import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'
import KpiCard from '../../components/admin/KpiCard'
import BarChart from '../../components/admin/BarChart'
import BreakdownBars from '../../components/admin/BreakdownBars'
import PlanBadge from '../../components/admin/PlanBadge'
import { useApi } from '../../hooks/useApi'
import { formatCurrency } from '../../utils/formatters'
import { formatDate } from '../../utils/historyStore'

// Admin home: totals and charts, all calculated by the server from MongoDB.
function AdminOverview() {
  const { data, loading, error } = useApi('/admin/overview')

  if (loading) return <p className="text-brown/70">Loading…</p>
  if (error) return <p className="text-red-700">{error}</p>

  const { kpis, usersByPlan, revenueByMonth, analysesPerDay, newestUsers, latestReports } = data

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Users" value={kpis.totalUsers} hint={`${kpis.newUsersThisMonth} joined this month`} />
        <KpiCard label="Paying customers" value={kpis.payingUsers} hint="Active Pro and Agency users" />
        <KpiCard label="Monthly recurring revenue" value={formatCurrency(kpis.mrr)} hint="Yearly plans count as 1/12 per month" />
        <KpiCard label="Analyses, last 14 days" value={kpis.analysesLast14Days} hint={`${kpis.totalReports} reports in total`} />
      </div>

      {kpis.openMessages > 0 && (
        <Link to="/admin/messages" className="block rounded-xl bg-blush/70 px-5 py-3 font-semibold hover:bg-blush">
          💬 {kpis.openMessages} {kpis.openMessages === 1 ? 'message is' : 'messages are'} waiting for a reply →
        </Link>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow xl:col-span-2">
          <div className="mb-4 flex items-baseline justify-between">
            <h3 className="text-lg font-semibold">Money collected, last 6 months</h3>
            <Link to="/admin/revenue" className="text-sm font-semibold text-plum hover:underline">Details</Link>
          </div>
          <BarChart data={revenueByMonth} formatValue={formatCurrency} label="Payments collected per month" />
        </div>

        <Card>
          <h3 className="mb-4 text-lg font-semibold">Users by plan</h3>
          <BreakdownBars rows={usersByPlan} />
        </Card>

        <Card>
          <div className="mb-4 flex items-baseline justify-between">
            <h3 className="text-lg font-semibold">Analyses per day</h3>
            <Link to="/admin/analyses" className="text-sm font-semibold text-plum hover:underline">Details</Link>
          </div>
          <BarChart data={analysesPerDay} label="Analyses per day over the last 14 days" height={180} />
        </Card>

        <Card>
          <div className="mb-4 flex items-baseline justify-between">
            <h3 className="text-lg font-semibold">Newest users</h3>
            <Link to="/admin/users" className="text-sm font-semibold text-plum hover:underline">All users</Link>
          </div>
          <ul className="divide-y divide-peach">
            {newestUsers.map(user => (
              <li key={user.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-brown/70">Joined {formatDate(user.joined)}</p>
                </div>
                <PlanBadge plan={user.plan} />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-4 text-lg font-semibold">Latest analyses</h3>
          <ul className="divide-y divide-peach">
            {latestReports.map(report => (
              <li key={report.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{report.site}</p>
                  <p className="text-xs text-brown/70">{report.user}</p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{report.score}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}

export default AdminOverview
