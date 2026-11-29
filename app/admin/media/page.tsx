'use client';
import { useEffect, useState } from 'react';
import AdminNav from '@/app/admin/AdminNav';
import { adminStorage } from '@/lib/adminStorage';
import SiteImage from '@/components/SiteImage';
type Asset = {
    id?: string;
    title: string;
    url: string;
    uses: {
        table: string;
        id: string;
        title: string;
    }[];
};
export default function MediaLibrary() {
    const [assets, setAssets] = useState<Asset[]>([]), [query, setQuery] = useState(''), [message, setMessage] = useState('Loading media…'), [busy, setBusy] = useState(false);
    async function load() { const res = await fetch('/api/admin/media-library'); const json = await res.json(); if (!res.ok)
        throw new Error(json.error); setAssets(json.data); setMessage(''); }
    useEffect(() => { let active = true; fetch('/api/admin/media-library').then(async (r) => { const j = await r.json(); if (!r.ok)
        throw new Error(j.error); return j; }).then(j => { if (active) {
        setAssets(j.data);
        setMessage('');
    } }).catch(e => { if (active)
        setMessage(String(e)); }); return () => { active = false; }; }, []);
    async function upload(file: File | undefined) { if (!file)
        return; setBusy(true); try {
        const name = 'library_' + crypto.randomUUID() + '.' + file.name.split('.').pop();
        const { data, error } = await adminStorage.from('blog-images').upload(name, file);
        if (error)
            throw error;
        const url = adminStorage.from('blog-images').getPublicUrl(data!.path).data.publicUrl;
        const res = await fetch('/api/admin/media-library', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: file.name, url }) });
        const json = await res.json();
        if (!res.ok)
            throw new Error(json.error);
        await load();
    }
    catch (e) {
        setMessage(String(e));
    }
    finally {
        setBusy(false);
    } }
    async function remove(a: Asset) { if (!confirm('Permanently delete this unused file from storage? Links outside this website may still use it.'))
        return; setBusy(true); try {
        const res = await fetch('/api/admin/media-library?id=' + a.id, { method: 'DELETE' });
        const json = await res.json();
        if (!res.ok)
            throw new Error(json.error);
        await load();
    }
    catch (e) {
        setMessage(String(e));
    }
    finally {
        setBusy(false);
    } }
    return <div className="flex min-h-screen"><AdminNav /><main className="min-w-0 flex-1 p-6 md:p-10"><h1 className="type-h2">Media library</h1><p className="mt-3 text-ink-500">Search images already used on the site and new uploads. Copy a URL to reuse an image. Usage includes drafts. Links outside this site and hardcoded assets are not tracked.</p><label className="my-5 block">Upload image<input disabled={busy} type="file" accept="image/*" className="ml-4" onChange={e => upload(e.target.files?.[0])}/></label><input aria-label="Search media" placeholder="Search title or URL" className="mb-6 w-full rounded-lg border border-ink-100 p-3" value={query} onChange={e => setQuery(e.target.value)}/>{message && <p role="status">{message}</p>}<div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{assets.filter(a => (a.title + ' ' + a.url).toLowerCase().includes(query.toLowerCase())).map(a => <article key={a.url} className="min-w-0 rounded-xl border border-ink-100 p-4"><SiteImage src={a.url} alt={a.title} className="h-40 w-full object-contain"/><h2 className="mt-3 break-words font-medium">{a.title}</h2><p className="my-2 break-all text-xs text-ink-500">{a.url}</p><button className="underline" type="button" onClick={() => navigator.clipboard.writeText(a.url).then(() => setMessage('URL copied')).catch(() => setMessage('Copy failed. Select the URL above manually.'))}>Copy URL</button><details className="my-3"><summary>{a.uses.length} content references</summary><ul className="mt-2 text-sm">{a.uses.map(u => <li key={u.table + u.id}>{u.table}: {u.title}</li>)}</ul></details>{a.id && <button type="button" disabled={busy || a.uses.length > 0} className="text-error underline disabled:opacity-40" onClick={() => remove(a)}>Delete unused file</button>}</article>)}</div>{!message && !assets.length && <p>No images yet. Upload your first file above.</p>}</main></div>;
}
