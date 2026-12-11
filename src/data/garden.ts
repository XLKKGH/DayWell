import type { AppData } from './types'

export const PLANT_COUNT = 5
export const STAGES_PER_PLANT = 4 // 0 seed, 1 sprout, 2 leaves, 3 bud, 4 flower
export const POINTS_PER_STEP = 4

/**
 * Every bit of engagement helps the garden grow:
 * each activity done on one's own OR with help, each rest day, each check-in.
 * "Not today" never subtracts anything.
 */
export function gardenPoints(data: Pick<AppData, 'days' | 'checkins'>): number {
  let pts = 0
  for (const d of Object.values(data.days)) {
    if (d.restDay) pts += 1
    for (const s of Object.values(d.activities)) if (s === 'independent' || s === 'assisted') pts += 1
  }
  pts += Object.keys(data.checkins).length
  return pts
}

/** Growth stage (0–4) for each plant, filling plants left to right. */
export function plantStages(points: number): number[] {
  const steps = Math.min(Math.floor(points / POINTS_PER_STEP), PLANT_COUNT * STAGES_PER_PLANT)
  return Array.from({ length: PLANT_COUNT }, (_, i) => Math.max(0, Math.min(STAGES_PER_PLANT, steps - i * STAGES_PER_PLANT)))
}

const STAGE_NAMES = ['a seed', 'a sprout', 'a young plant', 'a bud', 'a flower']

export function describeGarden(stages: number[]): string {
  const flowers = stages.filter((s) => s === 4).length
  const growing = stages.find((s) => s < 4)
  const parts = [`${flowers} of ${stages.length} plants are in bloom.`]
  if (growing !== undefined) parts.push(`The next one is ${STAGE_NAMES[growing]}.`)
  else parts.push('Your whole garden is in bloom.')
  return parts.join(' ')
}

/** One sentence describing what changed, or null if nothing visible changed. */
export function growthSentence(before: number[], after: number[]): string | null {
  for (let i = 0; i < after.length; i++) {
    if (after[i] > before[i]) {
      if (after[i] === 4) return 'Your garden grew: a new flower bloomed.'
      return `Your garden grew: one plant is now ${STAGE_NAMES[after[i]]}.`
    }
  }
  return null
}
