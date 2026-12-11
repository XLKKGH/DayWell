import { useEffect, useRef } from 'react'
import { REASON_LABEL } from '../data/activities'
import { LEVELS, levelOf, nextLevelIn, speciesFor } from '../data/garden'
import type { ActivityDef, ActivityStatus, NotDoneReason } from '../data/types'
import { PlantArt } from './PlantArt'

const CHOICES: { value: ActivityStatus; label: string; effect: string; icon: string }[] = [
  { value: 'independent', label: 'On my own', effect: 'Full watering. It blooms!', icon: '🌸' },
  { value: 'assisted', label: 'With help', effect: 'Help counts. It grows a little.', icon: '🌱' },
  { value: 'not_done', label: 'Not today', effect: 'It waits for you. Plants never wilt here.', icon: '🌙' },
]

export function PlantSheet({
  activity,
  index,
  variety,
  points,
  status,
  reason,
  onChoose,
  onReason,
  onRemove,
  onClose,
}: {
  activity: ActivityDef | null
  index: number
  variety?: { name: string; petal?: string }
  points: number
  status?: ActivityStatus
  reason?: NotDoneReason
  onChoose: (s: ActivityStatus) => void
  onReason: (r: NotDoneReason | undefined) => void
  onRemove: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (activity && !d.open) d.showModal()
    if (!activity && d.open) d.close()
  }, [activity])

  if (!activity) return <dialog ref={ref} />
  const sp = speciesFor(activity, index, variety)
  const lvl = levelOf(points)
  const more = nextLevelIn(points)

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="sheet-title"
      className="mx-auto mt-auto mb-0 w-full max-w-xl rounded-t-3xl bg-white p-0 backdrop:bg-black/30"
    >
      <div className="p-5 pb-8">
        <div className="flex items-start gap-3">
          <div className="w-24 shrink-0">
            <PlantArt species={sp} level={lvl} today={status} />
          </div>
          <div className="flex-1">
            <h2 id="sheet-title" className="text-xl font-semibold">
              {activity.name}
            </h2>
            <p className="text-muted">
              {sp.name} · {LEVELS[lvl].name}
            </p>
            <p className="text-sm text-muted">
              {more === undefined ? 'Fully grown. Keep enjoying it.' : `${more} more ${more === 1 ? 'drop' : 'drops'} until it grows.`}
            </p>
            {activity.goalStep && <p className="mt-1 text-sm font-medium text-leaf-800">⚑ Goal step {activity.goalStep}</p>}
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-2 text-lg font-medium">How did it go today?</legend>
          <div className="space-y-2">
            {CHOICES.map((c) => {
              const on = status === c.value
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChoose(c.value)}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border px-4 text-left ${
                    on ? (c.value === 'not_done' ? 'border-ink bg-soft' : 'border-leaf-700 bg-leaf-50') : 'border-[#c9c9cf] bg-white'
                  }`}
                >
                  <span aria-hidden="true" className="text-2xl">{c.icon}</span>
                  <span className="flex-1">
                    <span className="block text-lg font-semibold">{c.label}</span>
                    <span className="block text-sm text-muted">{c.effect}</span>
                  </span>
                  {on && <span aria-hidden="true" className="text-lg">✓</span>}
                </button>
              )
            })}
          </div>
        </fieldset>

        {status === 'not_done' && (
          <fieldset className="mt-4">
            <legend className="mb-2 text-muted">Want to say why? (optional)</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(REASON_LABEL) as NotDoneReason[]).map((r) => {
                const on = reason === r
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onReason(on ? undefined : r)}
                    className={`min-h-11 rounded-full border px-4 ${on ? 'border-ink bg-soft font-semibold' : 'border-[#c9c9cf]'}`}
                  >
                    {on && <span aria-hidden="true">✓ </span>}
                    {REASON_LABEL[r]}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="min-h-14 flex-1 rounded-full bg-ink text-lg font-medium text-white">
            Back to garden
          </button>
        </div>
        {activity.custom && (
          <button type="button" onClick={onRemove} className="mt-3 min-h-11 w-full text-sm text-muted underline">
            Remove this plant
          </button>
        )}
      </div>
    </dialog>
  )
}
