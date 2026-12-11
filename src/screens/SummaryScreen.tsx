import type { Ref } from 'react'
import { PageTitle } from '../components/Page'

export function SummaryScreen({ headingRef, onBack }: { headingRef: Ref<HTMLHeadingElement>; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="mt-4 min-h-12 rounded-full px-1 text-leaf-800 underline">
        ‹ Back to progress
      </button>
      <PageTitle ref={headingRef} title="Care visit summary" />
      <p className="rounded-3xl border border-line bg-white p-5 text-muted">The printable summary is the next step.</p>
    </div>
  )
}
