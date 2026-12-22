import Button from '../ui/Button'

// Shown on the analyze page when the monthly allowance is used up.
function UsageLimitNotice({ limit }) {
  return (
    <div className="rounded-xl bg-linear-to-br from-midnight to-plum p-5 text-white shadow">
      <p className="text-lg font-semibold">You have used all {limit} analyses this month</p>
      <p className="mt-1 text-sm text-white/85">
        Upgrade to keep reviewing designs now, or wait until your allowance resets on the 1st.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button to="/upgrade/pro" variant="secondary" size="sm">Upgrade to Pro</Button>
        <Button to="/pricing" size="sm" className="bg-white/15 hover:bg-white/25">Compare plans</Button>
      </div>
    </div>
  )
}

export default UsageLimitNotice
