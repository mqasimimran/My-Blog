'use client'

import { usePresentation } from '@/app/components/PageVisibility'
import { useLocale } from '@/app/components/LocaleProvider'

export default function AvailabilityBadge({light=false}:{light?:boolean}) {
  const { tx } = useLocale()
  const { available_for_work: available, availability_message: message = 'Available for new projects', reply_time: replyTime = '' } = usePresentation()
  if (!available) return null

  // The dot is a real status signal (availability), not decoration, so it is the one place green appears.
  return (
    <p className={`inline-flex flex-wrap items-center justify-center gap-2.5 text-sm font-medium ${light ? 'text-white/90' : 'text-ink-700'}`}>
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
      </span>
      {tx(message)}{replyTime && <span>· {replyTime}</span>}
    </p>
  )
}
