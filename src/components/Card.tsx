import type { ReactNode } from 'react'

export function Card({
  children,
  className = '',
  labelledBy,
}: {
  children: ReactNode
  className?: string
  labelledBy?: string
}) {
  return (
    <section aria-labelledby={labelledBy} className={`rounded-3xl bg-white p-5 shadow-sm ring-1 ring-lavender-100 ${className}`}>
      {children}
    </section>
  )
}
