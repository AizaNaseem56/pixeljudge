// Search, filter, sort and view controls for the report history page.
import { scoreFilters, dateFilters, sortOptions } from '../../utils/historyFilters'

const selectClass =
  'rounded-lg border border-brown/30 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum'

function HistoryFilters({ filters, onChange, view, onViewChange }) {
  function set(key, value) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 shadow">
      <label className="relative min-w-56 flex-1">
        <span className="sr-only">Search reports</span>
        <span aria-hidden="true" className="absolute inset-y-0 left-3 flex items-center text-brown/50">
          🔍
        </span>
        <input
          type="search"
          value={filters.search}
          onChange={event => set('search', event.target.value)}
          placeholder="Search by site name or URL"
          className="w-full rounded-lg border border-brown/30 bg-white py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-plum"
        />
      </label>

      <select aria-label="Filter by score" value={filters.score} onChange={event => set('score', event.target.value)} className={selectClass}>
        {scoreFilters.map(option => (
          <option key={option.id} value={option.id}>{option.label}</option>
        ))}
      </select>

      <select aria-label="Filter by date" value={filters.date} onChange={event => set('date', event.target.value)} className={selectClass}>
        {dateFilters.map(option => (
          <option key={option.id} value={option.id}>{option.label}</option>
        ))}
      </select>

      <select aria-label="Sort reports" value={filters.sort} onChange={event => set('sort', event.target.value)} className={selectClass}>
        {sortOptions.map(option => (
          <option key={option.id} value={option.id}>{option.label}</option>
        ))}
      </select>

      <div className="flex rounded-lg bg-cream p-1" role="group" aria-label="Layout">
        {[
          { id: 'cards', label: 'Cards', icon: '▦' },
          { id: 'table', label: 'Table', icon: '☰' },
        ].map(option => (
          <button
            key={option.id}
            type="button"
            onClick={() => onViewChange(option.id)}
            aria-pressed={view === option.id}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              view === option.id ? 'bg-plum text-white' : 'hover:bg-peach'
            }`}
          >
            <span aria-hidden="true">{option.icon}</span> {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default HistoryFilters
