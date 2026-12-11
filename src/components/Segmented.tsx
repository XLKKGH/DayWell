/** Pill-style single choice built on native radios. Unanswered stays undefined. */
export function Segmented<T extends string | number>({
  name,
  legend,
  visibleLegend,
  options,
  value,
  onChange,
  variant = 'solid',
}: {
  name: string
  legend: string
  /** Visible legend text when it differs from the spoken one. */
  visibleLegend?: string
  options: { value: T; label: string }[]
  value: T | undefined
  onChange: (v: T) => void
  variant?: 'solid' | 'soft'
}) {
  const solid = variant === 'solid'
  return (
    <fieldset>
      <legend className={solid ? 'mb-2 text-lg' : 'mb-2 text-lg font-medium'}>
        {visibleLegend ? (
          <>
            <span aria-hidden="true">{visibleLegend}</span>
            <span className="sr-only">{legend}</span>
          </>
        ) : (
          legend
        )}
      </legend>
      <div className={solid ? 'grid grid-cols-3 gap-2' : 'flex flex-wrap gap-1 [&>label]:px-4'}>
        {options.map((o) => {
          const checked = value === o.value
          const cls = solid
            ? checked
              ? 'bg-leaf-700 text-white border-leaf-700'
              : 'bg-white text-ink border-[#c9c9cf]'
            : checked
              ? 'bg-soft text-ink font-semibold border-[#c9c9cf]'
              : 'bg-white text-muted border-transparent'
          return (
            <label
              key={String(o.value)}
              className={`flex min-h-12 cursor-pointer items-center justify-center rounded-full border px-1 text-center whitespace-nowrap has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-700 ${cls}`}
            >
              <input type="radio" name={name} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              {checked && solid && <span aria-hidden="true" className="mr-1 hidden min-[400px]:inline">✓</span>}
              {o.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
