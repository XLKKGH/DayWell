export type ActivityId = 'brush-teeth' | 'get-dressed' | 'prepare-meal' | 'walk-5'

export type ActivityStatus = 'independent' | 'assisted' | 'not_done'

export interface ActivityDef {
  id: ActivityId
  name: string
}

/** One saved daily activity record. A date with no record means "missing". */
export interface DayRecord {
  date: string // YYYY-MM-DD, local time
  restDay: boolean
  /** An activity absent here was left unanswered. */
  activities: Partial<Record<ActivityId, ActivityStatus>>
  savedAt: string
  simulated?: boolean
}

export type Level = 1 | 2 | 3

/** Unanswered fields stay undefined; never filled with defaults. */
export interface CheckIn {
  date: string
  pain?: number // 0–10
  sleep?: Level // 1 poor, 2 fair, 3 good
  fatigue?: Level // 1 low, 2 moderate, 3 high
  mood?: Level // 1 low, 2 okay, 3 good
  reflection?: string
  savedAt: string
  simulated?: boolean
}

export interface GoalStage {
  title: string
}

export interface GoalEvent {
  date: string
  text: string
}

export interface Goal {
  id: string
  title: string
  stages: GoalStage[]
  currentStage: number
  stageStartedOn: string // date the current stage began
  paused: boolean
  history: GoalEvent[]
}

export interface AppData {
  version: 2
  seededAt: string
  days: Record<string, DayRecord>
  checkins: Record<string, CheckIn>
  goal: Goal
  /** Highest garden growth ever reached, so the garden never shrinks. */
  gardenBest: number
}
