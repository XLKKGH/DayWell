import { forwardRef, type ReactNode } from 'react'

/** Every tab is its own page with one h1 that receives focus on tab change. */
export const PageTitle = forwardRef<HTMLHeadingElement, { eyebrow?: string; title: string; right?: ReactNode }>(
  function PageTitle({ eyebrow, title, right }, ref) {
    return (
      <header className="flex items-start justify-between gap-3 pt-6">
        <div>
          {eyebrow && <p className="text-muted">{eyebrow}</p>}
          <h1 ref={ref} tabIndex={-1} className="text-2xl font-semibold outline-none">
            {title}
          </h1>
        </div>
        {right}
      </header>
    )
  },
)
