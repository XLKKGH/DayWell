import { unlockedGardenActivities } from './journey'
import type { ActivityDef, ActivityStatus, AppData, NotDoneReason } from './types'

export const CORE_ACTIVITIES: ActivityDef[] = [
  { id: 'brush-teeth', name: 'Brush my teeth' },
  { id: 'get-dressed', name: 'Get dressed' },
  { id: 'prepare-meal', name: 'Prepare a meal' },
  { id: 'walk-5', name: 'Walk for 5 minutes' },
]

/** The walking activity always shows the current goal stage, so the goal appears in today's list. */
export function getActivities(data: Pick<AppData, 'goal' | 'customActivities' | 'gardenJourney'>): ActivityDef[] {
  const g = data.goal
  return [
    ...CORE_ACTIVITIES.map((a) =>
      a.id === 'walk-5' && !g.paused ? { ...a, name: g.stages[g.currentStage].title, goalStep: g.currentStage + 1 } : a,
    ),
    ...data.customActivities,
    ...unlockedGardenActivities(data.gardenJourney),
  ]
}

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  independent: 'On my own',
  assisted: 'With help',
  not_done: 'Not today',
}

export const REASON_LABEL: Record<NotDoneReason, string> = {
  pain: 'Pain',
  fatigue: 'Tired',
  no_time: 'No time',
  other: 'Other',
}

/** Short past-tense phrase used in garden growth sentences. */
export function didPhrase(a: ActivityDef): string {
  if (a.custom) return `did “${a.name}”`
  const n = a.name.charAt(0).toLowerCase() + a.name.slice(1)
  return n.replace(/^brush my/, 'brushed your').replace(/^get dressed/, 'got dressed').replace(/^prepare a/, 'prepared a').replace(/^walk/, 'walked')
    .replace(/^fill /, 'filled ').replace(/^set out /, 'set out ').replace(/^make time /, 'made time ').replace(/^reach out /, 'reached out ')
    .replace(/\bmy\b/g, 'your')
}
