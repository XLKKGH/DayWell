import { addDays, todayKey } from './dates'
import type { AppData, DayRecord } from './types'

export const WINDOW_DAYS = 14

export type DayKind = 'record' | 'rest' | 'missing'

export interface DaySummary {
  date: string
  kind: DayKind
  independent: number
  assisted: number
  notDone: number
  answered: number
  record?: DayRecord
}

/** Last N days ending today (inclusive), oldest first. */
export function windowDates(n = WINDOW_DAYS + 1, end = todayKey()): string[] {
  return Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)))
}

export function summarizeDay(data: AppData, date: string): DaySummary {
  const record = data.days[date]
  if (!record) return { date, kind: 'missing', independent: 0, assisted: 0, notDone: 0, answered: 0 }
  let independent = 0, assisted = 0, notDone = 0
  for (const s of Object.values(record.activities)) {
    if (s === 'independent') independent++
    else if (s === 'assisted') assisted++
    else if (s === 'not_done') notDone++
  }
  return {
    date,
    kind: record.restDay ? 'rest' : 'record',
    independent,
    assisted,
    notDone,
    answered: independent + assisted + notDone,
    record,
  }
}

export function average(nums: number[]): number | undefined {
  if (!nums.length) return undefined
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

/** Monday-start current week, up to today. */
export function thisWeek(data: AppData) {
  const today = todayKey()
  const dow = (new Date().getDay() + 6) % 7
  const dates = Array.from({ length: dow + 1 }, (_, i) => addDays(today, i - dow))
  let done = 0, onOwn = 0, rest = 0, recorded = 0
  for (const d of dates) {
    const s = summarizeDay(data, d)
    if (s.kind === 'missing') continue
    recorded++
    if (s.kind === 'rest') rest++
    done += s.independent + s.assisted
    onOwn += s.independent
  }
  return { weekStart: dates[0], days: dates.length, recorded, done, onOwn, rest }
}
