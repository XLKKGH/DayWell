import type { ReactNode, Ref } from 'react'
import { PageTitle } from '../components/Page'
import { SCALES } from '../data/checkin'
import { formatLong, formatShort, todayKey } from '../data/dates'
import { useStore } from '../data/store'
import { MIN_DAYS, buildSummary, changeWords, type Period, type PeriodActivity } from '../data/summary'

const fmt = (n: number | undefined, digits = 1) => (n === undefined ? '–' : n.toFixed(digits))

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-3xl border border-line bg-white p-5 print:break-inside-avoid print:rounded-none print:border-0 print:border-t print:p-0 print:pt-2">
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  )
}

function activityCell(a: PeriodActivity): string {
  if (a.answered < MIN_DAYS) return a.answered ? `Not enough data (${a.answered} days)` : 'No data'
  return `${a.independent} on my own, ${a.assisted} with help, ${a.notDone} not today (${a.answered} days)`
}

function activityChange(e: PeriodActivity, l: PeriodActivity): string {
  if (e.answered < MIN_DAYS || l.answered < MIN_DAYS) return 'Not enough data'
  const before = e.independent / e.answered
  const after = l.independent / l.answered
  const diff = after - before
  if (Math.abs(diff) < 0.15) return 'Similar'
  return diff > 0 ? 'More often on my own' : 'Less often on my own'
}

function levelText(p: Period, key: 'sleep' | 'fatigue' | 'mood'): string {
  const l = p.levels[key]
  if (l.n < MIN_DAYS) return l.n ? `Not enough data (${l.n} days)` : 'No data'
  const opts = SCALES.find((s) => s.key === key)!.options
  return opts.map((o, i) => `${o} ${l.counts[i]}`).join(', ') + ` (of ${l.n} days)`
}

