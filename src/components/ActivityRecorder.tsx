import { useEffect, useMemo, useState } from 'react'
import { ACTIVITIES, STATUS_LABEL } from '../data/activities'
import { todayKey } from '../data/dates'
import { growthSentence, plantStages } from '../data/garden'
import { useStore } from '../data/store'
import type { ActivityStatus, DayRecord } from '../data/types'
import { useAnnounce } from './Announcer'
import { Segmented } from './Segmented'

type Draft = Pick<DayRecord, 'restDay' | 'activities'>
const OPTIONS = (['independent', 'assisted', 'not_done'] as ActivityStatus[]).map((v) => ({ value: v, label: STATUS_LABEL[v] }))

function sameDraft(a: Draft, b: Draft) {
  return a.restDay === b.restDay && ACTIVITIES.every((x) => a.activities[x.id] === b.activities[x.id])
}

export function ActivityRecorder({ onGardenChange }: { onGardenChange?: (msg: string) => void }) {
  const { data, saveDay } = useStore()
  const announce = useAnnounce()
  const date = todayKey()
  const saved = data.days[date]
  const savedDraft: Draft = useMemo(() => ({ restDay: saved?.restDay ?? false, activities: saved?.activities ?? {} }), [saved])
  const [draft, setDraft] = useState<Draft>(savedDraft)
  const [pendingGrowth, setPendingGrowth] = useState<number[] | null>(null)

  useEffect(() => setDraft(savedDraft), [savedDraft])

  // After saving, compare garden before/after and announce growth in one sentence.
  useEffect(() => {
    if (!pendingGrowth) return
    const sentence = growthSentence(pendingGrowth, plantStages(data.gardenBest))
    setPendingGrowth(null)
    if (sentence) onGardenChange?.(sentence)
  }, [data.gardenBest, pendingGrowth, onGardenChange])

  const dirty = !sameDraft(draft, savedDraft)
  const answered = ACTIVITIES.filter((a) => draft.activities[a.id]).length

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const before = plantStages(data.gardenBest)
    saveDay({ date, ...draft, savedAt: new Date().toISOString() })
    setPendingGrowth(before)
    const msg = [saved ? 'Activities updated.' : 'Activities saved.']
    msg.push(draft.restDay ? 'Rest day noted. Rest is part of recovery.' : `${answered} of ${ACTIVITIES.length} recorded.`)
    announce(msg.join(' '))
  }

  return (
    <section aria-labelledby="today-heading">
      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <h2 id="today-heading" className="text-xl font-semibold">
            What were you able to do today?
          </h2>
          <p className="mt-1 text-muted">There is no right or wrong answer. Doing it with help counts.</p>
        </div>

        {ACTIVITIES.map((act) => (
          <Segmented
            key={act.id}
            name={`${date}-${act.id}`}
            legend={act.name}
            options={OPTIONS}
            value={draft.activities[act.id]}
            onChange={(v) => setDraft((d) => ({ ...d, activities: { ...d.activities, [act.id]: v } }))}
          />
        ))}

        <label className="flex min-h-12 cursor-pointer items-center gap-3 text-lg">
          <input
            type="checkbox"
            checked={draft.restDay}
            onChange={(e) => setDraft((d) => ({ ...d, restDay: e.target.checked }))}
            className="size-6 accent-leaf-700"
          />
          Today is a rest day.
        </label>

        <div>
          <button
            type="submit"
            disabled={!dirty}
            className="min-h-14 w-full rounded-full bg-ink text-lg font-medium text-white disabled:bg-soft disabled:text-muted"
          >
            {saved ? 'Update activities' : 'Save activities'}
          </button>
          <p className="mt-2 text-center text-sm text-muted">
            {dirty ? 'You have unsaved changes.' : saved ? 'Saved. You can change it any time today.' : 'Nothing saved for today yet.'}
          </p>
        </div>
      </form>
    </section>
  )
}
