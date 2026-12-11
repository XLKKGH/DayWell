import { useEffect, useRef, type Ref } from 'react'
import { useAnnounce } from '../components/Announcer'
import { PageTitle } from '../components/Page'
import { formatShort, todayKey } from '../data/dates'
import { speciesFor } from '../data/garden'
import { GARDEN_CHAPTERS, getGardenProgress } from '../data/journey'
import { useStore } from '../data/store'

function flowerNames(index: number): string {
  return GARDEN_CHAPTERS[index].tasks.map((task, i) => speciesFor(task, i).name).join(' and ')
}

export function GardenJourneyScreen({
  headingRef,
  onBack,
  onRecord,
}: {
  headingRef: Ref<HTMLHeadingElement>
  onBack: () => void
  onRecord: (id: string) => void
}) {
  const { data, openNextChapter } = useStore()
  const announce = useAnnounce()
  const { journey, index, chapter, tasks, complete, doneCount, ready, next } = getGardenProgress(data, todayKey())
  const completedCount = journey.completedOn.length
  const previousCount = useRef(completedCount)
  const chapterHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (completedCount <= previousCount.current) return
    previousCount.current = completedCount
    chapterHeading.current?.focus()
    announce(complete
      ? 'All garden chapters are complete. Your full garden is open.'
      : `${chapter.name} is now open. ${flowerNames(index)} and two new activities are available.`)
  }, [announce, chapter.name, complete, completedCount, index])

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="mt-4 min-h-12 px-1 text-leaf-800 underline">
        ‹ Back to garden
      </button>
      <PageTitle ref={headingRef} title="Garden expansion" />

      <section aria-labelledby="current-chapter" className="rounded-3xl border border-line bg-white p-5">
        <p className="text-sm text-muted">{complete ? 'Garden complete' : `Chapter ${index + 1} of ${GARDEN_CHAPTERS.length}`}</p>
        <h2 ref={chapterHeading} id="current-chapter" tabIndex={-1} className="text-xl font-semibold">
          {complete ? 'Your garden has grown' : chapter.name}
        </h2>
        {complete ? (
          <p className="mt-2">All three chapters are complete. Every area and flower you unlocked is available in your garden.</p>
        ) : (
          <>
            <p className="mt-2 text-muted">Finish each activity once, on your own or with help. You can use different days.</p>
            <p className="mt-3 font-medium">{doneCount} of {tasks.length} tasks complete</p>
            <progress aria-label={`${chapter.name} tasks complete`} value={doneCount} max={tasks.length} className="mt-1 w-full accent-leaf-700" />
            <ul className="mt-3 space-y-2">
              {tasks.map((task) => (
                <li key={task.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line p-3 ${task.done ? 'bg-leaf-50' : ''}`}>
                  <div>
                    <p className="font-semibold">{task.name}</p>
                    <p className="text-sm text-muted">{task.done ? 'Complete' : 'Open'}</p>
                  </div>
                  {!task.done && (
                    <button
                      type="button"
                      onClick={() => onRecord(task.id)}
                      aria-label={`Record: ${task.name}`}
                      className="min-h-11 rounded-full border border-line bg-white px-4 font-medium text-leaf-800"
                    >
                      Record activity
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {next && <p className="mt-4">Next: <strong>{next.name}</strong> with {flowerNames(index + 1)}.</p>}
            {ready && (
              <button type="button" onClick={() => openNextChapter(index)} className="mt-4 min-h-12 w-full rounded-full bg-ink px-4 font-medium text-white">
                {next ? `Open ${next.name}` : 'Complete the garden journey'}
              </button>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="garden-map" className="rounded-3xl border border-line bg-white p-5">
        <h2 id="garden-map" className="text-lg font-semibold">Garden map</h2>
        <ol className="mt-3 space-y-3">
          {GARDEN_CHAPTERS.map((area, i) => {
            const completedOn = journey.completedOn[i]
            const locked = i > index
            return (
              <li
                key={area.name}
                aria-current={!complete && i === index ? 'step' : undefined}
                className={`flex items-center gap-3 rounded-2xl border border-line p-3 ${locked ? 'border-dashed' : 'bg-leaf-50'}`}
              >
                <span aria-hidden="true" className="text-2xl">{area.icon}</span>
                <div>
                  <p className="font-semibold">{area.name}</p>
                  <p className="text-sm text-muted">
                    {completedOn ? `Completed ${formatShort(completedOn)}` : locked ? 'Locked · Finish the previous chapter' : 'Open · Current chapter'}
                  </p>
                  <p className="text-sm">{flowerNames(i)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
