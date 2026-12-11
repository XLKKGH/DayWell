import { ACTIVITIES } from './activities'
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
  for (const a of ACTIVITIES) {
    const s = record.activities[a.id]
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
