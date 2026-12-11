import { useCallback, type Ref } from 'react'
import { ActivityRecorder } from '../components/ActivityRecorder'
import { useAnnounce } from '../components/Announcer'
import { CheckInCard } from '../components/CheckInCard'
import { Garden } from '../components/Garden'
import { ProfileIcon } from '../components/Icons'
import { PageTitle } from '../components/Page'
import { ResetDemo } from '../components/ResetDemo'
import { formatLong, todayKey } from '../data/dates'
import { useStore } from '../data/store'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export function HomeScreen({ headingRef, onOpenGoals }: { headingRef: Ref<HTMLHeadingElement>; onOpenGoals: () => void }) {
  const { data } = useStore()
  const announce = useAnnounce()
  const goal = data.goal
  // Garden growth is announced a moment after the save message.
  const onGardenChange = useCallback((msg: string) => window.setTimeout(() => announce(msg), 1600), [announce])

  return (
    <div className="space-y-6">
      <PageTitle
        ref={headingRef}
        eyebrow={formatLong(todayKey())}
        title={`${greeting()}, Alex`}
        right={<span className="text-muted"><ProfileIcon /></span>}
      />

      <Garden />

      <button
        type="button"
        onClick={onOpenGoals}
        className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left"
      >
        <span>
          <span className="block text-sm text-muted">
            Current goal step {goal.currentStage + 1} of {goal.stages.length}
            {goal.paused ? ' · Paused' : ''}
          </span>
          <span className="block font-medium">{goal.stages[goal.currentStage].title}</span>
        </span>
        <span aria-hidden="true" className="text-xl text-muted">›</span>
      </button>

      <ActivityRecorder onGardenChange={onGardenChange} />

      <CheckInCard />

      <div className="text-center">
        <ResetDemo />
      </div>
    </div>
  )
}
