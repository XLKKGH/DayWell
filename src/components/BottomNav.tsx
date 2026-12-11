import type { ComponentType, SVGProps } from 'react'
import { GoalIcon, HealingIcon, HomeIcon, ProgressIcon } from './Icons'

export type Tab = 'home' | 'goals' | 'progress' | 'healing'

const TABS: { id: Tab; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'goals', label: 'Goals', Icon: GoalIcon },
  { id: 'progress', label: 'Progress', Icon: ProgressIcon },
  { id: 'healing', label: 'Healing', Icon: HealingIcon },
]

export function BottomNav({ current, onChange }: { current: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-lavender-100 bg-white/95 backdrop-blur print:hidden"
    >
      <ul className="mx-auto flex max-w-xl justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ id, label, Icon }) => {
          const active = id === current
          return (
            <li key={id} className="flex-1">
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-16 w-full flex-col items-center justify-center gap-0.5 rounded-xl text-sm font-medium ${
                  active ? 'text-lavender-700' : 'text-muted'
                }`}
              >
                <Icon />
                <span className={active ? 'underline decoration-2 underline-offset-4' : ''}>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
