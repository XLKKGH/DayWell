export type ActivityId = 'brush-teeth' | 'get-dressed' | 'simple-meal' | 'walk-10'

export type ActivityStatus = 'independent' | 'assisted' | 'not_done'

export interface ActivityDef {
  id: ActivityId
  name: string
  hint: string
}

/** One saved daily activity record. A date with no record means "missing". */
export interface DayRecord {
  date: string // YYYY-MM-DD, local time
  restDay: boolean
  /** An activity that is absent here was left unanswered. */
  activities: Partial<Record<ActivityId, ActivityStatus>>
  savedAt: string // ISO timestamp
  simulated?: boolean
}

/** Optional fields stay undefined when unanswered; never filled with defaults. */
export interface CheckIn {
  date: string
  pain?: number // 0–10
  sleep?: 1 | 2 | 3 | 4 | 5
  fatigue?: 1 | 2 | 3 | 4 | 5
  mood?: 1 | 2 | 3 | 4 | 5
  reflection?: string
  savedAt: string
  simulated?: boolean
}

export interface GoalStage {
  title: string
  description: string
}

export interface GoalEvent {
  date: string
  text: string
}

export interface Goal {
  id: string
  title: string
  why: string
  stages: GoalStage[]
  currentStage: number // index into stages
  paused: boolean
  history: GoalEvent[]
}

export interface AppData {
  version: 1
  seededAt: string // date the demo data was generated
  days: Record<string, DayRecord>
  checkins: Record<string, CheckIn>
  goal: Goal
}
