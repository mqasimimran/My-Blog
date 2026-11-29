'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import SiteImage from '@/components/SiteImage'
import { timelineError, type TimelineStage } from '@/lib/projectTimeline'
export default function ProjectTimeline({table,id,slug}:{table:'projects'|'client_logos'|'design_campaigns';id?:string;slug?:string}) {
  const [stages,setStages] = useState<TimelineStage[]>([])
  useEffect(() => {
    let active = true
    supabase.from(table).select('timeline').eq(id ? 'id' : 'slug',id || slug || '').maybeSingle().then(({data}) => {
      if (active) setStages(data && !timelineError(data.timeline) ? data.timeline : [])
    })
    return () => { active = false }
  },[table,id,slug])
  if (!stages.length) return null
  return <section className="my-16 border-t border-ink-100 pt-10"><h2 className="type-h2">From brief to final work</h2><ol className="mt-10 space-y-12">{stages.map((s,i) => <li key={i} className="grid gap-6 md:grid-cols-12"><div className="md:col-span-4"><p className="type-meta">{String(i+1).padStart(2,'0')}</p><h3 className="mt-2 text-2xl font-medium">{s.title}</h3><p className="mt-4 whitespace-pre-line text-ink-700">{s.text}</p></div>{s.image_url && <SiteImage src={s.image_url} alt={s.title} loading="lazy" className="max-h-[36rem] w-full object-contain md:col-span-8" sizes="(min-width:768px) 60vw, 100vw" />}</li>)}</ol></section>
}
