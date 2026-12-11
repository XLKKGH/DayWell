import type { Ref } from 'react'
import { PageTitle } from '../components/Page'

export function HealingScreen({ headingRef }: { headingRef: Ref<HTMLHeadingElement> }) {
  return (
    <div className="space-y-6">
      <PageTitle ref={headingRef} title="Healing Space" />
      <section className="rounded-3xl bg-leaf-50 p-5">
        <h2 className="text-lg font-semibold">A calm place, always open</h2>
        <p className="mt-1 text-muted">Guided breathing is coming in the next step.</p>
      </section>
    </div>
  )
}
