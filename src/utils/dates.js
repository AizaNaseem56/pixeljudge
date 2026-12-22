// Date helpers that use the user's local time zone.
// (toISOString() uses UTC, which can be a day off.)

export function toLocalISO(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO() {
  return toLocalISO(new Date())
}

export function addMonthsISO(months, from = new Date()) {
  const date = new Date(from.getFullYear(), from.getMonth() + months, from.getDate())
  return toLocalISO(date)
}

export function nextMonthStartISO() {
  const now = new Date()
  return toLocalISO(new Date(now.getFullYear(), now.getMonth() + 1, 1))
}
