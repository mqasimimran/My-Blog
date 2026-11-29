'use client'

import SiteImage from '@/components/SiteImage'
import { useEffect, useState } from 'react'
import AdminNav from '@/app/admin/AdminNav'
import FeedbackCanvas, { type FComment } from '@/app/components/FeedbackCanvas'
import { adminApi } from '@/lib/adminApi'
import { uploadPrivateMedia, previewPrivateMedia } from '@/lib/privateMedia'
import { siteConfig } from '@/site.config'

type Board = { image_path?: string; version_label: string; client_project_id?: string; revoked: boolean; id: string; title: string; client_name: string | null; client_email: string | null; image_url: string; status: string; approved_name: string | null; public_token: string; created_at: string }
const field = 'border border-ink-300 bg-paper-raised px-3 py-2.5 text-sm text-ink-900 outline-none focus:border-accent-600'

// Admin -> Design Feedback: upload a design, send the client the link, reply and resolve their comments.
export default function FeedbackAdmin() {
  const [rooms, setRooms] = useState<{ id: string; title: string }[]>([])
  const [roomId, setRoomId] = useState('')
  const [version, setVersion] = useState('Version 1')
  const [boards, setBoards] = useState<Board[]>([])
  const [open, setOpen] = useState<Board | null>(null)
  const [comments, setComments] = useState<FComment[]>([])
  const [f, setF] = useState({ title: '', client_name: '', client_email: '' })
  const [file, setFile] = useState<File | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const load = async () => { await adminApi.list('feedback_boards', { orderBy: 'created_at', ascending: false })
      .then((rows: Board[]) => setBoards(rows || []))
      .catch(() => setMsg('Could not load. Has the latest SQL update been run?')) }
  const loadComments = async (id: string) => setComments((((await adminApi.list('feedback_comments', { orderBy: 'created_at', ascending: true })) as (FComment & { board_id: string })[]) || []).filter((c) => c.board_id === id))
  useEffect(() => { load(); adminApi.list('client_projects').then(setRooms).catch(() => setMsg('Could not load client rooms.')) }, [])
  async function create(e: React.FormEvent) {
    e.preventDefault(); if (!f.title.trim() || !version.trim() || !file) return setMsg('Add a title, version label and design image.')
    setBusy(true)
    try {
      const path = await uploadPrivateMedia(file)
      await adminApi.insert('feedback_boards', { title: f.title.trim(), client_name: f.client_name.trim() || null, client_email: f.client_email.trim() || null, image_url: '', image_path: path, version_label: version.trim() || 'Version 1', client_project_id: roomId || null })
      setF({ title: '', client_name: '', client_email: '' }); setFile(null); setMsg('Created. Copy the review link, or share the client project link for the whole room.'); await load()
    } catch (error) { setMsg(error instanceof Error ? error.message : 'Could not create review.') }
    finally { setBusy(false) }
  }
  return (
    <div className="flex min-h-screen">
      <AdminNav />
      <main className="min-w-0 flex-1 px-6 py-10 md:px-12">
        <h1 className="text-4xl text-ink-900">Client review rooms</h1>
        <p className="mt-2 text-sm text-ink-500">Upload a design and send the client its private link. Clients can comment on individual designs and approve a specific version. Anyone with the link can access it; revoke access when finished.</p>
        {msg && <p role="status" className="mt-4 text-sm text-ink-700">{msg}</p>}
        {!open && (
          <>
            <form onSubmit={create} className="mt-8 grid gap-3 border border-ink-100 bg-paper-raised p-5 md:grid-cols-5">
              <select aria-label="Client room" value={roomId} onChange={e => setRoomId(e.target.value)} className={field}><option value="">Standalone review</option>{rooms.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}</select>
              <input aria-label="Version label" value={version} onChange={e => setVersion(e.target.value)} className={field} placeholder="Version 1" />
              <input aria-label="Title" placeholder="Title, e.g. Logo concepts v1" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} className={`${field} md:col-span-2`} />
              <input aria-label="Client name" placeholder="Client name" value={f.client_name} onChange={(e) => setF({ ...f, client_name: e.target.value })} className={field} />
              <input aria-label="Client email" placeholder="Client email" value={f.client_email} onChange={(e) => setF({ ...f, client_email: e.target.value })} className={field} />
              <label className="flex cursor-pointer items-center justify-center border border-dashed border-ink-300 px-3 text-xs text-ink-700">{file ? file.name : 'Choose design image'}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>
              <button type="submit" disabled={busy} className="bg-ink-900 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-paper hover:bg-accent-600 md:col-span-5 md:justify-self-start">{busy ? 'Uploading...' : 'Create review'}</button>
            </form>
            <ul className="mt-8 divide-y divide-ink-100 border-y border-ink-100">
              {boards.length === 0 && <li className="py-4 text-sm text-ink-500">No reviews yet.</li>}
              {boards.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-4 py-3 text-sm">
                  <SiteImage sizes="64px" src={b.image_path ? null : b.image_url} alt="" className="h-12 w-16 object-cover" /><span className="flex-1 text-ink-900">{b.title} · {b.version_label}{b.revoked ? ' (access revoked)' : ''}{b.client_name ? ` \u00b7 ${b.client_name}` : ''}</span>
                  <span className={`text-xs uppercase tracking-[0.08em] ${b.status === 'approved' ? 'text-success' : 'text-warning'}`}>{b.status === 'approved' ? `Approved by ${b.approved_name}` : 'Open'}</span>
                  <button onClick={async () => { try { setOpen({ ...b, image_url: b.image_path ? await previewPrivateMedia(b.image_path) : b.image_url }); await loadComments(b.id) } catch { setMsg('Could not open review.') } }} className="text-xs uppercase tracking-[0.08em] text-ink-700">Open</button>
                  <button onClick={() => { navigator.clipboard.writeText(`${siteConfig.url}/feedback/${b.public_token}`); setMsg('Link copied.') }} className="text-xs uppercase tracking-[0.08em] text-ink-700">Copy link</button>
                  <button onClick={() => { setRoomId(b.client_project_id || ''); setF({ title: b.title, client_name: b.client_name || '', client_email: b.client_email || '' }); setVersion(''); setFile(null); setMsg('Choose a new image and version label. The previous review stays unchanged.'); window.scrollTo(0, 0) }} className="text-xs text-ink-700">New version</button>
                  <button onClick={async () => { try { await adminApi.update('feedback_boards', b.id, { revoked: !b.revoked }); await load() } catch { setMsg('Could not update access.') } }} className="text-xs text-ink-700">{b.revoked ? 'Restore access' : 'Revoke access'}</button>
                  <button onClick={async () => { if (confirm(`Delete "${b.title}" and its comments?`)) { await adminApi.remove('feedback_boards', b.id); load() } }} className="text-xs uppercase tracking-[0.08em] text-ink-500 hover:text-error">Delete</button>
                </li>))}
            </ul>
          </>
        )}
        {open && (
          <section className="mt-8">
            <button onClick={() => { setOpen(null); load() }} className="text-sm text-ink-500 underline">&larr; All reviews</button>
            <h2 className="mt-4 text-2xl font-medium text-ink-900">{open.title}</h2>
            <div className="mt-6"><FeedbackCanvas imageUrl={open.image_url} comments={comments} canAdd={open.status !== 'approved' && !open.revoked} ownerName={`${siteConfig.firstName} (you)`}
              onAdd={async (x, y, body) => { await adminApi.insert('feedback_comments', { board_id: open.id, x, y, body, from_owner: true, author_name: siteConfig.firstName }); await loadComments(open.id); return true }}
              onResolve={async (c) => { await adminApi.update('feedback_comments', c.id, { resolved: true }); loadComments(open.id) }} /></div>
          </section>
        )}
      </main>
    </div>
  )
}
