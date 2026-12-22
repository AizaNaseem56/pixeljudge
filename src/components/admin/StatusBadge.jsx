const styles = {
  active: 'bg-peach text-plum',
  paid: 'bg-peach text-plum',
  completed: 'bg-peach text-plum',
  cancelled: 'bg-cream text-brown/70',
  refunded: 'bg-cream text-brown/70',
  suspended: 'bg-red-100 text-red-800',
  failed: 'bg-red-100 text-red-800',
}

const icons = {
  active: '●', paid: '✓', completed: '✓', cancelled: '○', refunded: '↺', suspended: '⏸', failed: '✕',
}

// Status label with an icon, so it never relies on colour alone.
function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles[status] ?? 'bg-cream'}`}>
      <span aria-hidden="true">{icons[status]}</span>
      {status}
    </span>
  )
}

export default StatusBadge
