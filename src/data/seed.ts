import { ACTIVITIES } from './activities'
import { addDays, todayKey } from './dates'
import type { ActivityStatus, AppData, CheckIn, DayRecord, Goal } from './types'
import { gardenPoints } from './garden'

const I: ActivityStatus = 'independent'
const A: ActivityStatus = 'assisted'
const N: ActivityStatus = 'not_done'

type SeedDay =
  | { kind: 'missing' }
  | {
      kind: 'record'
      rest?: boolean
      acts: (ActivityStatus | null)[] // order matches ACTIVITIES; null = unanswered
      checkin?: Omit<CheckIn, 'date' | 'savedAt' | 'simulated'>
    }

/**
 * A 14-day simulated recovery story, oldest first.
 * Week 1 mostly needs help; week 2 more is done on one's own.
 * Two rest days and one day with no record at all.
 */
const STORY: SeedDay[] = [
  { kind: 'record', acts: [I, A, N, A], checkin: { pain: 7, sleep: 1, fatigue: 3, mood: 1, reflection: 'Hard morning. My partner helped me get dressed.' } },
  { kind: 'record', acts: [I, A, A, I], checkin: { pain: 7, sleep: 1, fatigue: 3, mood: 2 } },
  { kind: 'record', acts: [I, A, N, A], checkin: { pain: 6, sleep: 2, fatigue: 3, mood: 2 } },
  { kind: 'record', acts: [I, I, A, A], checkin: { pain: 6, sleep: 2, fatigue: 2, mood: 2, reflection: 'Got dressed by myself for the first time this month.' } },
  { kind: 'record', rest: true, acts: [I, null, null, null], checkin: { pain: 7, sleep: 1, mood: 2, reflection: 'Took a rest day. That is okay.' } },
  { kind: 'record', acts: [I, I, A, I], checkin: { pain: 6, sleep: 2, fatigue: 2, mood: 2 } },
  { kind: 'missing' },
  { kind: 'record', acts: [I, I, A, A], checkin: { pain: 5, sleep: 2, fatigue: 2, mood: 2 } },
  { kind: 'record', acts: [I, I, I, A], checkin: { pain: 5, sleep: 2, fatigue: 2, mood: 3, reflection: 'Made toast and tea without help.' } },
  { kind: 'record', acts: [I, I, A, I], checkin: { pain: 5, sleep: 3, fatigue: 2, mood: 2 } },
  { kind: 'record', rest: true, acts: [I, I, null, null], checkin: { pain: 6, sleep: 2, fatigue: 2, mood: 2 } },
  { kind: 'record', acts: [I, I, I, I], checkin: { pain: 4, sleep: 3, fatigue: 1, mood: 3, reflection: 'Walked around the block on my own.' } },
  { kind: 'record', acts: [I, I, I, A], checkin: { pain: 4, sleep: 3, fatigue: 2, mood: 3 } },
  { kind: 'record', acts: [I, I, I, I], checkin: { pain: 4, sleep: 2, mood: 3 } },
]

export const GOAL_TEMPLATE: Omit<Goal, 'stageStartedOn' | 'history'> = {
  id: 'park-walk',
  title: 'Walk in the park with my daughter',
  stages: [
    { title: 'Walk indoors for 5 minutes' },
    { title: 'Walk outside for 10 minutes' },
    { title: 'Walk in the park for 20 minutes' },
  ],
  currentStage: 0,
  paused: false,
}

export function createSeedData(): AppData {
  const today = todayKey()
  const days: Record<string, DayRecord> = {}
  const checkins: Record<string, CheckIn> = {}

  STORY.forEach((entry, i) => {
    const date = addDays(today, i - STORY.length) // 14 days ago .. yesterday
    if (entry.kind === 'missing') return
    const activities: DayRecord['activities'] = {}
    entry.acts.forEach((s, idx) => {
      if (s) activities[ACTIVITIES[idx].id] = s
    })
    const savedAt = `${date}T20:00:00`
    days[date] = { date, restDay: !!entry.rest, activities, savedAt, simulated: true }
    if (entry.checkin) checkins[date] = { ...entry.checkin, date, savedAt, simulated: true }
  })

  const start = addDays(today, -4)
  const data: AppData = {
    version: 2,
    seededAt: today,
    days,
    checkins,
    goal: {
      ...GOAL_TEMPLATE,
      stageStartedOn: start,
      history: [{ date: start, text: 'Started Stage 1.' }],
    },
    gardenBest: 0,
  }
  data.gardenBest = gardenPoints(data)
  return data
}
