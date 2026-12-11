import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDictation } from './useSpeech'
import { SCALES, levelLabel, painWords } from '../data/checkin'
import { todayKey } from '../data/dates'
import { useStore } from '../data/store'
import type { CheckIn, Level } from '../data/types'
import { useAnnounce } from './Announcer'
import { Segmented } from './Segmented'

type Draft = Omit<CheckIn, 'date' | 'savedAt' | 'simulated'>
const FIELDS = ['pain', 'sleep', 'fatigue', 'mood', 'reflection'] as const
const EXTRA = ['location', 'triggers', 'questions'] as const
const SENSATIONS = ['Aching', 'Burning', 'Stabbing', 'Tingling', 'Numb', 'Throbbing']

function clean(d: Draft): Draft {
  const out: Draft = {}
  if (d.pain !== undefined) out.pain = d.pain
  if (d.sleep !== undefined) out.sleep = d.sleep
  if (d.fatigue !== undefined) out.fatigue = d.fatigue
  if (d.mood !== undefined) out.mood = d.mood
  const r = d.reflection?.trim()
  if (r) out.reflection = r
  for (const k of EXTRA) {
    const v = d[k]?.trim()
    if (v) out[k] = v
  }
  if (d.sensations?.length) out.sensations = [...d.sensations]
  return out
}

function summary(c: Draft): string {
  const bits: string[] = []
  if (c.pain !== undefined) bits.push(`Pain ${c.pain}/10`)
  for (const s of SCALES) {
    const l = levelLabel(s.key, c[s.key])
    if (l) bits.push(`${s.key === 'sleep' ? 'Sleep' : s.label} ${l.toLowerCase()}`)
  }
  return bits.length ? bits.join(' · ') : 'Only a note saved'
}

