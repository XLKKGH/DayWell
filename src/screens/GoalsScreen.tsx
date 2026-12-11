import { useState, type Ref } from 'react'
import { useAnnounce } from '../components/Announcer'
import { SproutIcon } from '../components/Icons'
import { PageTitle } from '../components/Page'
import { formatShort, todayKey } from '../data/dates'
import { useStore } from '../data/store'

const SUGGESTED_DAYS = 5

export function GoalsScreen({ headingRef }: { headingRef: Ref<HTMLHeadingElement> }) {
  const { data, updateGoal } = useStore()
  const announce = useAnnounce()
  const goal = data.goal
  const [confirming, setConfirming] = useState(false)

  // Days the related activity was done (on one's own or with help) since this stage began.
  const daysRecorded = Object.values(data.days).filter(
    (d) => d.date >= goal.stageStartedOn && (d.activities['walk-5'] === 'independent' || d.activities['walk-5'] === 'assisted'),
  ).length
  const isLast = goal.currentStage >= goal.stages.length - 1

  function advance() {
    const next = goal.currentStage + 1
    const today = todayKey()
    updateGoal({
      ...goal,
      currentStage: next,
      stageStartedOn: today,
      paused: false,
      history: [...goal.history, { date: today, text: `Confirmed Stage ${next} done. Started Stage ${next + 1}.` }],
    })
    setConfirming(false)
    announce(`Stage ${next + 1} started: ${goal.stages[next].title}.`)
  }

  function togglePause() {
    const today = todayKey()
    const paused = !goal.paused
    updateGoal({ ...goal, paused, history: [...goal.history, { date: today, text: paused ? 'Paused this goal.' : 'Resumed this goal.' }] })
    announce(paused ? 'Goal paused. You can resume any time.' : 'Goal resumed.')
  }

  return (
    <div className="space-y-6">
      <PageTitle ref={headingRef} title="Goals" />

      <section aria-labelledby="goal-title" className="rounded-3xl border border-line bg-white p-5">
        <p className="text-sm tracking-wide text-muted uppercase">My personal goal</p>
        <h2 id="goal-title" className="mt-1 text-xl font-semibold">
          {goal.title}
        </h2>

        <div className="mt-4 flex gap-3 rounded-2xl bg-soft p-4">
          <SproutIcon />
          <div>
            <p className="font-medium">Small steps, meaningful progress</p>
            <p className="text-muted">Move at a pace that feels right for you.</p>
          </div>
        </div>

        {goal.paused && (
          <p className="mt-4 rounded-2xl bg-rest p-3">This goal is paused. Nothing is lost. Resume whenever you're ready.</p>
        )}

        <ol className="mt-5 space-y-5">
          {goal.stages.map((stage, i) => {
            const status = i < goal.currentStage ? 'done' : i === goal.currentStage ? 'current' : 'future'
            return (
              <li key={i} className="flex gap-4" aria-current={status === 'current' ? 'step' : undefined}>
                <span
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                    status === 'done' ? 'bg-leaf-700 text-white' : status === 'current' ? 'border-2 border-leaf-700 text-leaf-800' : 'border border-line text-muted'
                  }`}
                >
                  {status === 'done' ? '✓' : i + 1}
                </span>
                <div className="flex-1">
                  <p className="font-semibold">
                    <span className="sr-only">Stage {i + 1}: </span>
                    {stage.title}
                  </p>
                  {status === 'done' && <p className="text-muted">Completed</p>}
                  {status === 'future' && <p className="text-muted">Future goal · When you're ready</p>}
                  {status === 'current' && (
                    <>
                      <p className="text-muted">
                        Current goal · {daysRecorded} {daysRecorded === 1 ? 'day' : 'days'} recorded since {formatShort(goal.stageStartedOn)}
                      </p>
                      <div
                        role="progressbar"
                        aria-label={`Days recorded for this stage`}
                        aria-valuemin={0}
                        aria-valuemax={SUGGESTED_DAYS}
                        aria-valuenow={Math.min(daysRecorded, SUGGESTED_DAYS)}
                        aria-valuetext={`${daysRecorded} days recorded`}
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-soft"
                      >
                        <div className="h-full bg-leaf-500" style={{ width: `${Math.min(100, (daysRecorded / SUGGESTED_DAYS) * 100)}%` }} />
                      </div>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        <div className="mt-6 space-y-3">
          {!isLast && !confirming && (
            <button type="button" onClick={() => setConfirming(true)} className="min-h-14 w-full rounded-full bg-ink text-lg font-medium text-white">
              I'm ready for the next stage
            </button>
          )}
          {confirming && (
            <div role="group" aria-label="Confirm next stage" className="space-y-3 rounded-2xl bg-leaf-50 p-4">
              <p>
                Move on to <strong>{goal.stages[goal.currentStage + 1].title}</strong>? Only you decide when you're ready. You can pause at any time.
              </p>
              <div className="flex gap-3">
                <button type="button" onClick={advance} className="min-h-12 flex-1 rounded-full bg-leaf-700 font-medium text-white">
                  Yes, start it
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="min-h-12 flex-1 rounded-full border border-[#c9c9cf]">
                  Not yet
                </button>
              </div>
            </div>
          )}
          <button type="button" onClick={togglePause} className="min-h-12 w-full rounded-full border border-[#c9c9cf] text-lg">
            {goal.paused ? 'Resume this goal' : 'Pause this goal'}
          </button>
        </div>

        <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
          Illustrative goal only. Discuss activity goals with your healthcare provider.
        </p>
      </section>

      {goal.history.length > 0 && (
        <section aria-labelledby="goal-history" className="rounded-3xl border border-line bg-white p-5">
          <h2 id="goal-history" className="text-lg font-semibold">
            Goal history
          </h2>
          <ul className="mt-2 space-y-1">
            {[...goal.history].reverse().map((h, i) => (
              <li key={i}>
                <span className="text-muted">{formatShort(h.date)}:</span> {h.text}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
