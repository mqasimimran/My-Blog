'use client';
import { useState } from 'react';
import SiteImage from '@/components/SiteImage';
export default function InstagramGrid({ images, title }: {
    images: string[];
    title: string;
}) {
    const [selected, setSelected] = useState<number | null>(null);
    return <div><p className="mb-3 text-sm text-ink-500">Select a tile to inspect it. Tiles follow the published grid order.</p><div className="grid grid-cols-3 gap-1">{images.map((src, i) => <button type="button" key={`${src}-${i}`} onClick={() => setSelected(selected === i ? null : i)} aria-label={`View tile ${i + 1} of ${title}`} aria-expanded={selected === i} className="aspect-square overflow-hidden bg-ink-50 focus-visible:outline-2 focus-visible:outline-accent-600"><SiteImage loading="lazy" src={src} alt={`${title}, tile ${i + 1}`} className="h-full w-full object-contain"/></button>)}</div>{selected !== null && <div className="mt-4"><button type="button" onClick={() => setSelected(null)} className="mb-3 underline">Close tile {selected + 1}</button><SiteImage loading="lazy" src={images[selected]} alt={`${title}, tile ${selected + 1} enlarged`} className="max-h-[70vh] w-full object-contain"/></div>}</div>;
}
