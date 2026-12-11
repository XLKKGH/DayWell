import type { Ref } from 'react'
import { ActivityRecorder } from '../components/ActivityRecorder'
import { Card } from '../components/Card'
import { ResetDemo } from '../components/ResetDemo'
import { ScreenHeader } from '../components/ScreenHeader'
import { formatLong, todayKey } from '../data/dates'
import { useStore } from '../data/store'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function HomeScreen({ headingRef }: { headingRef: Ref<HTMLHeadingElement> }) {
  const { data } = useStore()
  const goal = data.goal
  const stage = goal.stages[goal.currentStage]

  return (
    <>
      <ScreenHeader ref={headingRef} title={greeting()} subtitle={formatLong(todayKey())} />

      <p className="rounded-2xl bg-peach-100 px-4 py-3 text-peach-700">
        <strong>Demo mode.</strong> The past 14 days are simulated sample data.
      </p>

      <Card labelledBy="garden-heading" className="bg-gradient-to-b from-lavender-100 to-white">
        <h2 id="garden-heading" className="font-serif text-2xl font-semibold">
          Your garden
        </h2>
        <p className="mt-1 text-muted">The growth garden will appear here in a later step.</p>
      </Card>

      <Card labelledBy="goal-heading" className="bg-blush-100">
        <h2 id="goal-heading" className="font-serif text-2xl font-semibold">
          Current goal
        </h2>
        <p className="mt-1 font-semibold">{goal.title}</p>
        <p className="mt-1">
          <span className="font-semibold">
            Stage {goal.currentStage + 1} of {goal.stages.length}:
          </span>{' '}
          {stage.description}
          {goal.paused && <span className="font-semibold"> (Paused)</span>}
        </p>
      </Card>

      <ActivityRecorder />

      <div className="pt-2 text-center">
        <ResetDemo />
      </div>
    </>
  )
}
