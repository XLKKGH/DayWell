import { ACTIVITIES } from './activities'
import { addDays, todayKey } from './dates'
import type { ActivityId, ActivityStatus, AppData, CheckIn, DayRecord, Goal } from './types'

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
 * Week 1: mostly needs help. Week 2: more done independently.
 * Includes two rest days and one day with no record at all.
 */
const STORY: SeedDay[] = [
  { kind: 'record', acts: [A, A, N, N], checkin: { pain: 7, sleep: 2, fatigue: 4, mood: 2, reflection: 'Hard morning. My partner helped me get dressed.' } },
  { kind: 'record', acts: [A, A, N, N], checkin: { pain: 7, sleep: 2, fatigue: 4, mood: 2 } },
  { kind: 'record', acts: [I, A, A, N], checkin: { pain: 6, sleep: 3, fatigue: 4, mood: 3, reflection: 'Brushed my teeth on my own today.' } },
  { kind: 'record', acts: [I, A, A, A], checkin: { pain: 6, sleep: 3, fatigue: 3 } },
  { kind: 'record', rest: true, acts: [I, A, null, null], checkin: { pain: 7, sleep: 2, mood: 3, reflection: 'Took a rest day. That is okay.' } },
  { kind: 'record', acts: [I, A, A, N], checkin: { pain: 6, sleep: 3, fatigue: 3, mood: 3 } },
  { kind: 'record', acts: [I, I, A, A], checkin: { pain: 5, sleep: 3, fatigue: 3, mood: 3, reflection: 'Got dressed by myself for the first time this month.' } },
  { kind: 'missing' },
  { kind: 'record', acts: [I, I, A, A], checkin: { pain: 5, sleep: 4, fatigue: 3, mood: 4 } },
  { kind: 'record', acts: [I, I, I, A], checkin: { pain: 5, sleep: 3, fatigue: 2, mood: 4, reflection: 'Made toast and tea without help.' } },
  { kind: 'record', rest: true, acts: [I, I, null, null], checkin: { pain: 6, sleep: 3, fatigue: 3, mood: 3 } },
  { kind: 'record', acts: [I, I, I, A], checkin: { pain: 4, sleep: 4, fatigue: 2, mood: 4 } },
  { kind: 'record', acts: [I, I, I, I], checkin: { pain: 4, sleep: 4, fatigue: 2, mood: 4, reflection: 'Walked to the corner and back on my own.' } },
  { kind: 'record', acts: [I, I, A, I], checkin: { pain: 4, sleep: 4, mood: 4 } },
]

export const DEFAULT_GOAL: Goal = {
  id: 'grocery',
  title: 'Go grocery shopping on my own',
  why: 'I want to choose my own food again.',
  stages: [
    { title: 'Stage 1', description: 'Walk to the corner store with someone and buy one item.' },
    { title: 'Stage 2', description: 'Walk to the corner store on my own and buy a few items.' },
    { title: 'Stage 3', description: 'Do a weekly grocery trip on my own.' },
  ],
  currentStage: 0,
  paused: false,
  history: [],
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
      if (s) activities[ACTIVITIES[idx].id as ActivityId] = s
    })
    const savedAt = `${date}T20:00:00`
    days[date] = { date, restDay: !!entry.rest, activities, savedAt, simulated: true }
    if (entry.checkin) checkins[date] = { ...entry.checkin, date, savedAt, simulated: true }
  })

  const stageReached = addDays(today, -6)
  return {
    version: 1,
    seededAt: today,
    days,
    checkins,
    goal: {
      ...DEFAULT_GOAL,
      currentStage: 1,
      history: [
        { date: addDays(today, -14), text: 'Started at Stage 1.' },
        { date: stageReached, text: 'Confirmed Stage 1 complete. Moved to Stage 2.' },
      ],
    },
  }
}
