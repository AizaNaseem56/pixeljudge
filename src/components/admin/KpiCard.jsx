// A headline number with its change since last month.
function KpiCard({ label, value, change, hint }) {
  const up = change !== undefined && change >= 0

  return (
    <div className="rounded-xl bg-white p-5 shadow">
      <p className="text-sm text-brown/70">{label}</p>
      <p className="mt-1 text-3xl font-bold text-plum tabular-nums">{value}</p>
      {change !== undefined && (
        <p className="mt-1 text-xs font-semibold">
          <span className={up ? 'text-plum' : 'text-red-700'}>
            {up ? '▲' : '▼'} {Math.abs(change)}%
          </span>
          <span className="font-normal text-brown/70"> vs last month</span>
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-brown/70">{hint}</p>}
    </div>
  )
}

export default KpiCard
