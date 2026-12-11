import type { ActivityDef, ActivityStatus } from './types'

export const ACTIVITIES: ActivityDef[] = [
  { id: 'brush-teeth', name: 'Brush my teeth', hint: 'Morning or evening' },
  { id: 'get-dressed', name: 'Get dressed', hint: 'Any clothes count' },
  { id: 'simple-meal', name: 'Make a simple meal', hint: 'A sandwich, toast or tea counts' },
  { id: 'walk-10', name: 'Walk for 10 minutes', hint: 'Indoors or outdoors' },
]

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  independent: 'Did it on my own',
  assisted: 'Did it with help',
  not_done: 'Not today',
}
