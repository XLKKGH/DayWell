import { useEffect, useId, useMemo, useState } from 'react'
import { ACTIVITIES, STATUS_LABEL } from '../data/activities'
import { todayKey } from '../data/dates'
import { useStore } from '../data/store'
import type { ActivityStatus, DayRecord } from '../data/types'
import { useAnnounce } from './Announcer'
import { Card } from './Card'
import { CheckIcon, DashIcon, HandIcon, MoonIcon } from './Icons'

const OPTIONS: { value: ActivityStatus; Icon: typeof CheckIcon; selected: string }[] = [
  { value: 'independent', Icon: CheckIcon, selected: 'bg-sage-100 text-sage-700 ring-2 ring-sage-700' },
  { value: 'assisted', Icon: HandIcon, selected: 'bg-sky-100 text-sky-700 ring-2 ring-sky-700' },
  { value: 'not_done', Icon: DashIcon, selected: 'bg-lavender-100 text-lavender-700 ring-2 ring-lavender-700' },
]

type Draft = Pick<DayRecord, 'restDay' | 'activities'>

function sameDraft(a: Draft, b: Draft) {
  if (a.restDay !== b.restDay) return false
  return ACTIVITIES.every((act) => a.activities[act.id] === b.activities[act.id])
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function ActivityRecorder() {
  const { data, saveDay } = useStore()
  const announce = useAnnounce()
  const date = todayKey()
  const saved = data.days[date]
  const savedDraft: Draft = useMemo(
    () => ({ restDay: saved?.restDay ?? false, activities: saved?.activities ?? {} }),
    [saved],
  )
  const [draft, setDraft] = useState<Draft>(savedDraft)
  const headingId = useId()

  // When stored data changes (e.g. demo reset), reload the form.
  useEffect(() => setDraft(savedDraft), [savedDraft])

  const dirty = !sameDraft(draft, savedDraft)
  const answered = ACTIVITIES.filter((a) => draft.activities[a.id]).length

  function setStatus(id: (typeof ACTIVITIES)[number]['id'], status: ActivityStatus | undefined) {
    setDraft((d) => {
      const activities = { ...d.activities }
      if (status) activities[id] = status
      else delete activities[id]
      return { ...d, activities }
    })
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    saveDay({ date, ...draft, savedAt: new Date().toISOString() })
    const parts = [saved ? "Today's record updated." : "Today's record saved."]
    if (draft.restDay) parts.push('Rest day noted. Rest is part of recovery.')
    else parts.push(`${answered} of ${ACTIVITIES.length} activities recorded.`)
    announce(parts.join(' '))
  }

  return (
    <Card labelledBy={headingId}>
      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <h2 id={headingId} className="font-serif text-2xl font-semibold">
            Today's activities
          </h2>
          <p className="mt-1 text-muted">What were you able to do today? Doing it with help counts too.</p>
        </div>

        <label className="flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl bg-lavender-50 p-4">
          <input
            type="checkbox"
            checked={draft.restDay}
            onChange={(e) => setDraft((d) => ({ ...d, restDay: e.target.checked }))}
            className="size-6 shrink-0 accent-lavender-700"
          />
          <span className="flex-1">
            <span className="flex items-center gap-2 font-semibold">
              <MoonIcon /> Today is a rest day
            </span>
            <span className="block text-sm text-muted">Rest is part of recovery. You can still note anything you did.</span>
          </span>
        </label>

        <div className="space-y-4">
          {ACTIVITIES.map((act) => {
            const current = draft.activities[act.id]
            return (
              <fieldset key={act.id} className="rounded-2xl border border-lavender-100 p-4">
                <legend className="px-1 text-lg font-semibold">{act.name}</legend>
                <p className="-mt-1 mb-3 text-sm text-muted">{act.hint}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {OPTIONS.map(({ value, Icon, selected }) => {
                    const checked = current === value
                    return (
                      <label
                        key={value}
                        className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-medium has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lavender-700 ${
                          checked ? selected : 'bg-white text-ink ring-1 ring-lavender-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${date}-${act.id}`}
                          value={value}
                          checked={checked}
                          onChange={() => setStatus(act.id, value)}
                          className="sr-only"
                        />
                        <Icon />
                        <span>{STATUS_LABEL[value]}</span>
                      </label>
                    )
                  })}
                </div>
                {current && (
                  <button
                    type="button"
                    onClick={() => setStatus(act.id, undefined)}
                    className="mt-2 min-h-11 rounded-lg px-2 text-sm text-muted underline underline-offset-2"
                  >
                    Clear answer<span className="sr-only"> for {act.name}</span>
                  </button>
                )}
              </fieldset>
            )
          })}
        </div>

        <div className="space-y-2">
          <button
            type="submit"
            disabled={!dirty}
            className="min-h-14 w-full rounded-2xl bg-lavender-700 px-5 text-lg font-semibold text-white disabled:bg-lavender-200 disabled:text-muted"
          >
            {saved ? "Update today's record" : "Save today's record"}
          </button>
          <p className="text-center text-sm text-muted">
            {dirty
              ? 'You have changes that are not saved yet.'
              : saved
                ? `Saved at ${timeLabel(saved.savedAt)}. You can change it any time today.`
                : 'Nothing saved for today yet.'}
          </p>
        </div>
      </form>
    </Card>
  )
}
