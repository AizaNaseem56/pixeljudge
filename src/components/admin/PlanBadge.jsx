const styles = {
  free: 'bg-cream text-brown',
  pro: 'bg-plum text-white',
  agency: 'bg-midnight text-white',
}

function PlanBadge({ plan }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[plan]}`}>
      {plan}
    </span>
  )
}

export default PlanBadge
