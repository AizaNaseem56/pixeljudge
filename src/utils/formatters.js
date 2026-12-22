// Small formatting helpers shared across pages.

export function percentChange(current, previous) {
  return previous ? Math.round(((current - previous) / previous) * 1000) / 10 : 0
}

export function formatCurrency(value) {
  return `$${value.toLocaleString('en-US')}`
}

export function getInitials(name) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('') || 'U'
  )
}
