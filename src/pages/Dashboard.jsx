import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import StatCard from '../components/dashboard/StatCard'
import QuickActionCard from '../components/dashboard/QuickActionCard'
import RecentReports from '../components/dashboard/RecentReports'
import { useReportHistory } from '../hooks/useReportHistory'
import { useAccount } from '../hooks/useAccount'

const quickActions = [
  { icon: '📤', title: 'Upload a screenshot', text: 'Start a new design review.', to: '/analyze' },
  { icon: '🌐', title: 'Try a sample website', text: 'See what a review looks like.', to: '/analyze' },
  { icon: '🗂️', title: 'View past reports', text: 'Open your saved reviews.', to: '/history' },
]

function Dashboard() {
  const { items: reports } = useReportHistory()
  const { plan, usage } = useAccount()

  const used = usage.used
  const totalScore = reports.reduce((sum, report) => sum + report.score, 0)
  const averageScore = reports.length === 0 ? '–' : Math.round(totalScore / reports.length)
  const unlimited = usage.limit === null

  const stats = [
    {
      label: `Analyses used · ${plan.name} plan`,
      value: unlimited ? used : `${used} / ${usage.limit}`,
      progress: unlimited ? undefined : (used / usage.limit) * 100,
    },
    { label: 'Remaining this month', value: unlimited ? 'Unlimited' : Math.max(usage.limit - used, 0) },
    { label: 'Average score', value: averageScore },
  ]

  return (
    <div className="space-y-8">
      <WelcomeBanner />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(stat => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <section>
        <h3 className="mb-4 text-lg font-semibold">Quick actions</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickActions.map(action => (
            <QuickActionCard key={action.title} {...action} />
          ))}
        </div>
      </section>

      <RecentReports reports={reports} />

    </div>
  )
}

export default Dashboard