import { describeGarden, plantStages } from '../data/garden'
import { useStore } from '../data/store'

const PETALS = ['#e2b6ad', '#e6cd86', '#e2b6ad', '#d9c2e6', '#e6cd86']
const STEM = '#6a8f5e'
const LEAF = '#95b07c'

function Plant({ x, ground, stage, color }: { x: number; ground: number; stage: number; color: string }) {
  if (stage === 0) {
    return (
      <g>
        <ellipse cx={x} cy={ground - 2} rx={16} ry={6} fill="#b7c9a5" />
        <ellipse cx={x} cy={ground - 6} rx={5} ry={4} fill="#a4805a" />
      </g>
    )
  }
  const height = [0, 40, 85, 130, 150][stage]
  const top = ground - height
  return (
    <g>
      <path d={`M${x} ${ground} C ${x - 4} ${ground - height * 0.4}, ${x + 4} ${ground - height * 0.7}, ${x} ${top}`} stroke={STEM} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* leaves */}
      <path d={`M${x} ${ground - height * 0.35} q -40 -8 -48 -40 q 34 0 48 40Z`} fill={LEAF} />
      {stage >= 2 && <path d={`M${x} ${ground - height * 0.55} q 40 -10 50 -45 q -36 4 -50 45Z`} fill={LEAF} />}
      {stage === 1 && <path d={`M${x} ${ground - height * 0.6} q 26 -6 30 -28 q -22 2 -30 28Z`} fill={LEAF} />}
      {stage === 3 && <ellipse cx={x} cy={top - 14} rx={14} ry={22} fill={LEAF} />}
      {stage === 4 && (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={x} cy={top - 36} rx={20} ry={30} fill={color} transform={`rotate(${a} ${x} ${top})`} />
          ))}
          <circle cx={x} cy={top} r={14} fill="#cf9f5a" />
        </g>
      )}
    </g>
  )
}

export function Garden() {
  const { data } = useStore()
  const stages = plantStages(data.gardenBest)
  const description = describeGarden(stages)
  const ground = 300
  const xs = [80, 200, 320, 440, 560]

  return (
    <section aria-labelledby="garden-heading" className="rounded-3xl bg-leaf-50 p-5">
      <h2 id="garden-heading" className="text-lg font-semibold">
        My little garden
      </h2>
      <p className="text-sm text-muted">Growing at your own pace</p>
      <svg viewBox="0 0 640 330" role="img" aria-label={`Your garden. ${description}`} className="mt-2 w-full">
        <circle cx={560} cy={70} r={40} fill="#f0dca4" />
        <path d="M0 250 C 120 200, 220 210, 330 260 S 540 280, 640 240 L 640 330 L 0 330 Z" fill="#d3dfc4" />
        {stages.map((s, i) => (
          <Plant key={i} x={xs[i]} ground={ground - (i % 2 ? 0 : 20)} stage={s} color={PETALS[i]} />
        ))}
      </svg>
      <p className="mt-1 text-center">Every little step matters.</p>
    </section>
  )
}
