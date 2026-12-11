/** Core ids: brush-teeth, get-dressed, prepare-meal, walk-5 (linked to the goal). Custom ids start with custom-. */
export type ActivityId = string

export type ActivityStatus = 'independent' | 'assisted' | 'not_done'

export interface ActivityDef {
  id: ActivityId
  name: string
  custom?: boolean
  /** Set when this activity is the current goal stage (1-based). */
  goalStep?: number
}

export type NotDoneReason = 'pain' | 'fatigue' | 'no_time' | 'other'

/** One saved daily activity record. A date with no record means "missing". */
export interface DayRecord {
  date: string // YYYY-MM-DD, local time
  restDay: boolean
  /** An activity absent here was left unanswered. */
  activities: Partial<Record<ActivityId, ActivityStatus>>
  /** Optional reason for "Not today". */
  notDoneReasons?: Partial<Record<ActivityId, NotDoneReason>>
  /** Marked as a flare day. */
  flare?: boolean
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
  sensations?: string[]
  location?: string
  triggers?: string
  questions?: string // questions for the care team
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

export interface Harvest {
  weekStart: string
  date: string
  blooms: number
  help: number
  rain: number
}

export interface GardenJourney {
  startedOn: string
  /** In chapter order. A confirmed chapter stays completed. */
  completedOn: string[]
}

export interface AppData {
  version: 2
  seededAt: string
  days: Record<string, DayRecord>
  checkins: Record<string, CheckIn>
  goal: Goal
  /** Highest growth points ever reached per plant, so plants never shrink. */
  plantBest: Record<string, number>
  customActivities: ActivityDef[]
  /** Collected decorations and varieties, with the date found. Never removed. */
  unlocked: Record<string, string>
  harvests: Harvest[]
  gardenJourney?: GardenJourney
  /** Date when flare mode was switched on (only applies that day). */
  flareDate?: string
}
