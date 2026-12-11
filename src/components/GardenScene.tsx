import { useEffect, useRef } from 'react'
import { LEVELS, levelOf, speciesFor } from '../data/garden'
import type { ActivityDef, ActivityStatus } from '../data/types'
import { PlantArt } from './PlantArt'

export const AREAS = ['Home yard', 'Path outside', 'The park']

function Backdrop({ stage, rain }: { stage: number; rain: boolean }) {
  // Tall viewBox roughly matching the card, anchored to the bottom so nothing is distorted.
  return (
    <svg viewBox="0 0 400 640" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={rain ? '#d9e1ea' : '#e4f0f7'} />
          <stop offset="1" stopColor={rain ? '#eceff2' : '#f3f8ea'} />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfdfbf" />
          <stop offset="1" stopColor="#bcd3a8" />
        </linearGradient>
      </defs>
      <rect width="400" height="640" fill="url(#sky)" />
      {!rain && <circle cx="350" cy="70" r="26" fill="#f3dc9c" />}
      {rain && (
        <g fill="#c9d3de">
          <ellipse cx="90" cy="70" rx="46" ry="16" /><ellipse cx="124" cy="62" rx="32" ry="15" />
          <ellipse cx="300" cy="80" rx="50" ry="17" /><ellipse cx="334" cy="70" rx="30" ry="13" />
        </g>
      )}
      {/* Level 3: the park */}
      {stage >= 2 && (
        <g>
          <circle cx="330" cy="196" r="34" fill="#a3c192" /><rect x="326" y="214" width="8" height="40" fill="#8a6a50" />
          <circle cx="380" cy="206" r="26" fill="#94b583" /><rect x="377" y="220" width="6" height="34" fill="#8a6a50" />
          <rect x="232" y="232" width="40" height="6" rx="2" fill="#b08968" /><rect x="236" y="238" width="4" height="12" fill="#b08968" /><rect x="264" y="238" width="4" height="12" fill="#b08968" />
        </g>
      )}
      {/* Level 1: the home yard */}
      <rect x="10" y="190" width="80" height="62" fill="#efe3d3" />
      <path d="M2 194 l 48 -34 l 48 34z" fill="#d9b8a0" />
      <rect x="40" y="220" width="18" height="32" fill="#c9a27e" />
      <path d="M0 248 C 120 236, 260 240, 400 246 L 400 640 L 0 640 Z" fill="url(#grass)" />
      <g stroke="#e3d5c0" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={104 + i * 14} y1="226" x2={104 + i * 14} y2="250" />)}
        <line x1="100" y1="234" x2="222" y2="234" />
      </g>
      {/* Level 2: the path and gate */}
      {stage >= 1 && (
        <g>
          <path d="M200 640 C 210 480, 260 330, 300 250" stroke="#ebdcc3" strokeWidth="34" fill="none" strokeLinecap="round" />
          <rect x="276" y="214" width="6" height="40" fill="#b89a7a" /><rect x="318" y="214" width="6" height="40" fill="#b89a7a" />
          <path d="M276 220 h48" stroke="#b89a7a" strokeWidth="4" />
        </g>
      )}
      {stage >= 2 && <ellipse cx="80" cy="600" rx="60" ry="14" fill="#bcd5e6" />}
      {rain && (
        <g stroke="#a7bdd2" strokeWidth="2.5" strokeLinecap="round">
          {Array.from({ length: 40 }, (_, i) => (
            <line key={i} x1={(i * 53) % 400} y1={100 + ((i * 97) % 520)} x2={(i * 53) % 400 - 5} y2={114 + ((i * 97) % 520)} />
          ))}
        </g>
      )}
    </svg>
  )
}

export function statusText(s: ActivityStatus | undefined): string {
  if (s === 'independent') return 'Bloomed today'
  if (s === 'assisted') return 'Watered with help'
  if (s === 'not_done') return 'Resting today'
  return 'Tap to care'
}

export function GardenScene({
  activities,
  today,
  best,
  stage,
  rain,
  focusId,
  onOpen,
}: {
  activities: ActivityDef[]
  today: Partial<Record<string, ActivityStatus>>
  best: Record<string, number>
  stage: number
  rain: boolean
  focusId?: string | null
  onOpen: (id: string) => void
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  useEffect(() => {
    if (focusId) refs.current[focusId]?.focus()
  }, [focusId])

  return (
    <section aria-labelledby="garden-heading" className="relative overflow-hidden rounded-3xl ring-1 ring-line">
      <Backdrop stage={stage} rain={rain} />
      <div className="relative p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="garden-heading" className="whitespace-nowrap rounded-full bg-white/85 px-3 py-0.5 text-lg font-semibold">
            My garden
          </h2>
          <p className="whitespace-nowrap rounded-full bg-white/85 px-3 py-0.5 text-sm text-muted">
            Level {stage + 1}: {AREAS[stage]}
          </p>
        </div>
        {rain && <p className="mt-2 inline-block rounded-full bg-white/85 px-3 py-0.5 text-sm">Rain day: rest is watering every plant</p>}
        <ul className="mt-16 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
          {activities.map((a, i) => {
            const sp = speciesFor(a, i)
            const pts = best[a.id] ?? 0
            const lvl = levelOf(pts)
            const s = today[a.id]
            return (
              <li key={a.id}>
                <button
                  ref={(el) => {
                    refs.current[a.id] = el
                  }}
                  type="button"
                  onClick={() => onOpen(a.id)}
                  aria-label={`${a.name}${a.goalStep ? `, goal step ${a.goalStep}` : ''}. ${sp.name}, ${LEVELS[lvl].name}. Today: ${statusText(s).toLowerCase()}.`}
                  className="group flex w-full flex-col items-center rounded-2xl p-1 pb-2 text-center hover:bg-white/30"
                >
                  <PlantArt species={sp} level={lvl} today={s} />
                  <span className="rounded-full bg-white/90 px-3 py-0.5 text-sm font-semibold leading-tight shadow-sm">
                    {a.goalStep && <span aria-hidden="true">⚑ </span>}
                    {a.name}
                  </span>
                  <span className={`mt-1 rounded-full px-2 text-xs ${s ? 'bg-leaf-700 font-medium text-white' : 'bg-white/70 text-muted'}`}>{statusText(s)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
