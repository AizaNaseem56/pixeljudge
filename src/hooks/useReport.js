import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { reportDetails } from '../data/reportDetails'
import { designDetails } from '../data/designDetails'
import { sampleWebsites } from '../data/sampleWebsites'
import { formatDate } from '../utils/historyStore'

// Gets one report for the report page and the redesign page.
// - Sample websites (bakery, travel, portfolio): built into the app.
// - Everything else: loaded from MongoDB by its id.
export function useReport(reportId) {
  const builtIn = reportDetails[reportId]
  const [state, setState] = useState({ id: null, report: null, error: '' })

  useEffect(() => {
    if (builtIn) return
    let cancelled = false
    api(`/reports/${reportId}`)
      .then(({ report }) => !cancelled && setState({ id: reportId, report, error: '' }))
      .catch(error => !cancelled && setState({ id: reportId, report: null, error: error.message }))
    return () => {
      cancelled = true
    }
  }, [reportId, builtIn])

  if (builtIn) {
    const sample = sampleWebsites.find(site => site.id === reportId)
    return {
      loading: false,
      error: '',
      report: {
        ...builtIn,
        isSample: true,
        image: sample?.image ?? null,
        colorPairs: designDetails[reportId]?.contrastChecks ?? [],
        design: designDetails[reportId] ?? null,
        analyzedBy: 'sample',
      },
    }
  }

  if (state.id !== reportId) return { loading: true, error: '', report: null }
  if (!state.report) return { loading: false, error: state.error, report: null }

  const report = state.report
  return {
    loading: false,
    error: '',
    report: {
      ...report,
      isSample: false,
      date: formatDate(report.date),
      design: null,
    },
  }
}
