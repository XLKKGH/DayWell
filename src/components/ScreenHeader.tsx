import { forwardRef, type ReactNode } from 'react'

export const ScreenHeader = forwardRef<HTMLHeadingElement, { title: string; subtitle?: ReactNode }>(
  function ScreenHeader({ title, subtitle }, ref) {
    return (
      <header className="pt-6 pb-2">
        <p className="font-serif text-lg font-semibold text-lavender-700" aria-hidden="true">
          DayWell
        </p>
        <h1 ref={ref} tabIndex={-1} className="font-serif text-3xl font-semibold outline-none">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </header>
    )
  },
)
