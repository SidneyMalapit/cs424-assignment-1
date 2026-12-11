// A minimal store for the explorer's shared state. Every view and control
// reads from it and writes to it, which is what links the views together.
import type { ExplorerState } from './types'

type Listener = (state: ExplorerState) => void

export const initialState: ExplorerState = {
  metric: 'total_min',
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  compare: false,
  groupA: ['Tue', 'Thu'],
  groupB: ['Mon', 'Wed'],
  dateRange: null,
  route: null,
  selectedDay: null
}

export function createStore(initial: ExplorerState) {
  let state = initial
  const listeners: Listener[] = []

  return {
    get: () => state,
    set(patch: Partial<ExplorerState>) {
      state = { ...state, ...patch }
      for (const listener of listeners) listener(state)
    },
    subscribe(listener: Listener) {
      listeners.push(listener)
    }
  }
}

export type Store = ReturnType<typeof createStore>