export function SummaryScreen({ headingRef, onBack }: { headingRef: Ref<HTMLHeadingElement>; onBack: () => void }) {
  const { data } = useStore()
  const s = buildSummary(data)
  const { earlier: e, later: l } = s
  const goal = data.goal
  const range = (p: Period) => `${formatShort(p.dates[0])} – ${formatShort(p.dates[p.dates.length - 1])}`
  const goalDays = Object.values(data.days).filter(
    (d) => d.date >= goal.stageStartedOn && (d.activities['walk-5'] === 'independent' || d.activities['walk-5'] === 'assisted'),
  ).length

  return (
    <div className="space-y-5 print:space-y-2">
      <div className="flex items-center justify-between pt-4 print:hidden">
        <button type="button" onClick={onBack} className="min-h-12 px-1 text-leaf-800 underline">
          ‹ Back to progress
        </button>
        <button type="button" onClick={() => window.print()} className="min-h-12 rounded-full bg-ink px-6 font-medium text-white">
          Print
        </button>
      </div>

      <PageTitle ref={headingRef} eyebrow="DayWell · patient-recorded" title="Care visit summary" />
      <p className="-mt-3 text-muted">
        Alex · {formatShort(s.dates[0])} – {formatShort(s.dates[s.dates.length - 1])} · Generated {formatLong(todayKey())}
      </p>
      {s.hasSimulated && (
        <p className="rounded-2xl bg-soft p-3 font-medium print:border print:border-black">
          Demo: this summary includes simulated sample data.
        </p>
      )}

      <Section id="sum-records" title="Records">
        <p>
          {s.recordedDays} of {s.dates.length} days recorded, including {s.restDays} rest {s.restDays === 1 ? 'day' : 'days'}.{' '}
          {s.missingDays} {s.missingDays === 1 ? 'day has' : 'days have'} no record. Check-ins on {s.checkinDays} days. Flare days marked: {s.flareDays}.
        </p>
      </Section>

      <Section id="sum-function" title="Functional changes">
        <p>
          Activities done on my own per recorded day: <strong>{fmt(e.avgOnOwn)}</strong> ({range(e)}) →{' '}
          <strong>{fmt(l.avgOnOwn)}</strong> ({range(l)}). {changeWords(e.avgOnOwn, l.avgOnOwn)}.
        </p>
        <ul className="mt-3 space-y-3 sm:hidden print:hidden">
          {s.activities.map((a) => (
            <li key={a.id} className="rounded-2xl bg-soft p-3">
              <p className="font-semibold">{a.name}: {activityChange(e.activity[a.id], l.activity[a.id])}</p>
              <p className="text-sm"><span className="text-muted">Earlier week:</span> {activityCell(e.activity[a.id])}</p>
              <p className="text-sm"><span className="text-muted">Recent week:</span> {activityCell(l.activity[a.id])}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 hidden overflow-x-auto sm:block print:block">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Daily activities, earlier week compared with recent week</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-2">Activity</th>
                <th scope="col" className="pr-2">Earlier week</th>
                <th scope="col" className="pr-2">Recent week</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            <tbody>
              {s.activities.map((a) => (
                <tr key={a.id} className="border-b border-line align-top">
                  <th scope="row" className="py-2 pr-2 font-medium">{a.name}</th>
                  <td className="py-2 pr-2">{activityCell(e.activity[a.id])}</td>
                  <td className="py-2 pr-2">{activityCell(l.activity[a.id])}</td>
                  <td className="py-2">{activityChange(e.activity[a.id], l.activity[a.id])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="sum-goal" title="Goal progress">
        <p className="font-medium">{goal.title}</p>
        <p>
          Stage {goal.currentStage + 1} of {goal.stages.length}: {goal.stages[goal.currentStage].title}
          {goal.paused ? ' (paused)' : ''}. {goalDays} {goalDays === 1 ? 'day' : 'days'} with a walk recorded since{' '}
          {formatShort(goal.stageStartedOn)}. Stages are advanced only when the patient confirms.
        </p>
        {goal.history.length > 0 && (
          <ul className="mt-2 list-disc pl-5 text-sm">
            {goal.history.map((h, i) => (
              <li key={i}>{formatShort(h.date)}: {h.text}</li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="sum-wellbeing" title="Pain and well-being">
        <ul className="space-y-3 sm:hidden print:hidden">
          <li className="rounded-2xl bg-soft p-3">
            <p className="font-semibold">Average pain (0–10)</p>
            <p className="text-sm"><span className="text-muted">Earlier week:</span> {e.pain.avg === undefined ? `Not enough data (${e.pain.n} days)` : `${fmt(e.pain.avg)} (${e.pain.n} days)`}</p>
            <p className="text-sm"><span className="text-muted">Recent week:</span> {l.pain.avg === undefined ? `Not enough data (${l.pain.n} days)` : `${fmt(l.pain.avg)} (${l.pain.n} days)`}</p>
          </li>
          {SCALES.map((sc) => (
            <li key={sc.key} className="rounded-2xl bg-soft p-3">
              <p className="font-semibold">{sc.key === 'sleep' ? 'Sleep' : sc.label}</p>
              <p className="text-sm"><span className="text-muted">Earlier week:</span> {levelText(e, sc.key)}</p>
              <p className="text-sm"><span className="text-muted">Recent week:</span> {levelText(l, sc.key)}</p>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto sm:block print:block">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Pain and well-being, earlier week compared with recent week</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-2">Measure</th>
                <th scope="col" className="pr-2">Earlier week</th>
                <th scope="col">Recent week</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line align-top">
                <th scope="row" className="py-2 pr-2 font-medium">Average pain (0–10)</th>
                <td className="py-2 pr-2">{e.pain.avg === undefined ? `Not enough data (${e.pain.n} days)` : `${fmt(e.pain.avg)} (${e.pain.n} days)`}</td>
                <td className="py-2">{l.pain.avg === undefined ? `Not enough data (${l.pain.n} days)` : `${fmt(l.pain.avg)} (${l.pain.n} days)`}</td>
              </tr>
              {SCALES.map((sc) => (
                <tr key={sc.key} className="border-b border-line align-top">
                  <th scope="row" className="py-2 pr-2 font-medium">{sc.key === 'sleep' ? 'Sleep' : sc.label}</th>
                  <td className="py-2 pr-2">{levelText(e, sc.key)}</td>
                  <td className="py-2">{levelText(l, sc.key)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Unanswered questions are not counted.</p>
      </Section>

      <Section id="sum-notes" title="Patient reflections">
        {s.reflections.length ? (
          <ul className="space-y-1">
            {s.reflections.slice(0, 6).map((r) => (
              <li key={r.date}>
                <span className="text-muted">{formatShort(r.date)}:</span> “{r.text}”
              </li>
            ))}
          </ul>
        ) : (
          <p>No reflections written in this period.</p>
        )}
      </Section>

      <Section id="sum-questions" title="Questions for my care team">
        {s.questions.length ? (
          <ul className="space-y-1">
            {s.questions.map((q) => (
              <li key={q.date}>
                <span className="text-muted">{formatShort(q.date)}:</span> {q.text}
              </li>
            ))}
          </ul>
        ) : (
          <p>No questions added in this period.</p>
        )}
      </Section>

      <p className="text-sm text-muted">
        How this is calculated: counts and averages of what the patient recorded, comparing the first {e.dates.length} days with the most
        recent {l.dates.length} days. Fewer than {MIN_DAYS} answered days is shown as not enough data. No AI is used. This summary is
        not a diagnosis or medical advice.
      </p>
    </div>
  )
}
