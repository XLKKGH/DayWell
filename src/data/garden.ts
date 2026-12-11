import type { ActivityDef, AppData } from './types'

/** Each activity is its own plant. Growth only ever goes up. */
export interface Species {
  name: string
  petal: string
  center: string
}

const SPECIES: Record<string, Species> = {
  'brush-teeth': { name: 'Mint', petal: '#cfe3c7', center: '#8fbf86' },
  'get-dressed': { name: 'Tulip', petal: '#e8b4b8', center: '#d4878f' },
  'prepare-meal': { name: 'Tomato plant', petal: '#f0c27b', center: '#e08a4f' },
  'walk-5': { name: 'Sunflower', petal: '#f2d16b', center: '#9a6b3c' },
}
const CUSTOM_SPECIES: Species[] = [
  { name: 'Daisy', petal: '#ffffff', center: '#e9c46a' },
  { name: 'Lavender', petal: '#c7b6e6', center: '#9a83c9' },
  { name: 'Poppy', petal: '#f4b6a6', center: '#5b4b49' },
]

export function speciesFor(a: ActivityDef, index: number): Species {
  return SPECIES[a.id] ?? CUSTOM_SPECIES[index % CUSTOM_SPECIES.length]
}

export const LEVELS = [
  { min: 0, name: 'seed' },
  { min: 2, name: 'sprout' },
  { min: 6, name: 'young plant' },
  { min: 12, name: 'bud' },
  { min: 20, name: 'in bloom' },
  { min: 32, name: 'in full bloom' },
]

/** On my own = 2 water drops, with help = 1. Not today and rest days never take anything away. */
export function plantPoints(data: Pick<AppData, 'days'>, id: string): number {
  let pts = 0
  for (const d of Object.values(data.days)) {
    const s = d.activities[id]
    if (s === 'independent') pts += 2
    else if (s === 'assisted') pts += 1
  }
  return pts
}

export function levelOf(points: number): number {
  let l = 0
  LEVELS.forEach((lv, i) => {
    if (points >= lv.min) l = i
  })
  return l
}

export function nextLevelIn(points: number): number | undefined {
  const l = levelOf(points)
  return l < LEVELS.length - 1 ? LEVELS[l + 1].min - points : undefined
}

/** Highest points ever reached per plant, so a plant never shrinks even if today's answer is changed. */
export function updateBest(data: AppData, ids: string[]): Record<string, number> {
  const best = { ...data.plantBest }
  for (const id of ids) best[id] = Math.max(best[id] ?? 0, plantPoints(data, id))
  return best
}
