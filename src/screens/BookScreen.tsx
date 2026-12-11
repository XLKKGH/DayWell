import type { Ref } from 'react'
import { PageTitle } from '../components/Page'
import { PlantArt } from '../components/PlantArt'
import { getActivities } from '../data/activities'
import { COLLECTION, varietyFor } from '../data/collection'
import { formatShort } from '../data/dates'
import { LEVELS, levelOf, nextLevelIn, speciesFor } from '../data/garden'
import { useStore } from '../data/store'

export function BookScreen({ headingRef, onBack }: { headingRef: Ref<HTMLHeadingElement>; onBack: () => void }) {
  const { data } = useStore()
  const list = getActivities(data)
  const found = COLLECTION.filter((c) => data.unlocked[c.id]).length

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="mt-4 min-h-12 px-1 text-leaf-800 underline">
        ‹ Back to garden
      </button>
      <PageTitle ref={headingRef} eyebrow="Your collection" title="Garden book" />
      <p className="-mt-4 text-muted">
        {found} of {COLLECTION.length} surprises found. Nothing here can be lost.
      </p>

      <section aria-labelledby="book-plants" className="rounded-3xl border border-line bg-white p-5">
        <h2 id="book-plants" className="text-lg font-semibold">My plants</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3">
          {list.map((a, i) => {
            const v = varietyFor(a.id, data.unlocked)
            const sp = speciesFor(a, i, v)
            const pts = data.plantBest[a.id] ?? 0
            const lvl = levelOf(pts)
            const more = nextLevelIn(pts)
            return (
              <li key={a.id} className="rounded-2xl bg-leaf-50 p-3 text-center">
                <PlantArt species={sp} level={lvl} />
                <p className="font-semibold">{sp.name}</p>
                <p className="text-sm">{a.name}</p>
                <p className="text-sm text-muted">
                  {LEVELS[lvl].name}
                  {more !== undefined ? ` · ${more} drops to grow` : ' · fully grown'}
                </p>
              </li>
            )
          })}
        </ul>
      </section>

      {(['decoration', 'variety'] as const).map((kind) => (
        <section key={kind} aria-labelledby={`book-${kind}`} className="rounded-3xl border border-line bg-white p-5">
          <h2 id={`book-${kind}`} className="text-lg font-semibold">{kind === 'decoration' ? 'Garden treasures' : 'Rare varieties'}</h2>
          <ul className="mt-3 space-y-2">
            {COLLECTION.filter((c) => c.kind === kind).map((c) => {
              const when = data.unlocked[c.id]
              return (
                <li key={c.id} className={`flex items-center gap-3 rounded-2xl p-3 ${when ? 'bg-leaf-50' : 'border border-dashed border-[#c9c9cf]'}`}>
                  <span aria-hidden="true" className={`text-3xl ${when ? '' : 'opacity-30 grayscale'}`}>{c.icon}</span>
                  <div className="flex-1">
                    <p className="font-semibold">
                      {when ? c.name : 'Still to discover'}
                      <span className="sr-only">{when ? ', found' : ''}</span>
                    </p>
                    <p className="text-sm text-muted">{when ? `${c.reason} Found ${formatShort(when)}.` : c.hint}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <section aria-labelledby="book-harvests" className="rounded-3xl border border-line bg-white p-5">
        <h2 id="book-harvests" className="text-lg font-semibold">Past bouquets</h2>
        {data.harvests.length ? (
          <ul className="mt-2 space-y-1">
            {[...data.harvests].reverse().map((h) => (
              <li key={h.weekStart}>
                <span className="text-muted">Week of {formatShort(h.weekStart)}:</span> {h.blooms} blooms on my own, {h.help} with help, {h.rain} rain{' '}
                {h.rain === 1 ? 'day' : 'days'}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">Your first bouquet will appear after your first harvest.</p>
        )}
      </section>
    </div>
  )
}
