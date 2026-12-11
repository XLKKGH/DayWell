import { useEffect, useRef, useState } from 'react'
import { AnnouncerProvider } from './components/Announcer'
import { BottomNav, type Tab } from './components/BottomNav'
import { StoreProvider } from './data/store'
import { GoalsScreen } from './screens/GoalsScreen'
import { HealingScreen } from './screens/HealingScreen'
import { HomeScreen } from './screens/HomeScreen'
import { BookScreen } from './screens/BookScreen'
import { GardenJourneyScreen } from './screens/GardenJourneyScreen'
import { ProgressScreen } from './screens/ProgressScreen'
import { SummaryScreen } from './screens/SummaryScreen'

type View = Tab | 'summary' | 'book' | 'journey'

const TITLES: Record<View, string> = {
  home: 'Home',
  goals: 'Goals',
  progress: 'Progress',
  healing: 'Healing Space',
  summary: 'Care visit summary',
  book: 'Garden book',
  journey: 'Garden expansion',
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [pendingPlant, setPendingPlant] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  // On every screen change: update the tab title and move focus to the page heading.
  useEffect(() => {
    document.title = `${TITLES[view]} · DayWell`
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    headingRef.current?.focus()
  }, [view])

  const tab: Tab = view === 'summary' ? 'progress' : view === 'book' || view === 'journey' ? 'home' : view
  function goTo(next: View) {
    setPendingPlant(null)
    setView(next)
  }

  return (
    <StoreProvider>
      <AnnouncerProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-xl focus:bg-white focus:p-3">
          Skip to content
        </a>
        <main id="main" className="mx-auto max-w-xl px-5 pb-32">
          {view === 'home' && (
            <HomeScreen
              headingRef={headingRef}
              initialPlant={pendingPlant}
              onOpenGoals={() => goTo('goals')}
              onOpenHealing={() => goTo('healing')}
              onOpenBook={() => goTo('book')}
              onOpenSummary={() => goTo('summary')}
              onOpenJourney={() => goTo('journey')}
            />
          )}
          {view === 'journey' && (
            <GardenJourneyScreen
              headingRef={headingRef}
              onBack={() => setView('home')}
              onRecord={(id) => {
                setPendingPlant(id)
                setView('home')
              }}
            />
          )}
          {view === 'book' && <BookScreen headingRef={headingRef} onBack={() => setView('home')} />}
          {view === 'goals' && <GoalsScreen headingRef={headingRef} />}
          {view === 'progress' && <ProgressScreen headingRef={headingRef} onOpenSummary={() => setView('summary')} />}
          {view === 'summary' && <SummaryScreen headingRef={headingRef} onBack={() => setView('progress')} />}
          {view === 'healing' && <HealingScreen headingRef={headingRef} />}
        </main>
        <BottomNav current={tab} onChange={goTo} />
      </AnnouncerProvider>
    </StoreProvider>
  )
}
