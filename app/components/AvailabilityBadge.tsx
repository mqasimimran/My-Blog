'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useLocale } from '@/app/components/LocaleProvider'

export default function AvailabilityBadge({light=false}:{light?:boolean}) {
  const { tx } = useLocale()
  const [available, setAvailable] = useState(false)
  const [message, setMessage] = useState('')
  const [replyTime,setReplyTime] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchStatus() {
      const { data, error } = await supabase.from('site_settings').select('available_for_work, availability_message, reply_time').eq('id', 1).single()
      if (!error && data) {
        setAvailable(data.available_for_work)
        setReplyTime(data.reply_time || '')
        setMessage(data.availability_message || 'Available for new projects')
      }
      setIsLoading(false)
    }
    fetchStatus()
  }, [])

  if (isLoading || !available) return null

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
