import { gardenPlantOpenedOn } from './journey'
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
  'fill-water-bottle': { name: 'Cornflower', petal: '#a9bbec', center: '#625591' },
  'set-out-tomorrow': { name: 'Calendula', petal: '#f0be72', center: '#a36143' },
  'hobby-time': { name: 'Cosmos', petal: '#e9a8c2', center: '#ecc56b' },
  'reach-out': { name: 'Aster', petal: '#cab8e3', center: '#d3a359' },
}
const CUSTOM_SPECIES: Species[] = [
  { name: 'Daisy', petal: '#ffffff', center: '#e9c46a' },
  { name: 'Lavender', petal: '#c7b6e6', center: '#9a83c9' },
  { name: 'Poppy', petal: '#f4b6a6', center: '#5b4b49' },
]

/** Optional unlocked varieties (id → petal colour, name) override the base look. */
export function speciesFor(a: ActivityDef, index: number, variety?: { name: string; petal?: string }): Species {
  const base = SPECIES[a.id] ?? CUSTOM_SPECIES[index % CUSTOM_SPECIES.length]
  return variety ? { ...base, name: variety.name, petal: variety.petal ?? base.petal } : base
}

export const LEVELS = [
  { min: 0, name: 'seed' },
  { min: 2, name: 'sprout' },
  { min: 6, name: 'young plant' },
  { min: 12, name: 'bud' },
  { min: 20, name: 'in bloom' },
  { min: 32, name: 'in full bloom' },
]

/** On my own = 2 drops, with help = 1, a rain day = 1 for every plant. Nothing ever takes drops away. */
export function plantPoints(data: Pick<AppData, 'days' | 'gardenJourney'>, id: string): number {
  let pts = 0
  const openedOn = gardenPlantOpenedOn(data.gardenJourney, id)
  for (const d of Object.values(data.days)) {
    if (openedOn && d.date < openedOn) continue
    const s = d.activities[id]
    if (s === 'independent') pts += 2
    else if (s === 'assisted') pts += 1
    else if (d.restDay) pts += 1 // rain waters every plant that wasn't recorded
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
