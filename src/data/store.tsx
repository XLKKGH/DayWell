import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createSeedData } from './seed'
import type { AppData, CheckIn, DayRecord, Goal } from './types'

const STORAGE_KEY = 'daywell:v1'

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppData
      if (parsed.version === 1) return parsed
    }
  } catch {
    // fall through to fresh seed
  }
  return createSeedData()
}

interface Store {
  data: AppData
  saveDay: (record: DayRecord) => void
  saveCheckIn: (checkin: CheckIn) => void
  updateGoal: (goal: Goal) => void
  resetDemo: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const saveDay = useCallback((record: DayRecord) => {
    setData((d) => ({ ...d, days: { ...d.days, [record.date]: { ...record, simulated: false } } }))
  }, [])

  const saveCheckIn = useCallback((checkin: CheckIn) => {
    setData((d) => ({ ...d, checkins: { ...d.checkins, [checkin.date]: { ...checkin, simulated: false } } }))
  }, [])

  const updateGoal = useCallback((goal: Goal) => {
    setData((d) => ({ ...d, goal }))
  }, [])

  const resetDemo = useCallback(() => setData(createSeedData()), [])

  const value = useMemo(
    () => ({ data, saveDay, saveCheckIn, updateGoal, resetDemo }),
    [data, saveDay, saveCheckIn, updateGoal, resetDemo],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
