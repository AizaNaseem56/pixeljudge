// Download and share helpers for reports.
import { todayISO } from './dates'

export function downloadFile(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function historyToCsv(entries) {
  const header = [
    'Site', 'URL', 'Date', 'Overall score', 'Layout', 'Typography', 'Color', 'Spacing',
    'Accessibility', 'Critical', 'High', 'Medium', 'Low',
  ]
  const rows = entries.map(entry => [
    entry.site, entry.url, String(entry.date).slice(0, 10), entry.score,
    entry.scores.layout, entry.scores.typography, entry.scores.color, entry.scores.spacing,
    entry.scores.accessibility,
    entry.issueCounts.critical, entry.issueCounts.high, entry.issueCounts.medium, entry.issueCounts.low,
  ])
  return [header, ...rows].map(row => row.map(csvCell).join(',')).join('\n')
}

export function exportHistoryCsv(entries) {
  downloadFile(`pixeljudge-reports-${todayISO()}.csv`, historyToCsv(entries), 'text/csv')
}

export function exportReportSummary(entry) {
  const summary = {
    site: entry.site,
    url: entry.url,
    date: String(entry.date).slice(0, 10),
    overallScore: entry.score,
    scores: entry.scores,
    issueCounts: entry.issueCounts,
    topIssues: entry.topIssues,
  }
  const slug = entry.site.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  downloadFile(`pixeljudge-${slug}-${String(entry.date).slice(0, 10)}.json`, JSON.stringify(summary, null, 2), 'application/json')
}

export function reportLink(entry) {
  return `${window.location.origin}/reports/${entry.reportId}`
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Downloads an image data URL, e.g. a saved design.
// The file extension comes from the image type (webp, png, jpeg, svg).
export function downloadImage(dataUrl, name) {
  const type = dataUrl.match(/^data:image\/([a-z+]+)/)?.[1] ?? 'png'
  const extension = type === 'svg+xml' ? 'svg' : type === 'jpeg' ? 'jpg' : type
  const safeName = name.replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-') || 'design'
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = `${safeName}.${extension}`
  link.click()
}