export function CheckInCard() {
  const { data, saveCheckIn } = useStore()
  const announce = useAnnounce()
  const date = todayKey()
  const saved = data.checkins[date]
  const savedDraft = useMemo(() => (saved ? clean(saved) : {}), [saved])
  const [draft, setDraft] = useState<Draft>(savedDraft)
  const [open, setOpen] = useState(false)
  const openBtn = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  // Keep keyboard and screen reader focus in a sensible place when expanding/collapsing.
  useEffect(() => {
    if (open) document.getElementById('pain')?.focus()
    else if (wasOpen.current) openBtn.current?.focus()
    wasOpen.current = open
  }, [open])

  useEffect(() => setDraft(savedDraft), [savedDraft])

  const cd = clean(draft)
  const dirty =
    [...FIELDS, ...EXTRA].some((f) => cd[f] !== savedDraft[f]) ||
    (cd.sensations ?? []).join() !== (savedDraft.sensations ?? []).join()
  const [showMore, setShowMore] = useState(false)
  const onSpoken = useCallback(
    (text: string) => setDraft((d) => ({ ...d, reflection: d.reflection ? `${d.reflection.trimEnd()} ${text}` : text })),
    [],
  )
  const dictation = useDictation(onSpoken)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const c = clean(draft)
    saveCheckIn({ ...c, date, savedAt: new Date().toISOString() })
    const n = FIELDS.filter((f) => c[f] !== undefined).length
    announce(`Check-in saved. ${n} of ${FIELDS.length} answered. Skipped questions stay blank.`)
    dictation.stop()
    setOpen(false)
  }

  return (
    <section aria-labelledby="checkin-heading" className="rounded-3xl border border-line bg-white p-5">
      <h2 id="checkin-heading" className="text-xl font-semibold">
        A moment to check in
      </h2>
      <p className="mt-1 text-muted">
        {saved && !open ? `Today: ${summary(savedDraft)}.` : 'How have you been feeling today? Skip anything you like.'}
      </p>

      {!open ? (
        <button
          ref={openBtn}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          className="mt-4 min-h-12 w-full rounded-full border border-[#c9c9cf] text-lg font-medium"
        >
          {saved ? 'Edit check-in' : 'Start check-in'}
        </button>
      ) : (
        <form onSubmit={handleSave} className="mt-4 space-y-5">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="pain" className="text-lg font-medium">
                Overall pain
              </label>
              <span className="text-xl font-semibold text-muted" aria-hidden="true">
                {draft.pain === undefined ? '–' : draft.pain}/10
              </span>
            </div>
            <input
              id="pain"
              type="range"
              min={0}
              max={10}
              step={1}
              value={draft.pain ?? 5}
              aria-valuetext={draft.pain === undefined ? 'Not answered' : `${draft.pain} out of 10, ${painWords(draft.pain)}`}
              onChange={(e) => set('pain', Number(e.target.value))}
              onClick={(e) => set('pain', Number((e.target as HTMLInputElement).value))}
              className={`pain mt-1 ${draft.pain === undefined ? 'unset' : ''}`}
            />
            <div className="flex justify-between text-sm text-muted" aria-hidden="true">
              <span>No pain</span>
              <span>Worst imaginable</span>
            </div>
            {draft.pain !== undefined && (
              <button type="button" onClick={() => set('pain', undefined)} className="mt-1 min-h-11 text-sm text-muted underline">
                Clear pain score
              </button>
            )}
          </div>

          {SCALES.map((s) => (
            <Segmented
              key={s.key}
              name={`${date}-${s.key}`}
              legend={s.label}
              variant="soft"
              options={s.options.map((label, i) => ({ value: (i + 1) as Level, label }))}
              value={draft[s.key]}
              onChange={(v) => set(s.key, v)}
            />
          ))}

          <div>
            <label htmlFor="reflection" className="text-muted">
              Anything you'd like to note today? (Optional)
            </label>
            <textarea
              id="reflection"
              rows={3}
              placeholder="Today I noticed..."
              value={draft.reflection ?? ''}
              onChange={(e) => set('reflection', e.target.value)}
              className="mt-2 w-full rounded-xl border border-[#c9c9cf] p-3"
            />
            {dictation.supported ? (
              <button
                type="button"
                aria-pressed={dictation.listening}
                onClick={dictation.listening ? dictation.stop : dictation.start}
                className={`mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border text-lg ${dictation.listening ? 'border-leaf-700 bg-leaf-50 font-semibold text-leaf-800' : 'border-[#c9c9cf]'}`}
              >
                <span aria-hidden="true">{dictation.listening ? '■' : '🎙'}</span>
                {dictation.listening ? 'Stop voice input' : 'Speak instead of typing'}
              </button>
            ) : (
              <p className="mt-2 text-sm text-muted">Voice input isn't available in this browser. You can use your keyboard's dictation key.</p>
            )}
            <p role="status" className="mt-1 text-sm text-muted">
              {dictation.listening ? 'Listening… your words will appear in the note.' : dictation.error ?? ''}
            </p>
          </div>

          <div className="rounded-2xl border border-line">
            <button
              type="button"
              aria-expanded={showMore}
              onClick={() => setShowMore((v) => !v)}
              className="flex min-h-12 w-full items-center justify-between px-4 text-left"
            >
              <span>More details (optional)</span>
              <span aria-hidden="true">{showMore ? '−' : '+'}</span>
            </button>
            {showMore && (
              <div className="space-y-4 px-4 pb-4">
                <fieldset>
                  <legend className="mb-2 font-medium">How does it feel?</legend>
                  <div className="flex flex-wrap gap-2">
                    {SENSATIONS.map((sn) => {
                      const on = draft.sensations?.includes(sn) ?? false
                      return (
                        <label key={sn} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-blue-700 ${on ? 'border-ink bg-soft font-semibold' : 'border-[#c9c9cf]'}`}>
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={on}
                            onChange={() =>
                              set('sensations', on ? draft.sensations!.filter((x) => x !== sn) : [...(draft.sensations ?? []), sn])
                            }
                          />
                          {on && <span aria-hidden="true">✓</span>}
                          {sn}
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="location" className="font-medium">Where?</label>
                  <input id="location" value={draft.location ?? ''} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Lower back" className="mt-1 min-h-12 w-full rounded-xl border border-[#c9c9cf] px-3" />
                </div>
                <div>
                  <label htmlFor="triggers" className="font-medium">Anything that made it better or worse?</label>
                  <input id="triggers" value={draft.triggers ?? ''} onChange={(e) => set('triggers', e.target.value)} placeholder="e.g. Long car ride, warm shower" className="mt-1 min-h-12 w-full rounded-xl border border-[#c9c9cf] px-3" />
                </div>
                <div>
                  <label htmlFor="questions" className="font-medium">A question for my care team</label>
                  <input id="questions" value={draft.questions ?? ''} onChange={(e) => set('questions', e.target.value)} placeholder="It will appear in your care visit summary" className="mt-1 min-h-12 w-full rounded-xl border border-[#c9c9cf] px-3" />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => { dictation.stop(); setDraft(savedDraft); setOpen(false) }} className="min-h-14 rounded-full border border-[#c9c9cf] px-6 text-lg">
              Cancel
            </button>
            <button type="submit" disabled={!dirty} className="min-h-14 flex-1 rounded-full bg-ink text-lg font-medium text-white disabled:bg-soft disabled:text-muted">
              Save check-in
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
