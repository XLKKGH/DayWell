import { useEffect, useRef, useState, type Ref } from 'react'
import { useAnnounce } from '../components/Announcer'
import { CheckInCard } from '../components/CheckInCard'
import { AREAS, GardenScene } from '../components/GardenScene'
import { Companion } from '../components/Hedgehog'
import { PageTitle } from '../components/Page'
import { PlantSheet } from '../components/PlantSheet'
import { ResetDemo } from '../components/ResetDemo'
import { didPhrase, getActivities } from '../data/activities'
import { formatLong, todayKey } from '../data/dates'
import { LEVELS, levelOf, plantPoints, speciesFor } from '../data/garden'
import { thisWeek } from '../data/stats'
import { useStore } from '../data/store'
import type { ActivityStatus, DayRecord, NotDoneReason } from '../data/types'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export function HomeScreen({
  headingRef,
  onOpenGoals,
  onOpenHealing,
}: {
  headingRef: Ref<HTMLHeadingElement>
  onOpenGoals: () => void
  onOpenHealing: () => void
}) {
  const { data, saveDay, addActivity, removeActivity } = useStore()
  const announce = useAnnounce()
  const date = todayKey()
  const list = getActivities(data)
  const rec = data.days[date]
  const today = rec?.activities ?? {}
  const answered = list.filter((a) => today[a.id]).length
  const allDone = answered === list.length || !!rec?.restDay
  const week = thisWeek(data)
  const stage = data.goal.currentStage

  const [openId, setOpenId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [line, setLine] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const addRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (adding) addRef.current?.focus()
  }, [adding])

  const defaultLine = rec?.restDay
    ? "It's a rain day. Rest waters every plant, so the whole garden is happy."
    : answered === 0
      ? `Hi Alex! Which plant shall we care for first today?`
      : allDone
        ? "Every plant has been cared for today. The Healing Space is open for you."
        : `We've cared for ${answered} of ${list.length} plants today. Lovely.`

  function speak(text: string) {
    setLine(text)
    announce(`Pip says: ${text}`)
  }

  function baseRecord(): DayRecord {
    return {
      date,
      restDay: rec?.restDay ?? false,
      activities: { ...(rec?.activities ?? {}) },
      notDoneReasons: { ...(rec?.notDoneReasons ?? {}) },
      flare: rec?.flare,
      savedAt: new Date().toISOString(),
    }
  }

  function choose(id: string, status: ActivityStatus) {
    const idx = list.findIndex((a) => a.id === id)
    const act = list[idx]
    const sp = speciesFor(act, idx)
    const record = baseRecord()
    record.activities[id] = status
    if (status !== 'not_done') delete record.notDoneReasons![id]
    const beforeLvl = levelOf(data.plantBest[id] ?? 0)
    const afterPts = Math.max(data.plantBest[id] ?? 0, plantPoints({ days: { ...data.days, [date]: record } }, id))
    const afterLvl = levelOf(afterPts)
    saveDay(record)

    const grew = afterLvl > beforeLvl ? ` It grew into ${afterLvl >= 4 ? 'a flower' : `a ${LEVELS[afterLvl].name}`}!` : ''
    if (status === 'independent') speak(`You ${didPhrase(act)} on your own! The ${sp.name.toLowerCase()} is blooming.${grew}`)
    else if (status === 'assisted') speak(`Help counts! The ${sp.name.toLowerCase()} grew a little.${grew}`)
    else speak(`That's okay. The ${sp.name.toLowerCase()} will wait for you. Plants never wilt here.`)

    if (status !== 'not_done') close(id)
  }

  function setReason(id: string, r: NotDoneReason | undefined) {
    const record = baseRecord()
    if (r) record.notDoneReasons![id] = r
    else delete record.notDoneReasons![id]
    saveDay(record)
  }

  function close(id = openId) {
    setOpenId(null)
    setFocusId(null)
    window.setTimeout(() => setFocusId(id), 0)
  }

  function toggleRain() {
    const record = baseRecord()
    record.restDay = !record.restDay
    saveDay(record)
    speak(
      record.restDay
        ? 'A rain day! Rest waters every plant. Rest counts too.'
        : 'The rain has stopped. Come care for a plant whenever you like.',
    )
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    const def = addActivity(name)
    setNewName('')
    setAdding(false)
    speak(`I planted a new seed for "${name}". Let's grow it together.`)
    window.setTimeout(() => setFocusId(def.id), 0)
  }

  const openIdx = list.findIndex((a) => a.id === openId)
  const openAct = openIdx >= 0 ? list[openIdx] : null

  return (
    <div className="space-y-5">
      <PageTitle ref={headingRef} eyebrow={formatLong(todayKey())} title={`${greeting()}, Alex`} />

      <Companion line={line ?? defaultLine} />

      <GardenScene
        activities={list}
        today={today}
        best={data.plantBest}
        stage={stage}
        rain={!!rec?.restDay}
        focusId={focusId}
        onOpen={setOpenId}
      />

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={!!rec?.restDay}
          onClick={toggleRain}
          className={`min-h-14 rounded-2xl border px-3 text-left ${rec?.restDay ? 'border-[#7fa2c4] bg-rest font-semibold' : 'border-line bg-white'}`}
        >
          <span aria-hidden="true">🌧 </span>
          {rec?.restDay ? 'Rain day is on' : 'Make it a rain day'}
          <span className="block text-sm font-normal text-muted">Rest counts</span>
        </button>
        <button type="button" onClick={() => setAdding((v) => !v)} aria-expanded={adding} className="min-h-14 rounded-2xl border border-line bg-white px-3 text-left">
          <span aria-hidden="true">🌱 </span>Plant a new seed
          <span className="block text-sm text-muted">Add my own activity</span>
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-line bg-white p-4">
          <label htmlFor="new-activity" className="block text-lg font-medium">What small thing would you like to grow?</label>
          <input
            ref={addRef}
            id="new-activity"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Climb the stairs"
            maxLength={40}
            className="min-h-12 w-full rounded-xl border border-[#c9c9cf] px-3"
          />
          <div className="flex gap-3">
            <button type="submit" disabled={!newName.trim()} className="min-h-12 flex-1 rounded-full bg-ink font-medium text-white disabled:bg-soft disabled:text-muted">
              Plant it
            </button>
            <button type="button" onClick={() => { setAdding(false); setNewName('') }} className="min-h-12 flex-1 rounded-full border border-[#c9c9cf]">
              Cancel
            </button>
          </div>
        </form>
      )}

      <section aria-labelledby="week-heading" className="rounded-3xl border border-line bg-white p-5">
        <h2 id="week-heading" className="text-lg font-semibold">This week's bouquet</h2>
        <p className="mt-1">
          <span aria-hidden="true">🌸 </span>
          {week.onOwn} blooms on my own · <span aria-hidden="true">🌱 </span>
          {week.done - week.onOwn} with help · <span aria-hidden="true">🌧 </span>
          {week.rest} rain {week.rest === 1 ? 'day' : 'days'}
        </p>
        <p className="text-sm text-muted">Counted for this week only. Nothing resets if you miss a day.</p>
      </section>

      <button
        type="button"
        onClick={onOpenGoals}
        className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left"
      >
        <span>
          <span className="block text-sm text-muted">
            Goal map · Level {stage + 1} of {data.goal.stages.length}: {AREAS[stage]}
            {data.goal.paused ? ' · Paused' : ''}
          </span>
          <span className="block font-medium">{data.goal.title}</span>
        </span>
        <span aria-hidden="true" className="text-xl text-muted">›</span>
      </button>

      {allDone && (
        <section aria-labelledby="reward-heading" className="rounded-3xl bg-leaf-50 p-5">
          <h2 id="reward-heading" className="text-lg font-semibold">Today's reward is ready</h2>
          <p className="mt-1">You've finished today's garden. A short breathing break is waiting for you.</p>
          <button type="button" onClick={onOpenHealing} className="mt-3 min-h-12 w-full rounded-full bg-ink font-medium text-white">
            Visit the Healing Space
          </button>
        </section>
      )}

      <CheckInCard />

      <p className="text-center text-sm text-muted">
        DayWell keeps a record and does not give medical advice. If you notice new or severe symptoms, contact your doctor.
      </p>
      <div className="text-center">
        <ResetDemo />
      </div>

      <PlantSheet
        activity={openAct}
        index={openIdx}
        points={openAct ? data.plantBest[openAct.id] ?? 0 : 0}
        status={openAct ? today[openAct.id] : undefined}
        reason={openAct ? rec?.notDoneReasons?.[openAct.id] : undefined}
        onChoose={(s) => openAct && choose(openAct.id, s)}
        onReason={(r) => openAct && setReason(openAct.id, r)}
        onRemove={() => {
          if (!openAct) return
          removeActivity(openAct.id)
          setOpenId(null)
          speak(`I moved the ${openAct.name} plant out of the garden.`)
        }}
        onClose={() => close()}
      />
    </div>
  )
}
