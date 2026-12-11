import { useCallback, useEffect, useRef, useState } from 'react'

// Minimal typing for the browser's built-in Web Speech API (no external AI service).
interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> ; resultIndex: number }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
  start: () => void
  stop: () => void
}

function getCtor(): (new () => Recognition) | undefined {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition || w.webkitSpeechRecognition) as (new () => Recognition) | undefined
}

/** Dictation into a text field using the browser's speech recognition. */
export function useDictation(onText: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<Recognition | null>(null)
  const supported = typeof window !== 'undefined' && !!getCtor()

  useEffect(() => () => rec.current?.stop(), [])

  const start = useCallback(() => {
    const Ctor = getCtor()
    if (!Ctor) return
    const r = new Ctor()
    r.lang = 'en-US'
    r.interimResults = false
    r.continuous = true
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim())
      }
    }
    r.onerror = (e) => setError(e.error === 'not-allowed' ? 'Microphone permission was not given.' : 'Voice input stopped.')
    r.onend = () => setListening(false)
    rec.current = r
    setError(null)
    r.start()
    setListening(true)
  }, [onText])

  const stop = useCallback(() => {
    rec.current?.stop()
    setListening(false)
  }, [])

  return { supported, listening, error, start, stop }
}
