import { getActivities } from './activities'
import { average, summarizeDay, windowDates } from './stats'
import type { ActivityDef, ActivityId, AppData, Level } from './types'

/** Fewer answered days than this in a period is reported as insufficient data. */
export const MIN_DAYS = 3

export interface PeriodActivity {
  answered: number
  independent: number
  assisted: number
  notDone: number
}

export interface Period {
  label: string
  dates: string[]
  recordedDays: number
  activity: Record<ActivityId, PeriodActivity>
  avgOnOwn?: number // average activities done on own per recorded day
  pain: { n: number; avg?: number }
  levels: Record<'sleep' | 'fatigue' | 'mood', { n: number; counts: [number, number, number] }>
}

function buildPeriod(data: AppData, label: string, dates: string[], ACTIVITIES: ActivityDef[]): Period {
  const activity = Object.fromEntries(
    ACTIVITIES.map((a) => [a.id, { answered: 0, independent: 0, assisted: 0, notDone: 0 }]),
  ) as Record<ActivityId, PeriodActivity>
  const onOwnPerDay: number[] = []
  let recordedDays = 0
  for (const date of dates) {
    const s = summarizeDay(data, date)
    if (s.kind === 'missing' || !s.record) continue
    recordedDays++
    if (s.answered > 0) onOwnPerDay.push(s.independent)
    for (const a of ACTIVITIES) {
      const st = s.record.activities[a.id]
      if (!st) continue
      const pa = activity[a.id]
      pa.answered++
      if (st === 'independent') pa.independent++
      else if (st === 'assisted') pa.assisted++
      else pa.notDone++
    }
  }
  const pains = dates.map((d) => data.checkins[d]?.pain).filter((p): p is number => p !== undefined)
  const levels = { sleep: { n: 0, counts: [0, 0, 0] }, fatigue: { n: 0, counts: [0, 0, 0] }, mood: { n: 0, counts: [0, 0, 0] } } as Period['levels']
  for (const d of dates) {
    const c = data.checkins[d]
    if (!c) continue
    for (const k of ['sleep', 'fatigue', 'mood'] as const) {
      const v = c[k] as Level | undefined
      if (v === undefined) continue
      levels[k].n++
      levels[k].counts[v - 1]++
    }
  }
  return {
    label,
    dates,
    recordedDays,
    activity,
    avgOnOwn: onOwnPerDay.length >= MIN_DAYS ? average(onOwnPerDay) : undefined,
    pain: { n: pains.length, avg: pains.length >= MIN_DAYS ? average(pains) : undefined },
    levels,
  }
}

export interface Summary {
  dates: string[]
  activities: ActivityDef[]
  earlier: Period
  later: Period
  recordedDays: number
  restDays: number
  missingDays: number
  checkinDays: number
  flareDays: number
  questions: { date: string; text: string }[]
  hasSimulated: boolean
  reflections: { date: string; text: string }[]
}

/** Deterministic summary of the last 14 days plus today, split into two periods. */
export function buildSummary(data: AppData): Summary {
  const dates = windowDates()
  const half = Math.floor(dates.length / 2)
  const list = getActivities(data)
  const earlier = buildPeriod(data, 'Earlier week', dates.slice(0, half), list)
  const later = buildPeriod(data, 'Recent week', dates.slice(half), list)
  const days = dates.map((d) => summarizeDay(data, d))
  return {
    dates,
    activities: list,
    earlier,
    later,
    recordedDays: days.filter((d) => d.kind !== 'missing').length,
    restDays: days.filter((d) => d.kind === 'rest').length,
    missingDays: days.filter((d) => d.kind === 'missing').length,
    checkinDays: dates.filter((d) => data.checkins[d]).length,
    flareDays: dates.filter((d) => data.days[d]?.flare).length,
    questions: dates.filter((d) => data.checkins[d]?.questions).map((d) => ({ date: d, text: data.checkins[d]!.questions! })).reverse(),
    hasSimulated: dates.some((d) => data.days[d]?.simulated || data.checkins[d]?.simulated),
    reflections: dates
      .filter((d) => data.checkins[d]?.reflection)
      .map((d) => ({ date: d, text: data.checkins[d]!.reflection! }))
      .reverse(),
  }
}

/** Neutral wording for a change between two averages. */
export function changeWords(before: number | undefined, after: number | undefined): string {
  if (before === undefined || after === undefined) return 'Not enough data to compare'
  const diff = after - before
  if (Math.abs(diff) < 0.5) return 'About the same'
  return diff > 0 ? 'Higher' : 'Lower'
}
