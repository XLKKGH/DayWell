import { useState, type Ref } from 'react'
import { DocIcon } from '../components/Icons'
import { PageTitle } from '../components/Page'
import { formatLong, formatShort, fromKey, todayKey } from '../data/dates'
import { average, summarizeDay, windowDates, type DaySummary } from '../data/stats'
import { useStore } from '../data/store'

const SHADES = ['bg-leaf-50', 'bg-leaf-50', 'bg-leaf-100', 'bg-leaf-200', 'bg-leaf-300']

function daySentence(d: DaySummary, isToday: boolean): string {
  const when = `${formatLong(d.date)}${isToday ? ' (today)' : ''}`
  if (d.kind === 'missing') return `${when}: no record.`
  const parts = [`${d.independent} of ${d.answered} on my own`]
  if (d.assisted) parts.push(`${d.assisted} with help`)
  if (d.notDone) parts.push(`${d.notDone} not today`)
  return `${when}: ${d.kind === 'rest' ? 'rest day, ' : ''}${parts.join(', ')}.`
}

function Chart({ days }: { days: DaySummary[] }) {
  const TOTAL = Math.max(4, ...days.map((d) => d.answered))
  const W = 360, H = 200, L = 26, R = 8, T = 10, B = 30
  const x = (i: number) => L + (i * (W - L - R)) / (days.length - 1)
  const y = (v: number) => T + ((TOTAL - v) * (H - T - B)) / TOTAL
  // Split the line at days with no record so gaps are visible.
  const segments: string[][] = []
  let cur: string[] = []
  days.forEach((d, i) => {
    if (d.kind === 'missing') {
      if (cur.length) segments.push(cur)
      cur = []
    } else cur.push(`${x(i)},${y(d.independent)}`)
  })
  if (cur.length) segments.push(cur)
  const recorded = days.filter((d) => d.kind !== 'missing')
  const first = recorded[0]
  const last = recorded[recorded.length - 1]
  const label = first && last
    ? `Line chart of activities done on my own each day. ${formatShort(first.date)}: ${first.independent}. ${formatShort(last.date)}: ${last.independent}. Days without a record are shown as gaps.`
    : 'No records yet.'
  const mid = Math.floor((days.length - 1) / 2)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full">
      {Array.from({ length: TOTAL + 1 }, (_, v) => v).map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#e8e8ea" strokeWidth={1} />
          <text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize={14} fill="#5f6368">{v}</text>
        </g>
      ))}
      {segments.map((seg, i) => (
        <g key={i}>
          {seg.length > 1 && (
            <polygon points={`${seg[0].split(',')[0]},${y(0)} ${seg.join(' ')} ${seg[seg.length - 1].split(',')[0]},${y(0)}`} fill="#eef3ea" />
          )}
          <polyline points={seg.join(' ')} fill="none" stroke="#6f9a74" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      ))}
      {days.map((d, i) =>
        d.kind === 'rest' ? (
          <circle key={i} cx={x(i)} cy={y(d.independent)} r={5} fill="#fff" stroke="#6f9a74" strokeWidth={2.5} />
        ) : null,
      )}
      {[0, mid, days.length - 1].map((i) => (
        <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle'} fontSize={14} fill="#5f6368">
          {formatShort(days[i].date)}
        </text>
      ))}
    </svg>
  )
}

