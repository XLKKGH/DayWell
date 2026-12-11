import type { ActivityDef, AppData, GardenJourney } from './types'

export const GARDEN_CHAPTERS = [
  {
    name: 'Home yard',
    icon: '🏡',
    tasks: [
      { id: 'brush-teeth', name: 'Brush my teeth' },
      { id: 'get-dressed', name: 'Get dressed' },
    ],
  },
  {
    name: 'Kitchen garden',
    icon: '🌿',
    tasks: [
      { id: 'fill-water-bottle', name: 'Fill my water bottle' },
      { id: 'set-out-tomorrow', name: 'Set out something for tomorrow' },
    ],
  },
  {
    name: 'Wildflower meadow',
    icon: '🌼',
    tasks: [
      { id: 'hobby-time', name: 'Make time for a hobby' },
      { id: 'reach-out', name: 'Reach out to someone' },
    ],
  },
] satisfies { name: string; icon: string; tasks: ActivityDef[] }[]

type JourneyData = Pick<AppData, 'gardenJourney' | 'days'>

export function createGardenJourney(date: string): GardenJourney {
  return { startedOn: date, completedOn: [] }
}

export function gardenChapterIndex(journey?: GardenJourney): number {
  return Math.min(journey?.completedOn.length ?? 0, GARDEN_CHAPTERS.length - 1)
}

export function unlockedGardenActivities(journey?: GardenJourney): ActivityDef[] {
  return GARDEN_CHAPTERS.slice(1, gardenChapterIndex(journey) + 1).flatMap((chapter) => chapter.tasks)
}

export function gardenPlantOpenedOn(journey: GardenJourney | undefined, id: string): string | undefined {
  const chapter = GARDEN_CHAPTERS.findIndex(({ tasks }) => tasks.some((task) => task.id === id))
  return chapter > 0 ? journey?.completedOn[chapter - 1] : undefined
}

export function getGardenProgress(data: JourneyData, date: string) {
  const journey = data.gardenJourney ?? createGardenJourney(date)
  const index = gardenChapterIndex(journey)
  const chapter = GARDEN_CHAPTERS[index]
  const complete = journey.completedOn.length === GARDEN_CHAPTERS.length
  const startedOn = journey.completedOn[index - 1] ?? journey.startedOn
  const records = Object.values(data.days).filter((day) => !day.simulated && day.date >= startedOn && day.date <= date)
  const tasks = chapter.tasks.map((task) => ({
    ...task,
    done: complete || records.some((day) => day.activities[task.id] === 'independent' || day.activities[task.id] === 'assisted'),
  }))
  return {
    journey, index, chapter, tasks, complete,
    doneCount: tasks.filter((task) => task.done).length,
    ready: !complete && tasks.every((task) => task.done),
    next: GARDEN_CHAPTERS[index + 1],
  }
}

/** Recheck readiness against the current saved records before opening a chapter. */
export function expandGarden(data: JourneyData, expectedChapter: number, date: string): GardenJourney | undefined {
  const progress = getGardenProgress(data, date)
  if (progress.index !== expectedChapter || !progress.ready) return
  return { ...progress.journey, completedOn: [...progress.journey.completedOn, date] }
}
