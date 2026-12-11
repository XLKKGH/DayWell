const COLORS = ['#e8b4b8', '#f2d16b', '#cfe3c7', '#f0c27b', '#c7b6e6', '#ffffff']

/** A bouquet with one flower per bloom (capped for space). Decorative; numbers are given in text. */
export function BouquetArt({ blooms, help }: { blooms: number; help: number }) {
  const flowers = Math.min(blooms, 14)
  const sprigs = Math.min(help, 8)
  return (
    <svg viewBox="0 0 160 150" className="h-36 w-full" aria-hidden="true" focusable="false">
      {Array.from({ length: sprigs }, (_, i) => {
        const a = -60 + (i * 120) / Math.max(1, sprigs - 1)
        return <path key={`s${i}`} d="M80 120 q 0 -40 0 -70" stroke="#95b07c" strokeWidth="5" strokeLinecap="round" transform={`rotate(${a} 80 120)`} />
      })}
      {Array.from({ length: flowers }, (_, i) => {
        const a = -50 + (i * 100) / Math.max(1, flowers - 1)
        const len = 52 + ((i * 17) % 18)
        const rad = (a * Math.PI) / 180
        const x = 80 + Math.sin(rad) * len
        const y = 120 - Math.cos(rad) * len
        return (
          <g key={i}>
            <line x1="80" y1="120" x2={x} y2={y} stroke="#6a8f5e" strokeWidth="2.5" />
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx={x} cy={y - 6} rx="4.5" ry="7" fill={COLORS[i % COLORS.length]} stroke="#00000014" transform={`rotate(${r} ${x} ${y})`} />
            ))}
            <circle cx={x} cy={y} r="3.5" fill="#cf9f5a" />
          </g>
        )
      })}
      <path d="M62 112 L98 112 L90 146 L70 146 Z" fill="#e9dcc8" />
      <path d="M66 122 q 14 8 28 0" stroke="#d4878f" strokeWidth="3" fill="none" />
    </svg>
  )
}
