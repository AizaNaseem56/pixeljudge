// Filter and sort logic for the report history page.

export const scoreFilters = [
  { id: 'all', label: 'All scores' },
  { id: 'great', label: 'Great (80+)' },
  { id: 'good', label: 'Good (65–79)' },
  { id: 'attention', label: 'Needs attention (<65)' },
]

export const dateFilters = [
  { id: 'all', label: 'All time' },
  { id: '30', label: 'Last 30 days' },
  { id: '90', label: 'Last 90 days' },
  { id: 'year', label: 'This year' },
]

export const sortOptions = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'highest', label: 'Highest score' },
  { id: 'lowest', label: 'Lowest score' },
  { id: 'issues', label: 'Most issues' },
]

export const defaultFilters = { search: '', score: 'all', date: 'all', sort: 'newest' }

function daysAgo(isoDate, now) {
  return (now - new Date(isoDate)) / 86400000
}

function matchesScore(score, filter) {
  if (filter === 'great') return score >= 80
  if (filter === 'good') return score >= 65 && score < 80
  if (filter === 'attention') return score < 65
  return true
}

function matchesDate(isoDate, filter, now) {
  if (filter === '30') return daysAgo(isoDate, now) <= 30
  if (filter === '90') return daysAgo(isoDate, now) <= 90
  if (filter === 'year') return isoDate.startsWith(String(now.getFullYear()))
  return true
}

const sorters = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  highest: (a, b) => b.score - a.score,
  lowest: (a, b) => a.score - b.score,
  issues: (a, b) => b.issueTotal - a.issueTotal,
}

export function applyFilters(entries, filters, now = new Date()) {
  const search = filters.search.trim().toLowerCase()

  return entries
    .filter(entry => !search || `${entry.site} ${entry.url}`.toLowerCase().includes(search))
    .filter(entry => matchesScore(entry.score, filters.score))
    .filter(entry => matchesDate(entry.date, filters.date, now))
    .sort(sorters[filters.sort] ?? sorters.newest)
}

export function isFiltered(filters) {
  return filters.search !== '' || filters.score !== 'all' || filters.date !== 'all'
}
