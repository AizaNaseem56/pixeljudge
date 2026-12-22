import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

// Loads data from one API address. Returns { data, loading, error, reload }.
// Example: const { data } = useApi('/admin/users')
export function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: '' })

  const reload = useCallback(
    () =>
      api(path)
        .then(data => setState({ path, data, error: '' }))
        .catch(error => setState(current => ({ ...current, path, error: error.message }))),
    [path]
  )

  useEffect(() => {
    let cancelled = false
    api(path)
      .then(data => !cancelled && setState({ path, data, error: '' }))
      .catch(error => !cancelled && setState({ path, data: null, error: error.message }))
    return () => {
      cancelled = true
    }
  }, [path])

  return { data: state.data, loading: state.path !== path, error: state.error, reload }
}
