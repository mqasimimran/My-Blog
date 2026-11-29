'use client'
import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/adminApi'
import { adminStorage } from '@/lib/adminStorage'
import { timelineError, type TimelineStage } from '@/lib/projectTimeline'
export default function TimelineEditor({table,id}:{table:'projects'|'client_logos'|'design_campaigns';id:string}) {
  const [stages,setStages] = useState<TimelineStage[]>([])
  const [message,setMessage] = useState('')
  const [loaded,setLoaded] = useState('')
  const ready = loaded === `${table}/${id}`
  const [busy,setBusy] = useState(false)
  useEffect(() => { let active=true; adminApi.get(table,id,'timeline').then(row => { if(active){ setStages(row.timeline || []); setLoaded(`${table}/${id}`) } }).catch(()=>setMessage('Apply the client review rooms migration to enable timelines.')); return()=>{active=false} },[table,id])
  const update = (i:number,fields:Partial<TimelineStage>) => setStages(current=>current.map((s,k)=>k===i?{...s,...fields}:s))
  async function upload(i:number,file:File) {
    setBusy(true)
    try {
      const path=`timeline/${crypto.randomUUID()}-${file.name.replace(/[^a-z0-9.]/gi,'-')}`
      const {error}=await adminStorage.from('blog-images').upload(path,file)
      if(error) throw error
      update(i,{image_url:adminStorage.from('blog-images').getPublicUrl(path).data.publicUrl})
    } catch {setMessage('Image upload failed.')} finally {setBusy(false)}
  }
  async function save() {
    const error=timelineError(stages); if(error){setMessage(error);return}
    setBusy(true)
    try {await adminApi.update(table,id,{timeline:stages});setMessage('Timeline saved. It appears with the published case study.')} catch {setMessage('Could not save timeline.')} finally {setBusy(false)}
  }
  return <details className="my-6 border border-ink-200 p-5"><summary className="cursor-pointer font-medium">Case-study timeline</summary><p className="mt-3 text-sm text-ink-500">Add stages in order. Images here are public when the case study is published; private drafts belong in Client review rooms.</p>{message && <p role="status" className="my-3 text-sm">{message}</p>}
    {ready && <div className="mt-5 space-y-5">{stages.map((s,i)=><div key={i} className="space-y-2 border-b border-ink-100 pb-5"><label className="block text-sm">Stage {i+1}<input className="mt-1 block w-full border border-ink-200 bg-paper p-2" value={s.title} onChange={e=>update(i,{title:e.target.value})} /></label><label className="block text-sm">What happened<textarea className="mt-1 block w-full border border-ink-200 bg-paper p-2" value={s.text} onChange={e=>update(i,{text:e.target.value})} /></label><label className="block text-sm">Image URL<input className="mt-1 block w-full border border-ink-200 bg-paper p-2" value={s.image_url} onChange={e=>update(i,{image_url:e.target.value})} /></label><label className="block text-sm">Upload stage image<input disabled={busy} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)upload(i,f);e.target.value=''}} /></label><div className="flex gap-4 text-sm"><button type="button" disabled={i===0 || busy} onClick={()=>setStages(current=>{const next=[...current];[next[i-1],next[i]]=[next[i],next[i-1]];return next})}>Move up</button><button type="button" disabled={busy} onClick={()=>setStages(current=>current.filter((_,k)=>k!==i))}>Remove</button></div></div>)}<div className="flex flex-wrap gap-4"><button type="button" disabled={busy || stages.length>=20} onClick={()=>setStages([...stages,{title:['Brief','Concepts','Revisions','Final work'][stages.length] || 'Stage',text:'',image_url:''}])}>+ Add stage</button><button type="button" disabled={busy} onClick={save} className="bg-ink-900 px-5 py-2 text-paper">{busy?'Saving…':'Save timeline'}</button></div></div>}
  </details>
}
