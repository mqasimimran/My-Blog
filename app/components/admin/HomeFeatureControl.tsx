'use client'
import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/adminApi'
import { adminStorage } from '@/lib/adminStorage'
import type { HomeFeature } from '@/lib/sitePresentation'
import { safeLink } from '@/lib/portfolioStudio'
import MediaPicker from './MediaPicker'

export default function HomeFeatureControl({kind, id, eligible, initialCover = ''}: {kind: HomeFeature['kind']; id: string; eligible: boolean; initialCover?: string}) {
  const [featured,setFeatured] = useState(false)
  const [cover,setCover] = useState(initialCover)
  const [ready,setReady] = useState(false)
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [open,setOpen] = useState(false)
  useEffect(() => {
    adminApi.get('site_settings',1).then(s => {
      if (!Array.isArray(s?.homepage_features)) throw new Error('Apply the site-presentation SQL migration first.')
      const saved = (s.homepage_features as HomeFeature[]).find(f => f.kind === kind && f.id === id)
      setFeatured(!!saved); setCover(saved?.cover_url || initialCover); setReady(true)
    }).catch(e => setMessage(e.message))
  },[kind,id,initialCover])
  async function save(enabled: boolean, url = cover) {
    if (url && !safeLink(url)) {setMessage('Use an HTTPS image URL or a local image path.');return}
    setBusy(true);setMessage('')
    try {
      // Re-read before each write so another card's saved selection is retained.
      const current = await adminApi.get('site_settings',1)
      if (!Array.isArray(current?.homepage_features)) throw new Error('Apply the site-presentation SQL migration first.')
      const list: HomeFeature[] = current.homepage_features
      const exists = list.some(f => f.kind === kind && f.id === id)
      const entry = {kind,id,cover_url:url}
      const next = enabled ? exists ? list.map(f => f.kind === kind && f.id === id ? entry : f) : [...list,entry] : list.filter(f => f.kind !== kind || f.id !== id)
      await adminApi.update('site_settings',1,{homepage_features:next})
      setFeatured(enabled);setCover(url)
      setMessage(enabled ? current.hidden_pages?.includes('/design') ? 'Saved, but Design is hidden. Enable it in Page Visibility to show this card.' : 'Saved — featured on homepage.' : 'Removed from homepage.')
    } catch(e) {setMessage(e instanceof Error ? e.message : 'Could not save.')} finally {setBusy(false)}
  }
  async function upload(file?: File) {
    if (!file) return
    setBusy(true);setMessage('Uploading…')
    try {
      const path = `homepage_${crypto.randomUUID()}.${file.name.split('.').pop()}`
      const {data,error} = await adminStorage.from('blog-images').upload(path,file)
      if (error || !data) throw error || new Error('Upload failed')
      setCover(adminStorage.from('blog-images').getPublicUrl(data.path).data.publicUrl)
      setMessage('Cover uploaded. Click Save cover to apply it.')
    } catch(e) {setMessage(e instanceof Error ? e.message : 'Upload failed')} finally {setBusy(false)}
  }
  return <div className="space-y-2">
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" disabled={!ready || busy || (!eligible && !featured)} onClick={() => void save(!featured)} aria-pressed={featured} className={`px-3 py-1 text-xs font-bold uppercase disabled:opacity-40 ${featured ? 'bg-accent-600 text-white' : 'bg-ink-100 text-ink-700'}`}>{busy ? 'Saving…' : featured ? '★ Featured' : '☆ Feature'}</button>
      <button type="button" disabled={!ready || busy} onClick={() => setOpen(!open)} className="text-xs underline">Homepage cover</button>
    </div>
    {!eligible && <p className="text-xs text-ink-500">{kind === 'client' ? 'Enable this client on Design before featuring it.' : 'Publish the campaign and enable its client on Design before featuring it.'}</p>}
    {message && <p role="status" className="max-w-sm text-xs">{message}</p>}
    {open && <fieldset disabled={busy} className="max-w-sm space-y-3 border border-ink-100 p-3">
      <label className="block text-xs">Homepage cover URL<input className="mt-1 w-full border border-ink-100 bg-paper p-2" value={cover} onChange={e => setCover(e.target.value)}/></label>
      <label className="block text-xs">Upload cover<input className="mt-2 block w-full" type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={e => void upload(e.target.files?.[0])}/></label>
      <MediaPicker onSelect={setCover}/>
      <p className="text-xs text-ink-500">Recommended: 1920 × 1080. Wide images display without cropping.</p>
      <button type="button" disabled={!eligible} onClick={() => void save(true)} className="bg-ink-900 px-3 py-2 text-xs text-paper">{featured ? 'Save cover' : 'Save cover & feature'}</button>
    </fieldset>}
  </div>
}
