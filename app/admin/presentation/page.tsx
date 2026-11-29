'use client'
import { useEffect, useState } from 'react'
import AdminNav from '@/app/admin/AdminNav'
import { adminApi } from '@/lib/adminApi'
import { PUBLIC_PAGES } from '@/lib/sitePresentation'
export default function PresentationPage() {
  const [hidden,setHidden] = useState<string[]>([])
  const [ready,setReady] = useState(false)
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  useEffect(() => {adminApi.get('site_settings',1).then(s => {
    if (!Array.isArray(s?.hidden_pages)) throw new Error('Apply the site-presentation SQL migration first.')
    setHidden(s.hidden_pages);setReady(true)
  }).catch(e => setMessage(e.message))},[])
  async function save() {
    setBusy(true)
    try {await adminApi.update('site_settings',1,{hidden_pages:hidden});setMessage('Saved. Refresh the public site to see the changes.')}
    catch(e) {setMessage(e instanceof Error ? e.message : 'Could not save')}
    finally {setBusy(false)}
  }
  return <div className="flex min-h-screen"><AdminNav/><main className="min-w-0 flex-1 p-6 md:p-10"><div className="mx-auto max-w-3xl space-y-6">
    <h1 className="type-h2">Page Visibility</h1>
    <p>Uncheck sections you are not ready to show. Their public pages, menu links and search results will be hidden; your content stays in admin.</p>
    {message && <p role="status">{message}</p>}
    {ready && <><fieldset disabled={busy} className="grid gap-4 rounded-xl border border-ink-100 p-6 sm:grid-cols-2"><legend className="px-2">Visible pages</legend>
      {PUBLIC_PAGES.map(([path,label]) => <label className="flex gap-3" key={path}><input type="checkbox" checked={!hidden.includes(path)} onChange={e => setHidden(current => e.target.checked ? current.filter(p => p !== path) : [...current,path])}/>{label}</label>)}
    </fieldset><button disabled={busy} onClick={save} className="rounded-lg bg-ink-900 px-6 py-3 text-paper">{busy ? 'Saving…' : 'Save visibility'}</button></>}
  </div></main></div>
}
