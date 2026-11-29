'use client';
import { useEffect, useState } from 'react';
import MediaPicker from '@/app/components/admin/MediaPicker';
import Link from 'next/link';
import AdminNav from '@/app/admin/AdminNav';
import { adminApi } from '@/lib/adminApi';
import { adminStorage } from '@/lib/adminStorage';
import { studioKinds, studioError, type StudioEntry, type StudioKind } from '@/lib/portfolioStudio';
const empty = { id: '', kind: 'video' as StudioKind, title: '', description: '', category: '', target_path: '', url: '', cover_url: '', before_url: '', images: [] as string[], published: false, publish_at: null as string | null, order_index: 0 };
type Work = {
    id: string;
    title: string;
    slug?: string;
    featured: boolean;
    published: boolean;
    publish_at?: string | null;
    feature_image?: string;
    images?: string[];
    description?: string;
    problem?: string;
    approach?: string;
    outcome?: string;
};
export default function PortfolioStudio() {
    const [rows, setRows] = useState<StudioEntry[]>([]), [form, setForm] = useState(empty), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [work, setWork] = useState<Work[]>([]), [table, setTable] = useState('projects'), [paths, setPaths] = useState<{
        value: string;
        label: string;
    }[]>([]);
    const input = 'mt-1 w-full rounded-lg border border-ink-100 bg-paper p-3 text-ink-900';
    useEffect(() => { adminApi.list('portfolio_entries', { orderBy: 'order_index' }).then(setRows).catch(() => setMessage('Apply the portfolio-studio migration, then refresh.')); Promise.all(['projects', 'articles', 'services', 'designs', 'client_logos', 'design_campaigns'].map(t => adminApi.list(t))).then(([p, a, s, d, c, campaigns]) => setPaths([...p.map((x: Work) => ({ value: '/projects/' + x.slug, label: 'Project: ' + x.title })), ...a.map((x: Work) => ({ value: '/blog/' + x.slug, label: 'Article: ' + x.title })), ...s.map((x: {
            slug: string;
            name: string;
        }) => ({ value: '/services/' + x.slug, label: 'Service: ' + x.name })), ...d.map((x: Work) => ({ value: '/design?item=' + x.id, label: 'Design: ' + x.title })), ...c.map((x: {
            slug: string;
            id: string;
            name: string;
        }) => ({ value: '/design/clients/' + (x.slug || x.id), label: 'Client: ' + x.name })), ...campaigns.map((x: {
            id: string;
            client_id: string;
            title: string;
        }) => ({ value: '/design/clients/' + (c.find((v: {
                id: string;
            }) => v.id === x.client_id)?.slug || x.client_id) + '/campaigns/' + x.id, label: 'Campaign: ' + x.title }))])).catch(() => setMessage('Could not load page choices. Refresh and try again.')); }, []);
    useEffect(() => { adminApi.list(table, { orderBy: 'created_at', ascending: false }).then(setWork).catch(() => setMessage('Could not load projects/designs.')); }, [table]);
    async function save(e: React.FormEvent) { e.preventDefault(); const error = studioError(form); if (error) {
        setMessage(error);
        return;
    } setBusy(true); try {
        const { id, ...data } = form;
        const saved = id ? await adminApi.update('portfolio_entries', id, data) : await adminApi.insert('portfolio_entries', data);
        setRows(r => [...r.filter(x => x.id !== id), ...saved]);
        setForm(empty);
        setMessage('Saved. Published entries appear when their scheduled time arrives.');
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Save failed');
    }
    finally {
        setBusy(false);
    } }
    async function upload(file: File | undefined) { if (!file)
        return; setBusy(true); try {
        const name = 'studio_' + crypto.randomUUID() + '.' + file.name.split('.').pop();
        const { data, error } = await adminStorage.from('blog-images').upload(name, file);
        if (error)
            throw error;
        const url = adminStorage.from('blog-images').getPublicUrl(data!.path).data.publicUrl;
        setForm(f => ({ ...f, cover_url: url }));
        setMessage('Image uploaded. Save the entry to attach it.');
    }
    catch (e) {
        setMessage(String(e));
    }
    finally {
        setBusy(false);
    } }
    async function updateWork(item: Work, change: Partial<Work>) { setBusy(true); try {
        await adminApi.update(table, item.id, change);
        setWork(w => w.map(x => x.id === item.id ? { ...x, ...change } : x));
        setMessage('Work updated. A future schedule requires Published to be checked.');
    }
    catch (e) {
        setMessage(String(e));
    }
    finally {
        setBusy(false);
    } }
    function localDate(v: string | null | undefined) { if (!v)
        return ''; const d = new Date(v); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
    return <div className="flex min-h-screen"><AdminNav /><main className="min-w-0 flex-1 p-6 md:p-10"><h1 className="type-h2">Portfolio studio</h1><p className="mt-3 max-w-3xl text-ink-500">Manage video edits, experiments, digital desk updates, comparisons, Instagram grids and connections between your work.</p><nav className="my-5 flex flex-wrap gap-5 underline"><Link href="/admin/media">Media library</Link><Link href="/admin/portfolio/health">Health check</Link><Link href="/admin/services">Packages & FAQs</Link><Link href="/admin/settings">Availability</Link></nav>{message && <p role="status" className="my-5 rounded-lg border border-ink-100 p-4">{message}</p>}
 <div className="grid items-start gap-10 xl:grid-cols-2"><section><h2 className="type-h3">Entries</h2><button type="button" onClick={() => setForm(empty)} className="my-4 underline">New entry</button>{rows.length === 0 && <p className="text-ink-500">No entries yet. Start with a video or an experiment.</p>}{rows.map(r => <article key={r.id} className="border-t border-ink-100 py-4"><p className="type-meta">{r.kind} · {r.published ? (r.publish_at && new Date(r.publish_at) > new Date() ? 'Scheduled' : 'Published') : 'Draft'}</p><h3 className="mt-2 font-semibold">{r.title}</h3><button type="button" className="mt-3 underline" onClick={() => setForm({ ...empty, ...r })}>Edit</button></article>)}</section>
 <form onSubmit={save} className="space-y-4 rounded-xl border border-ink-100 p-5"><h2 className="type-h3">{form.id ? 'Edit entry' : 'Create entry'}</h2><label className="block">Type<select className={input} value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value as StudioKind })}>{studioKinds.map(k => <option key={k}>{k}</option>)}</select></label><label className="block">Title<input required maxLength={160} className={input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/></label><label className="block">Description / what changed<textarea rows={4} className={input} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label><label className="block">Category<input placeholder="e.g. Reels, Building, Learning, Reading" className={input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}/></label>
 {['related', 'comparison', 'grid'].includes(form.kind) && <label className="block">Show on page<select required className={input} value={form.target_path} onChange={e => setForm({ ...form, target_path: e.target.value })}><option value="">Choose a page</option>{paths.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select></label>}
 {!['comparison', 'grid'].includes(form.kind) && <label className="block">{form.kind === 'video' ? 'YouTube / Instagram video URL' : 'Destination URL'}<input list="studio-pages" className={input} value={form.url} onChange={e => setForm({ ...form, url: e.target.value })}/><datalist id="studio-pages">{paths.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</datalist></label>}
 <label className="block">{form.kind === 'comparison' ? 'After image URL' : 'Cover image URL'}<input className={input} value={form.cover_url} onChange={e => setForm({ ...form, cover_url: e.target.value })}/></label><label className="block text-sm">Upload cover / after image<input type="file" accept="image/*" disabled={busy} className={input} onChange={e => upload(e.target.files?.[0])}/></label><MediaPicker onSelect={url => setForm({ ...form, cover_url: url })}/>
 {form.kind === 'comparison' && <label className="block">Before image URL<input required className={input} value={form.before_url} onChange={e => setForm({ ...form, before_url: e.target.value })}/><MediaPicker onSelect={url => setForm({ ...form, before_url: url })}/></label>}
 {form.kind === 'grid' && <label className="block">Tile image URLs: one per line, left to right, top to bottom<textarea rows={8} className={input} value={form.images.join('\n')} onChange={e => setForm({ ...form, images: e.target.value.split('\n') })}/><span className="text-xs">Use 3, 6, 9 or 12 separate tiles.</span></label>}
 <label className="block">Display order<input type="number" className={input} value={form.order_index} onChange={e => setForm({ ...form, order_index: Number(e.target.value) })}/></label><label className="block">Publish at (your local time)<input type="datetime-local" className={input} value={localDate(form.publish_at)} onChange={e => setForm({ ...form, publish_at: e.target.value ? new Date(e.target.value).toISOString() : null })}/></label><label className="flex gap-3"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })}/>Published / ready for schedule</label><button disabled={busy} className="rounded-lg bg-ink-900 px-5 py-3 text-paper disabled:opacity-50">{busy ? 'Saving…' : 'Save entry'}</button></form></div>
 <section className="mt-16"><h2 className="type-h3">Curate & schedule existing work</h2><p className="mt-2 text-ink-500">Aim for up to four complete featured projects. Blog scheduling is in the article editor. Scheduling uses your local timezone and is enforced by the database.</p><select aria-label="Work type" className={input} value={table} onChange={e => setTable(e.target.value)}><option value="projects">Projects</option><option value="designs">Designs</option></select>{work.map(w => <div key={w.id} className="grid gap-4 border-b border-ink-100 py-5 md:grid-cols-2"><div><h3 className="font-semibold">{w.title}</h3><Link className="text-sm underline" href={`/admin/${table}/edit/${w.id}`}>Edit cover & case study</Link></div><div className="flex flex-wrap items-center gap-4"><label><input disabled={busy} type="checkbox" checked={w.featured} onChange={e => updateWork(w, { featured: e.target.checked })}/> Featured</label><label><input disabled={busy} type="checkbox" checked={w.published} onChange={e => updateWork(w, { published: e.target.checked })}/> Published</label><label className="text-sm">Publish at<input disabled={busy} type="datetime-local" className={input} value={localDate(w.publish_at)} onChange={e => updateWork(w, { publish_at: e.target.value ? new Date(e.target.value).toISOString() : null })}/></label></div></div>)}</section>
 </main></div>;
}
