import type { Species } from '../data/garden'

const STEM = '#6a8f5e'
const LEAF = '#95b07c'

/** level 0–5 (seed → full bloom). bloomToday adds sparkles; watered shows a drop. */
export function PlantArt({ species, level, today }: { species: Species; level: number; today?: 'independent' | 'assisted' | 'not_done' }) {
  const ground = 108
  const h = [0, 26, 46, 64, 74, 80][level]
  const top = ground - h
  const flowerR = level === 5 ? 15 : 12
  return (
    <svg viewBox="0 0 100 120" className="h-32 w-full" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy={ground + 4} rx="28" ry="7" fill="#9a7b5c" opacity="0.35" />
      {level === 0 ? (
        <ellipse cx="50" cy={ground - 1} rx="7" ry="5" fill="#a4805a" />
      ) : (
        <g>
          <path d={`M50 ${ground} C 46 ${ground - h * 0.4}, 54 ${ground - h * 0.7}, 50 ${top}`} stroke={STEM} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M50 ${ground - h * 0.3} q -22 -4 -26 -22 q 18 0 26 22Z`} fill={LEAF} />
          {level >= 2 && <path d={`M50 ${ground - h * 0.5} q 22 -6 26 -24 q -19 2 -26 24Z`} fill={LEAF} />}
          {level === 3 && <ellipse cx="50" cy={top - 7} rx="7" ry="11" fill={LEAF} />}
          {level >= 4 && (
            <g>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse key={a} cx="50" cy={top - flowerR} rx={flowerR * 0.55} ry={flowerR} fill={species.petal} stroke="#00000014" transform={`rotate(${a} 50 ${top})`} />
              ))}
              <circle cx="50" cy={top} r={flowerR * 0.5} fill={species.center} />
            </g>
          )}
        </g>
      )}
      {today === 'independent' && (
        <g fill="#e9b949">
          <path d="M18 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
          <path d="M82 22 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" />
          <path d="M84 70 l1.4 3.5 3.5 1.4 -3.5 1.4 -1.4 3.5 -1.4 -3.5 -3.5 -1.4 3.5 -1.4z" />
        </g>
      )}
      {(today === 'independent' || today === 'assisted') && (
        <path d="M22 70 c -4 6 -4 10 0 10 c 4 0 4 -4 0 -10z" fill="#7fb3d5" />
      )}
    </svg>
  )
}
