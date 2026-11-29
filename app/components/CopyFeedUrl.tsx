'use client'
import { useState } from 'react'
export default function CopyFeedUrl({url}: {url: string}) {
  const [message,setMessage] = useState('')
  return <div className="space-y-3">
    <label className="block text-sm" htmlFor="feed-url">RSS subscription URL</label>
    <input id="feed-url" readOnly value={url} onFocus={e => e.target.select()} className="w-full rounded-lg border border-ink-100 bg-paper p-4 text-sm"/>
    <button type="button" className="rounded-lg bg-ink-900 px-5 py-3 text-paper" onClick={async () => {try {await navigator.clipboard.writeText(url);setMessage('Feed URL copied.')} catch {setMessage('Select the URL above and copy it manually.')}}}>Copy feed URL</button>
    {message && <p role="status" className="text-sm">{message}</p>}
  </div>
}
