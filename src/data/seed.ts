import { CORE_ACTIVITIES } from './activities'
import { addDays, todayKey } from './dates'
import type { ActivityStatus, AppData, CheckIn, DayRecord, Goal } from './types'
import { updateBest } from './garden'
import { updateUnlocked } from './collection'
import { createGardenJourney } from './journey'

const I: ActivityStatus = 'independent'
const A: ActivityStatus = 'assisted'
const N: ActivityStatus = 'not_done'

type SeedDay =
  | { kind: 'missing' }
  | {
      kind: 'record'
      rest?: boolean
      acts: (ActivityStatus | null)[] // order matches CORE_ACTIVITIES; null = unanswered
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
  { kind: 'record', rest: true, acts: [I, null, null, null], checkin: { pain: 7, sleep: 1, mood: 2, reflection: 'Flare in my lower back. Took a rest day. That is okay.', sensations: ['Aching', 'Burning'], location: 'Lower back' } },
  { kind: 'record', acts: [I, I, A, I], checkin: { pain: 6, sleep: 2, fatigue: 2, mood: 2 } },
  { kind: 'missing' },
  { kind: 'record', acts: [I, I, A, A], checkin: { pain: 5, sleep: 2, fatigue: 2, mood: 2 } },
  { kind: 'record', acts: [I, I, I, A], checkin: { pain: 5, sleep: 2, fatigue: 2, mood: 3, reflection: 'Made toast and tea without help.' } },
  { kind: 'record', acts: [I, I, A, I], checkin: { pain: 5, sleep: 3, fatigue: 2, mood: 2 } },
  { kind: 'record', rest: true, acts: [I, I, null, null], checkin: { pain: 6, sleep: 2, fatigue: 2, mood: 2 } },
  { kind: 'record', acts: [I, I, I, I], checkin: { pain: 4, sleep: 3, fatigue: 1, mood: 3, reflection: 'Walked around the block on my own.' } },
  { kind: 'record', acts: [I, I, I, A], checkin: { pain: 4, sleep: 3, fatigue: 2, mood: 3, questions: 'Is it okay to walk a little longer on good days?' } },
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
      if (s) activities[CORE_ACTIVITIES[idx].id] = s
    })
    const savedAt = `${date}T20:00:00`
    days[date] = { date, restDay: !!entry.rest, activities, savedAt, simulated: true }
    if (i === 0) days[date].notDoneReasons = { 'prepare-meal': 'pain' }
    if (i === 2) days[date].notDoneReasons = { 'prepare-meal': 'fatigue' }
    if (i === 4) days[date].flare = true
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
      history: [{ date: start, text: 'Started level 1: Home yard.' }],
    },
    plantBest: {},
    customActivities: [],
    unlocked: {},
    harvests: [],
    gardenJourney: createGardenJourney(today),
  }
  data.plantBest = updateBest(data, CORE_ACTIVITIES.map((a) => a.id))
  data.unlocked = updateUnlocked(data, addDays(today, -1))
  data.harvests = [{ weekStart: addDays(today, -14), date: addDays(today, -8), blooms: 11, help: 9, rain: 1 }]
  return data
}
