import type { Level } from './types'

export type ScaleKey = 'sleep' | 'fatigue' | 'mood'

export const SCALES: { key: ScaleKey; label: string; options: [string, string, string] }[] = [
  { key: 'sleep', label: "Last night's sleep", options: ['Poor', 'Fair', 'Good'] },
  { key: 'fatigue', label: 'Fatigue', options: ['Low', 'Moderate', 'High'] },
  { key: 'mood', label: 'Mood', options: ['Low', 'Okay', 'Good'] },
]

export function levelLabel(key: ScaleKey, v: Level | undefined): string | undefined {
  if (v === undefined) return undefined
  return SCALES.find((s) => s.key === key)!.options[v - 1]
}

export function painWords(n: number): string {
  if (n === 0) return 'no pain'
  if (n <= 3) return 'mild'
  if (n <= 6) return 'moderate'
  if (n <= 9) return 'severe'
  return 'worst imaginable'
}
