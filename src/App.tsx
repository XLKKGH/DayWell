import { useEffect, useRef, useState } from 'react'
import { AnnouncerProvider } from './components/Announcer'
import { BottomNav, type Tab } from './components/BottomNav'
import { StoreProvider } from './data/store'
import { HomeScreen } from './screens/HomeScreen'
import { Placeholder } from './screens/Placeholder'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  // Move focus to the new screen's heading so screen readers announce it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    headingRef.current?.focus()
  }, [tab])

  return (
    <StoreProvider>
      <AnnouncerProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-xl focus:bg-white focus:p-3"
        >
          Skip to content
        </a>
        <main id="main" className="mx-auto max-w-xl space-y-5 px-4 pb-28">
          {tab === 'home' && <HomeScreen headingRef={headingRef} />}
          {tab === 'goals' && <Placeholder title="Goals" headingRef={headingRef} />}
          {tab === 'progress' && <Placeholder title="Progress" headingRef={headingRef} />}
          {tab === 'healing' && <Placeholder title="Healing Space" headingRef={headingRef} />}
        </main>
        <BottomNav current={tab} onChange={setTab} />
      </AnnouncerProvider>
    </StoreProvider>
  )
}
