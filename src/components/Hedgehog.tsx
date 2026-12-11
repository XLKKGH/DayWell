/** Pip, the garden companion. Purely decorative art; Pip's words are real text. */
export function HedgehogArt({ size = 72, mood = 'happy' }: { size?: number; mood?: 'happy' | 'sleepy' }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="74" rx="34" ry="5" fill="#000" opacity="0.08" />
      {/* spines */}
      <path d="M18 56 C 10 30, 40 8, 64 16 C 80 20, 86 36, 82 52 Z" fill="#8a6a50" />
      {[22, 30, 38, 46, 54, 62, 70].map((x, i) => (
        <path key={i} d={`M${x} ${30 - (i % 2) * 6} l 6 -10 l 4 12`} fill="#6f523c" />
      ))}
      {/* body + face */}
      <ellipse cx="54" cy="56" rx="30" ry="18" fill="#c9a27e" />
      <ellipse cx="78" cy="52" rx="16" ry="13" fill="#e8cfb3" />
      <circle cx="93" cy="52" r="3.5" fill="#3b2b22" />
      {mood === 'happy' ? (
        <circle cx="80" cy="47" r="2.6" fill="#3b2b22" />
      ) : (
        <path d="M77 47 q3 2 6 0" stroke="#3b2b22" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
      <ellipse cx="76" cy="55" rx="3.5" ry="2" fill="#f0a8a0" opacity="0.8" />
      <path d="M84 58 q4 3 7 0" stroke="#3b2b22" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="44" cy="72" rx="6" ry="3.5" fill="#a9845f" />
      <ellipse cx="66" cy="72" rx="6" ry="3.5" fill="#a9845f" />
    </svg>
  )
}

export function Companion({ line }: { line: string }) {
  return (
    <div className="flex items-end gap-2">
      <HedgehogArt />
      <div className="relative flex-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-line">
        <p className="text-sm font-semibold text-leaf-800">Pip</p>
        {/* Spoken via the shared live region when it changes, so not a live region itself. */}
        <p>{line}</p>
      </div>
    </div>
  )
}
