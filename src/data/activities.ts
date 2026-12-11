import type { ActivityDef, ActivityStatus } from './types'

export const ACTIVITIES: ActivityDef[] = [
  { id: 'brush-teeth', name: 'Brush my teeth' },
  { id: 'get-dressed', name: 'Get dressed' },
  { id: 'prepare-meal', name: 'Prepare a meal' },
  { id: 'walk-5', name: 'Walk for 5 minutes' },
]

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  independent: 'On my own',
  assisted: 'With help',
  not_done: 'Not today',
}
