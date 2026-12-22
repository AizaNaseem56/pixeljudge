import { useMemo, useState } from 'react'
import Card from '../../components/ui/Card'
import KpiCard from '../../components/admin/KpiCard'
import BarChart from '../../components/admin/BarChart'
import PlanBadge from '../../components/admin/PlanBadge'
import { useApi } from '../../hooks/useApi'
import { formatDate } from '../../utils/historyStore'

const selectClass = 'rounded-lg border border-brown/30 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum'

const sources = {
  gemini: 'Google Gemini',
  openai: 'OpenAI',
  anthropic: 'Claude',
  demo: 'Demo (no AI key)',
  sample: 'Sample website',
}

// Score distribution in 10-point buckets.
function scoreBuckets(reports) {
  return [40, 50, 60, 70, 80, 90].map(start => ({
    label: `${start}–${start + 9}`,
    value: reports.filter(item => item.score >= start && item.score < start + 10).length,
  }))
}

function AdminAnalyses() {
  const { data, loading, error } = useApi('/admin/reports')
  const [search, setSearch] = useState('')
  const [source, setSource] = useState('all')
  const [plan, setPlan] = useState('all')

  const reports = useMemo(() => data?.reports ?? [], [data])
  const visible = useMemo(() => {
    const text = search.trim().toLowerCase()
    return reports
      .filter(item => !text || `${item.site} ${item.user}`.toLowerCase().includes(text))
      .filter(item => source === 'all' || item.analyzedBy === source)
      .filter(item => plan === 'all' || item.plan === plan)
  }, [reports, search, source, plan])

  if (loading) return <p className="text-brown/70">Loading…</p>
  if (error) return <p className="text-red-700">{error}</p>

  const averageScore = reports.length ? Math.round(reports.reduce((sum, item) => sum + item.score, 0) / reports.length) : '–'
  const byAi = reports.filter(item => ['gemini', 'openai', 'anthropic'].includes(item.analyzedBy)).length

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Reports in the database" value={reports.length} />
        <KpiCard label="Average score" value={averageScore} />
        <KpiCard label="Analysed by AI" value={byAi} hint="Uploaded screenshots" />
        <KpiCard label="Sample websites" value={reports.filter(item => item.source === 'sample').length} />
      </div>

      <Card>
        <h3 className="mb-4 text-lg font-semibold">Score distribution</h3>
        <BarChart data={scoreBuckets(reports)} label="Number of reports in each score range" height={170} />
      </Card>

      <div className="flex flex-wrap gap-3 rounded-xl bg-white p-3 shadow">
        <input
          type="search"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Search by website or user"
          aria-label="Search analyses"
          className="min-w-56 flex-1 rounded-lg border border-brown/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum"
        />
        <select aria-label="Filter by source" value={source} onChange={event => setSource(event.target.value)} className={selectClass}>
          <option value="all">All sources</option>
          {Object.entries(sources).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
        <select aria-label="Filter by plan" value={plan} onChange={event => setPlan(event.target.value)} className={selectClass}>
          <option value="all">All plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="agency">Agency</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-cream text-xs uppercase tracking-wide text-brown/70">
            <tr>
              <th className="px-4 py-3 font-semibold">Website</th>
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 text-right font-semibold">Score</th>
              <th className="px-4 py-3 text-right font-semibold">Issues</th>
              <th className="px-4 py-3 font-semibold">Analysed by</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-peach">
            {visible.map(item => (
              <tr key={item.id} className="hover:bg-cream/60">
                <td className="px-4 py-3 font-medium">{item.site}</td>
                <td className="px-4 py-3">
                  <span className="mr-2">{item.user}</span>
                  <PlanBadge plan={item.plan} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">{formatDate(item.date)}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">{item.score}</td>
                <td className="px-4 py-3 text-right tabular-nums">{item.issues}</td>
                <td className="px-4 py-3 text-xs">{sources[item.analyzedBy] ?? item.analyzedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="p-6 text-center text-sm text-brown/70">No analyses match these filters.</p>}
      </div>
    </div>
  )
}

export default AdminAnalyses
