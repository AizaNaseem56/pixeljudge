// A tiny store that components can subscribe to with useSyncExternalStore.
// Every component using the same store re-renders when it changes.
// (The data itself now lives in MongoDB; this only keeps a copy in memory.)
export function createStore(initialState) {
  let state = initialState
  const listeners = new Set()

  return {
    get: () => state,
    set(next) {
      state = typeof next === 'function' ? next(state) : next
      listeners.forEach(listener => listener())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