function Calendar({ days }: { days: DaySummary[] }) {
  const today = todayKey()
  const lead = (fromKey(days[0].date).getDay() + 6) % 7 // Monday-first
  const cells: (DaySummary | null)[] = [...Array(lead).fill(null), ...days]
  while (cells.length % 7) cells.push(null)

  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-sm text-muted" aria-hidden="true">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <ul className="mt-1 grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (!d) return <li key={i} aria-hidden="true" className="aspect-square rounded-lg bg-soft/60" />
          const isToday = d.date === today
          const visible =
            d.kind === 'rest' ? 'Rest' : d.kind === 'missing' ? (isToday ? 'Today' : '–') : `${d.independent}/${d.answered}`
          const bg = d.kind === 'rest' ? 'bg-rest' : d.kind === 'missing' ? 'bg-white border border-dashed border-[#c9c9cf]' : SHADES[Math.min(4, Math.round((d.independent / Math.max(1, d.answered)) * 4))]
          return (
            <li key={i} className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm ${bg} ${isToday ? 'ring-2 ring-ink' : ''}`}>
              <span aria-hidden="true" className="text-xs text-muted">{fromKey(d.date).getDate()}</span>
              <span aria-hidden="true" className="text-xs font-semibold sm:text-sm">{visible}</span>
              <span className="sr-only">{daySentence(d, isToday)}</span>
            </li>
          )
        })}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-4 rounded bg-leaf-300" /> Darker green: more done on my own</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-4 rounded bg-rest" /> Rest day</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="size-4 rounded border border-dashed border-[#999]" /> No record</li>
      </ul>
    </div>
  )
}

export function ProgressScreen({ headingRef, onOpenSummary }: { headingRef: Ref<HTMLHeadingElement>; onOpenSummary: () => void }) {
  const { data } = useStore()
  const [showTable, setShowTable] = useState(false)
  const dates = windowDates()
  const days = dates.map((d) => summarizeDay(data, d))
  const today = todayKey()
  const recorded = days.filter((d) => d.kind === 'record')
  const first = recorded[0]
  const last = recorded[recorded.length - 1]
  const pains = dates.map((d) => data.checkins[d]?.pain).filter((p): p is number => p !== undefined)
  const avgPain = average(pains)
  const hasDemo = dates.some((d) => data.days[d]?.simulated || data.checkins[d]?.simulated)

  return (
    <div className="space-y-6">
      <PageTitle
        ref={headingRef}
        title="My progress"
        right={hasDemo ? <span className="mt-1 rounded-full bg-soft px-3 py-1 text-sm font-medium">Demo data</span> : undefined}
      />
      <p className="-mt-4 text-muted">
        {formatShort(dates[0])} – {formatShort(today)}
      </p>

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 rounded-3xl border border-line bg-white p-5">
        <div>
          <p className="text-sm text-muted">Activities done on my own</p>
          {first && last && first !== last ? (
            <p className="text-3xl font-semibold text-leaf-800">
              {first.independent} <span aria-hidden="true">→</span>
              <span className="sr-only">to</span> {last.independent}
            </p>
          ) : (
            <p className="text-lg">Not enough data yet</p>
          )}
          <p className="text-sm text-muted">First vs. latest recorded day</p>
        </div>
        <div>
          <p className="text-sm text-muted">Average pain score</p>
          <p className="text-3xl font-semibold">{avgPain === undefined ? '–' : `${avgPain.toFixed(1)} / 10`}</p>
          <p className="text-sm text-muted">{pains.length} of {dates.length} days answered</p>
        </div>
      </section>

      <section aria-labelledby="trend-heading" className="rounded-3xl border border-line bg-white p-5">
        <h2 id="trend-heading" className="text-lg font-semibold">Daily activity independence</h2>
        <p className="text-sm text-muted">Number of activities done on my own each day. Open circles are rest days.</p>
        <div className="mt-3"><Chart days={days} /></div>
      </section>

      <section aria-labelledby="cal-heading" className="rounded-3xl border border-line bg-white p-5">
        <h2 id="cal-heading" className="text-lg font-semibold">Activity calendar</h2>
        <div className="mt-3"><Calendar days={days} /></div>
        <button
          type="button"
          aria-expanded={showTable}
          onClick={() => setShowTable((s) => !s)}
          className="mt-4 min-h-12 w-full rounded-full border border-[#c9c9cf]"
        >
          {showTable ? 'Hide' : 'Show'} day-by-day table
        </button>
        {showTable && (
          <table className="mt-3 w-full text-left text-sm">
            <caption className="sr-only">Activities per day</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2">Date</th>
                <th scope="col">On my own</th>
                <th scope="col">With help</th>
                <th scope="col">Not today</th>
                <th scope="col">Pain</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.date} className="border-b border-line">
                  <th scope="row" className="py-2 font-normal">
                    {formatShort(d.date)}
                    {d.kind === 'rest' ? ' (rest)' : ''}
                  </th>
                  {d.kind === 'missing' ? (
                    <td colSpan={3} className="text-muted">No record</td>
                  ) : (
                    <>
                      <td>{d.independent}</td>
                      <td>{d.assisted}</td>
                      <td>{d.notDone}</td>
                    </>
                  )}
                  <td>{data.checkins[d.date]?.pain ?? '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <button
        type="button"
        onClick={onOpenSummary}
        className="flex w-full items-start gap-3 rounded-3xl border border-line bg-white p-5 text-left"
      >
        <DocIcon className="shrink-0" />
        <span>
          <span className="block text-lg font-semibold">Care visit summary</span>
          <span className="block text-muted">Review functional changes, personal goals and daily well-being before your next appointment.</span>
        </span>
      </button>
    </div>
  )
}
