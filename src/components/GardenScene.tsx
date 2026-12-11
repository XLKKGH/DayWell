import { useEffect, useRef } from 'react'
import { COLLECTION } from '../data/collection'
import { LEVELS, levelOf, speciesFor } from '../data/garden'
import { GARDEN_CHAPTERS } from '../data/journey'
import type { ActivityDef, ActivityStatus } from '../data/types'
import { PlantArt } from './PlantArt'

export const AREAS = ['Home yard', 'Path outside', 'The park']

function Backdrop({ stage, rain, has }: { stage: number; rain: boolean; has: (id: string) => boolean }) {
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
      {/* Collected decorations */}
      {has('pond') && (
        <g>
          <ellipse cx="200" cy="616" rx="80" ry="16" fill="#b9d6e8" />
          <circle cx="172" cy="612" r="6" fill="#9cc58a" /><circle cx="226" cy="618" r="5" fill="#f2b8c6" />
        </g>
      )}
      {has('watering-can') && (
        <g transform="translate(96 252)">
          <rect x="0" y="0" width="20" height="14" rx="3" fill="#7aa6c2" />
          <path d="M20 4 l 12 -8" stroke="#7aa6c2" strokeWidth="3" strokeLinecap="round" />
          <path d="M4 0 q 6 -10 12 0" stroke="#5f8aa6" strokeWidth="2" fill="none" />
        </g>
      )}
      {has('bench') && (
        <g transform="translate(150 250)">
          <rect x="0" y="0" width="46" height="6" rx="2" fill="#c08a5b" />
          <rect x="0" y="-10" width="46" height="5" rx="2" fill="#c08a5b" />
          <rect x="4" y="6" width="4" height="10" fill="#9b6b44" /><rect x="38" y="6" width="4" height="10" fill="#9b6b44" />
        </g>
      )}
      {has('bird-bath') && (
        <g transform="translate(232 238)">
          <ellipse cx="12" cy="0" rx="16" ry="5" fill="#cfd8de" />
          <rect x="9" y="0" width="6" height="22" fill="#b8c2c9" />
          <path d="M6 -6 q 4 -6 8 0" fill="#7a6a5a" />
        </g>
      )}
      {has('bee-house') && (
        <g transform="translate(18 258)">
          <rect x="0" y="0" width="22" height="20" rx="3" fill="#e6b65c" />
          <path d="M-2 0 l 13 -9 l 13 9z" fill="#b5803a" />
          <circle cx="11" cy="10" r="3" fill="#6b4a1f" />
          <circle cx="32" cy="2" r="2.5" fill="#f2c94c" />
        </g>
      )}
      {has('lantern') && (
        <g transform="translate(372 236)">
          <rect x="2" y="0" width="3" height="34" fill="#6b5a4a" />
          <rect x="-3" y="-12" width="13" height="14" rx="3" fill="#f6d77c" />
          {!rain && <circle cx="3.5" cy="-5" r="12" fill="#f6d77c" opacity="0.25" />}
        </g>
      )}
      {has('butterfly') && !rain && (
        <g>
          <g transform="translate(170 120)"><ellipse cx="-5" cy="0" rx="6" ry="8" fill="#c9b3e6" /><ellipse cx="5" cy="0" rx="6" ry="8" fill="#c9b3e6" /><rect x="-1" y="-6" width="2" height="12" fill="#5b4b6b" /></g>
          <g transform="translate(250 160) scale(0.8)"><ellipse cx="-5" cy="0" rx="6" ry="8" fill="#f2c4a6" /><ellipse cx="5" cy="0" rx="6" ry="8" fill="#f2c4a6" /><rect x="-1" y="-6" width="2" height="12" fill="#6b4b3b" /></g>
        </g>
      )}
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
  gardenChapter,
  rain,
  focusId,
  unlocked,
  onOpen,
}: {
  activities: ActivityDef[]
  today: Partial<Record<string, ActivityStatus>>
  best: Record<string, number>
  stage: number
  gardenChapter: number
  rain: boolean
  focusId?: string | null
  unlocked: Record<string, string>
  onOpen: (id: string) => void
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  useEffect(() => {
    if (focusId) refs.current[focusId]?.focus()
  }, [focusId])

  const additionalAreas = GARDEN_CHAPTERS.slice(1, gardenChapter + 1)
  const expansionIds = new Set(additionalAreas.flatMap((area) => area.tasks.map((task) => task.id)))
  const tiles = activities.map((a, i) => {
    const variety = COLLECTION.find((c) => c.plantId === a.id && unlocked[c.id])
    const sp = speciesFor(a, i, variety)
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
  })

  return (
    <section aria-labelledby="garden-heading" className="overflow-hidden rounded-3xl ring-1 ring-line">
      <div className="relative">
        <Backdrop stage={stage} rain={rain} has={(id) => !!unlocked[id]} />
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
            {tiles.filter((_, index) => !expansionIds.has(activities[index].id))}
          </ul>
        </div>
      </div>
      {additionalAreas.map((area, index) => (
        <section key={area.name} aria-labelledby={`garden-area-${index}`} className="border-t border-white/75 bg-leaf-100 p-4">
          <h3 id={`garden-area-${index}`} className="inline-block rounded-full bg-white/85 px-3 py-0.5 text-lg font-semibold">
            <span aria-hidden="true">{area.icon} </span>{area.name}
          </h3>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
            {tiles.filter((_, tileIndex) => area.tasks.some((task) => task.id === activities[tileIndex].id))}
          </ul>
        </section>
      ))}
    </section>
  )
}
