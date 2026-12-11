import { CORE_ACTIVITIES } from './activities'
import { plantPoints } from './garden'
import type { AppData } from './types'

export interface Collectible {
  id: string
  kind: 'decoration' | 'variety'
  name: string
  icon: string
  /** Shown once unlocked: why it appeared. */
  reason: string
  /** Shown while still to discover: a gentle hint, never a requirement. */
  hint: string
  plantId?: string
  petal?: string
  test: (s: Totals, data: AppData) => boolean
}

export interface Totals {
  onOwn: number
  help: number
  rainDays: number
  checkins: number
  fullDays: number // days where every core activity was done on one's own
}

export function totals(data: AppData): Totals {
  let onOwn = 0, help = 0, rainDays = 0, fullDays = 0
  for (const d of Object.values(data.days)) {
    if (d.restDay) rainDays++
    for (const s of Object.values(d.activities)) {
      if (s === 'independent') onOwn++
      else if (s === 'assisted') help++
    }
    if (CORE_ACTIVITIES.every((a) => d.activities[a.id] === 'independent')) fullDays++
  }
  return { onOwn, help, rainDays, checkins: Object.keys(data.checkins).length, fullDays }
}

const FULL_BLOOM = 32

export const COLLECTION: Collectible[] = [
  { id: 'watering-can', kind: 'decoration', name: 'Watering can', icon: '🪣', reason: 'Your first bloom on your own.', hint: 'Appears after your first bloom.', test: (t) => t.onOwn >= 1 },
  { id: 'bench', kind: 'decoration', name: 'Friendship bench', icon: '🪑', reason: 'Ten times you did something with help. Help counts.', hint: 'Grows from accepting help.', test: (t) => t.help >= 10 },
  { id: 'butterfly', kind: 'decoration', name: 'Butterflies', icon: '🦋', reason: 'Two rain days. Rest brings butterflies.', hint: 'Rest days attract something lovely.', test: (t) => t.rainDays >= 2 },
  { id: 'bee-house', kind: 'decoration', name: 'Bee house', icon: '🐝', reason: 'A day when every plant bloomed on your own.', hint: 'Appears on a day when the whole garden blooms.', test: (t) => t.fullDays >= 1 },
  { id: 'bird-bath', kind: 'decoration', name: 'Bird bath', icon: '🐦', reason: '35 blooms on your own.', hint: 'Keeps growing with your blooms.', test: (t) => t.onOwn >= 35 },
  { id: 'lantern', kind: 'decoration', name: 'Garden lantern', icon: '🏮', reason: '14 check-ins. A little light for each one.', hint: 'Lights up as you keep checking in.', test: (t) => t.checkins >= 14 },
  { id: 'pond', kind: 'decoration', name: 'Little pond', icon: '🪷', reason: '60 blooms on your own.', hint: 'A bigger surprise, much later.', test: (t) => t.onOwn >= 60 },
  { id: 'golden-mint', kind: 'variety', plantId: 'brush-teeth', name: 'Golden mint', icon: '🌿', petal: '#e9d67a', reason: 'Your mint reached full bloom.', hint: 'Grow your mint to full bloom.', test: (_t, d) => plantPoints(d, 'brush-teeth') >= FULL_BLOOM },
  { id: 'striped-tulip', kind: 'variety', plantId: 'get-dressed', name: 'Striped tulip', icon: '🌷', petal: '#c98bd0', reason: 'Your tulip reached full bloom.', hint: 'Grow your tulip to full bloom.', test: (_t, d) => plantPoints(d, 'get-dressed') >= FULL_BLOOM },
  { id: 'cherry-tomato', kind: 'variety', plantId: 'prepare-meal', name: 'Cherry tomato', icon: '🍅', petal: '#e4785f', reason: 'Your tomato plant reached full bloom.', hint: 'Grow your tomato plant to full bloom.', test: (_t, d) => plantPoints(d, 'prepare-meal') >= FULL_BLOOM },
  { id: 'giant-sunflower', kind: 'variety', plantId: 'walk-5', name: 'Giant sunflower', icon: '🌻', petal: '#f0b429', reason: 'Your sunflower reached full bloom.', hint: 'Grow your sunflower to full bloom.', test: (_t, d) => plantPoints(d, 'walk-5') >= FULL_BLOOM },
]

/** Unlocks are permanent: once found, never lost. */
export function updateUnlocked(data: AppData, date: string): Record<string, string> {
  const t = totals(data)
  const out = { ...data.unlocked }
  for (const c of COLLECTION) if (!out[c.id] && c.test(t, data)) out[c.id] = date
  return out
}

export function varietyFor(plantId: string, unlocked: Record<string, string>): Collectible | undefined {
  return COLLECTION.find((c) => c.plantId === plantId && unlocked[c.id])
}
