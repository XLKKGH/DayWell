import type { Ref } from 'react'
import { Card } from '../components/Card'
import { ScreenHeader } from '../components/ScreenHeader'

export function Placeholder({ title, headingRef }: { title: string; headingRef: Ref<HTMLHeadingElement> }) {
  return (
    <>
      <ScreenHeader ref={headingRef} title={title} />
      <Card>
        <p>This screen is coming in a later step.</p>
      </Card>
    </>
  )
}
