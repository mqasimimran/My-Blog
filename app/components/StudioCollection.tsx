'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { safeLink, type StudioEntry, type StudioKind } from '@/lib/portfolioStudio';
import ExternalVideo from './ExternalVideo';
import InstagramGrid from './InstagramGrid';
import BeforeAfterSlider from './BeforeAfterSlider';
import SiteImage from '@/components/SiteImage';
export default function StudioCollection({ kind, target, compact = false, surface = false }: {
    kind?: StudioKind;
    target?: string;
    compact?: boolean;
    surface?: boolean;
}) {
    const [items, setItems] = useState<StudioEntry[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState(false), [filter, setFilter] = useState('All');
    useEffect(() => { let active = true; async function load() { let q = supabase.from('portfolio_entries').select('*').eq('published', true).or(`publish_at.is.null,publish_at.lte.${new Date().toISOString()}`).order('order_index').order('created_at', { ascending: false }); if (kind)
        q = q.eq('kind', kind); if (target)
        q = q.eq('target_path', target); const { data, error } = await q; if (active) {
        setItems(data || []);
        setError(!!error);
        setLoading(false);
    } } load(); return () => { active = false; }; }, [kind, target]);
    if (loading)
        return compact ? null : <p role="status" className="py-12 text-ink-500">Loading collection…</p>;
    if (error)
        return compact ? null : <p role="status" className="py-12">This collection is temporarily unavailable. Please try again later.</p>;
    if (!items.length)
        return compact ? null : <div className="border-t border-ink-100 py-16"><h2 className="type-h3">New work is on its way</h2><p className="mt-3 text-ink-500">Explore the <Link href="/projects" className="underline">project archive</Link> in the meantime.</p></div>;
    const categories = ['All', ...new Set(items.map(i => i.category).filter(Boolean))];
    return <div className={surface ? "mt-8 space-y-8 rounded-xl bg-paper p-6 text-left text-ink-900" : "space-y-8"}>{categories.length > 2 && !compact && <div className="flex flex-wrap gap-3" aria-label="Filter collection">{categories.map(c => <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c} className={`rounded-lg border px-4 py-2 ${filter === c ? 'border-accent-600 text-accent-600' : 'border-ink-100'}`}>{c}</button>)}</div>}
 <div className={target ? 'space-y-12' : 'grid items-start gap-10 md:grid-cols-2'}>{items.filter(i => filter === 'All' || i.category === filter).map(item => <article key={item.id} className="min-w-0 border-t border-ink-100 pt-6">
  {item.category && <p className="type-meta mb-2">{item.category}</p>}<h2 className="type-h3 mb-4">{item.title}</h2>
  {item.kind === 'video' ? <ExternalVideo url={item.url} title={item.title} cover={item.cover_url}/> : item.kind === 'comparison' ? <BeforeAfterSlider beforeSrc={item.before_url} afterSrc={item.cover_url} alt={item.title}/> : item.kind === 'grid' ? <InstagramGrid images={item.images} title={item.title}/> : item.cover_url ? <SiteImage loading="lazy" src={item.cover_url} alt={item.title} className="max-h-96 w-full rounded-xl object-contain"/> : null}
  {item.description && <p className="mt-4 max-w-[65ch] whitespace-pre-line text-ink-700">{item.description}</p>}
  {item.kind !== 'video' && item.url && safeLink(item.url) && <a className="mt-4 inline-block underline" href={item.url} {...(item.url.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{item.kind === 'related' ? 'Explore related work' : 'Explore'} ↗</a>}
 </article>)}</div></div>;
}
