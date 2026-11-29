'use client';
import { useState } from 'react';
import SiteImage from '@/components/SiteImage';
export default function MediaPicker({ onSelect }: {
    onSelect: (url: string) => void;
}) {
    const [open, setOpen] = useState(false), [items, setItems] = useState<{
        url: string;
        title: string;
    }[]>([]), [query, setQuery] = useState(''), [message, setMessage] = useState('');
    async function show() { setOpen(true); setMessage('Loading…'); try {
        const r = await fetch('/api/admin/media-library');
        const j = await r.json();
        if (!r.ok)
            throw new Error(j.error);
        setItems(j.data);
        setMessage('');
    }
    catch (e) {
        setMessage(String(e));
    } }
    return <div><button type="button" className="my-3 underline" onClick={() => open ? setOpen(false) : show()}>{open ? 'Close library' : 'Choose from media library'}</button>{open && <div className="rounded-lg border border-ink-100 p-4"><input aria-label="Search library" placeholder="Search images" className="mb-3 w-full border border-ink-100 p-2" value={query} onChange={e => setQuery(e.target.value)}/>{message && <p role="status">{message}</p>}<div className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">{items.filter(x => /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(x.url) && x.title.toLowerCase().includes(query.toLowerCase())).map(x => <button type="button" className="border border-ink-100 p-2 text-left text-xs" key={x.url} onClick={() => { onSelect(x.url); setOpen(false); }}><SiteImage src={x.url} alt={x.title} className="h-24 w-full object-contain"/>{x.title}</button>)}</div></div>}</div>;
}
