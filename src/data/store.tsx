import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { updateBest } from './garden'
import { updateUnlocked } from './collection'
import { todayKey } from './dates'
import { createGardenJourney, expandGarden, unlockedGardenActivities } from './journey'
import { createSeedData } from './seed'
import type { ActivityDef, AppData, CheckIn, DayRecord, Goal, Harvest } from './types'

const STORAGE_KEY = 'daywell:v2'

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppData
      if (parsed.version === 2 && parsed.plantBest)
        return {
          ...parsed,
          customActivities: parsed.customActivities ?? [],
          unlocked: parsed.unlocked ?? {},
          harvests: parsed.harvests ?? [],
          gardenJourney: parsed.gardenJourney ?? createGardenJourney(todayKey()),
        }
    }
  } catch {
    // fall through to a fresh seed
  }
  return createSeedData()
}

function withGarden(d: AppData): AppData {
  const ids = [...new Set([
    ...Object.values(d.days).flatMap((r) => Object.keys(r.activities)),
    ...unlockedGardenActivities(d.gardenJourney).map((activity) => activity.id),
  ])]
  const next = { ...d, plantBest: updateBest(d, ids) }
  return { ...next, unlocked: updateUnlocked(next, todayKey()) }
}

interface Store {
  data: AppData
  saveDay: (record: DayRecord) => void
  saveCheckIn: (checkin: CheckIn) => void
  updateGoal: (goal: Goal) => void
  addActivity: (name: string) => ActivityDef
  removeActivity: (id: string) => void
  setFlare: (date: string | undefined) => void
  harvest: (h: Harvest) => void
  openNextChapter: (expectedChapter: number) => void
  resetDemo: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const saveDay = useCallback((record: DayRecord) => {
    setData((d) => withGarden({ ...d, days: { ...d.days, [record.date]: { ...record, simulated: false } } }))
  }, [])

  const saveCheckIn = useCallback((checkin: CheckIn) => {
    setData((d) => withGarden({ ...d, checkins: { ...d.checkins, [checkin.date]: { ...checkin, simulated: false } } }))
  }, [])

  const updateGoal = useCallback((goal: Goal) => setData((d) => ({ ...d, goal })), [])
  const resetDemo = useCallback(() => setData(createSeedData()), [])

  const addActivity = useCallback((name: string) => {
    const def: ActivityDef = { id: `custom-${Date.now()}`, name, custom: true }
    setData((d) => ({ ...d, customActivities: [...d.customActivities, def] }))
    return def
  }, [])

  const removeActivity = useCallback((id: string) => {
    setData((d) => ({ ...d, customActivities: d.customActivities.filter((a) => a.id !== id) }))
  }, [])

  const harvest = useCallback((h: Harvest) => setData((d) => ({ ...d, harvests: [...d.harvests.filter((x) => x.weekStart !== h.weekStart), h] })), [])

  const setFlare = useCallback((date: string | undefined) => setData((d) => ({ ...d, flareDate: date })), [])

  const openNextChapter = useCallback((expectedChapter: number) => {
    setData((d) => {
      const gardenJourney = expandGarden(d, expectedChapter, todayKey())
      return gardenJourney ? withGarden({ ...d, gardenJourney }) : d
    })
  }, [])

  const value = useMemo(
    () => ({ data, saveDay, saveCheckIn, updateGoal, addActivity, removeActivity, setFlare, harvest, openNextChapter, resetDemo }),
    [data, saveDay, saveCheckIn, updateGoal, addActivity, removeActivity, setFlare, harvest, openNextChapter, resetDemo],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
