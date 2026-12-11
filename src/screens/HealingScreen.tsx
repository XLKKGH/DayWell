import { useEffect, useRef, useState, type Ref } from 'react'
import { useAnnounce } from '../components/Announcer'
import { PageTitle } from '../components/Page'
import { Segmented } from '../components/Segmented'

type Phase = { label: string; seconds: number; scale: number }

const PATTERNS: Record<'calm' | 'box', { name: string; about: string; phases: Phase[] }> = {
  calm: {
    name: 'Calm breath',
    about: 'Breathe in for 4, out for 6. A longer out-breath helps the body settle.',
    phases: [
      { label: 'Breathe in', seconds: 4, scale: 1 },
      { label: 'Breathe out', seconds: 6, scale: 0.55 },
    ],
  },
  box: {
    name: 'Box breathing',
    about: 'In for 4, hold for 4, out for 4, hold for 4.',
    phases: [
      { label: 'Breathe in', seconds: 4, scale: 1 },
      { label: 'Hold', seconds: 4, scale: 1 },
      { label: 'Breathe out', seconds: 4, scale: 0.55 },
      { label: 'Hold', seconds: 4, scale: 0.55 },
    ],
  },
}

const GROUNDING = [
  'Notice 5 things you can see around you.',
  'Notice 4 things you can feel, like your feet on the floor or the chair behind you.',
  'Notice 3 things you can hear.',
  'Notice 2 things you can smell, or two smells you like.',
  'Notice 1 thing you can taste, or take one slow sip of water.',
]

function Breathing() {
  const announce = useAnnounce()
  const [pattern, setPattern] = useState<'calm' | 'box'>('calm')
  const [minutes, setMinutes] = useState<1 | 3 | 5>(1)
  const [running, setRunning] = useState(false)
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [count, setCount] = useState(0)
  const [remaining, setRemaining] = useState(0)
  const [finished, setFinished] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const phases = PATTERNS[pattern].phases
  const phase = phases[phaseIndex]

  useEffect(() => {
    if (!running) return
    timer.current = window.setInterval(() => {
      setRemaining((r) => r - 1)
      setCount((c) => c - 1)
    }, 1000)
    return () => window.clearInterval(timer.current)
  }, [running])

  // Advance phases and finish the session.
  useEffect(() => {
    if (!running) return
    if (remaining <= 0) {
      setRunning(false)
      setFinished(true)
      announce(`Session complete. You took ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} for yourself.`)
      return
    }
    if (count <= 0) {
      const next = (phaseIndex + 1) % phases.length
      setPhaseIndex(next)
      setCount(phases[next].seconds)
      announce(phases[next].label)
    }
  }, [count, remaining, running, phaseIndex, phases, announce, minutes])

  function start() {
    setFinished(false)
    setPhaseIndex(0)
    setCount(phases[0].seconds)
    setRemaining(minutes * 60)
    setRunning(true)
    announce(`Starting ${PATTERNS[pattern].name}. ${phases[0].label}`)
  }

  function stop() {
    setRunning(false)
    setPhaseIndex(0)
    announce('Stopped. You can start again any time.')
  }

  const active = running
  const scale = active ? phase.scale : 0.7
  const mm = Math.floor(Math.max(remaining, 0) / 60)
  const ss = String(Math.max(remaining, 0) % 60).padStart(2, '0')

  return (
    <section aria-labelledby="breath-heading" className="rounded-3xl bg-leaf-50 p-5">
      <h2 id="breath-heading" className="text-xl font-semibold">Guided breathing</h2>
      <p className="mt-1 text-muted">{PATTERNS[pattern].about}</p>

      <div className="my-6 flex h-64 items-center justify-center" aria-hidden="true">
        <div
          className="flex size-56 items-center justify-center rounded-full bg-leaf-200 motion-safe:transition-transform motion-safe:ease-in-out"
          style={{ transform: `scale(${scale})`, transitionDuration: active ? `${phase.seconds}s` : '0.6s' }}
        >
          <div className="text-center" style={{ transform: `scale(${1 / scale})` }}>
            <p className="text-2xl font-semibold text-leaf-800">{active ? phase.label : finished ? 'Well done' : 'Ready'}</p>
            {active && <p className="text-4xl font-semibold text-leaf-800">{count}</p>}
          </div>
        </div>
      </div>

      {active ? (
        <div className="space-y-3">
          <p className="text-center text-muted">{mm}:{ss} left</p>
          <button type="button" onClick={stop} className="min-h-14 w-full rounded-full border border-[#c9c9cf] bg-white text-lg">
            Stop
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {finished && <p className="text-center">You took {minutes} {minutes === 1 ? 'minute' : 'minutes'} for yourself.</p>}
          <Segmented
            name="pattern"
            legend="Pattern"
            variant="soft"
            options={[{ value: 'calm', label: 'Calm breath' }, { value: 'box', label: 'Box breathing' }]}
            value={pattern}
            onChange={(v) => setPattern(v as 'calm' | 'box')}
          />
          <Segmented
            name="minutes"
            legend="Length"
            variant="soft"
            options={[{ value: 1, label: '1 min' }, { value: 3, label: '3 min' }, { value: 5, label: '5 min' }]}
            value={minutes}
            onChange={(v) => setMinutes(v as 1 | 3 | 5)}
          />
          <button type="button" onClick={start} className="min-h-14 w-full rounded-full bg-ink text-lg font-medium text-white">
            {finished ? 'Begin again' : 'Begin'}
          </button>
        </div>
      )}
    </section>
  )
}

function Grounding() {
  const [step, setStep] = useState(-1)
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (step >= 0) ref.current?.focus()
  }, [step])
  const done = step >= GROUNDING.length

  return (
    <section aria-labelledby="ground-heading" className="rounded-3xl border border-line bg-white p-5">
      <h2 id="ground-heading" className="text-xl font-semibold">5-4-3-2-1 grounding</h2>
      <p className="mt-1 text-muted">A gentle way to bring attention back to the present, using your senses.</p>
      {step === -1 ? (
        <button type="button" onClick={() => setStep(0)} className="mt-4 min-h-12 w-full rounded-full border border-[#c9c9cf] text-lg">
          Start
        </button>
      ) : (
        <div className="mt-4 space-y-4">
          <p ref={ref} tabIndex={-1} className="rounded-2xl bg-soft p-4 text-lg outline-none">
            {done ? 'You are here, right now. Take one more slow breath.' : <><span className="sr-only">Step {step + 1} of 5. </span>{GROUNDING[step]}</>}
          </p>
          <div className="flex gap-3">
            {!done ? (
              <button type="button" onClick={() => setStep((s) => s + 1)} className="min-h-12 flex-1 rounded-full bg-ink font-medium text-white">
                {step === GROUNDING.length - 1 ? 'Finish' : 'Next'}
              </button>
            ) : (
              <button type="button" onClick={() => setStep(-1)} className="min-h-12 flex-1 rounded-full border border-[#c9c9cf]">
                Close
              </button>
            )}
          </div>
          {!done && <p className="text-center text-sm text-muted" aria-hidden="true">Step {step + 1} of 5</p>}
        </div>
      )}
    </section>
  )
}

export function HealingScreen({ headingRef }: { headingRef: Ref<HTMLHeadingElement> }) {
  return (
    <div className="space-y-6">
      <PageTitle ref={headingRef} title="Healing Space" />
      <p className="-mt-4 text-muted">A calm place, always open. Nothing here is tracked or scored.</p>
      <Breathing />
      <Grounding />
    </div>
  )
}
