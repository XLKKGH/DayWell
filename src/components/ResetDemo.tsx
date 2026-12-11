import { useState } from 'react'
import { useStore } from '../data/store'
import { useAnnounce } from './Announcer'

/** Two-step reset, without a browser dialog. */
export function ResetDemo() {
  const { resetDemo } = useStore()
  const announce = useAnnounce()
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-12 rounded-xl px-4 text-muted underline underline-offset-2"
      >
        Reset demo data
      </button>
    )
  }
  return (
    <div role="group" aria-label="Confirm reset" className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-lavender-200">
      <p>This replaces everything with fresh sample data. Your entries will be removed.</p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => {
            resetDemo()
            setConfirming(false)
            announce('Demo data has been reset.')
          }}
          className="min-h-12 flex-1 rounded-xl bg-lavender-700 px-4 font-semibold text-white"
        >
          Yes, reset
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="min-h-12 flex-1 rounded-xl px-4 font-semibold ring-1 ring-lavender-200"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
