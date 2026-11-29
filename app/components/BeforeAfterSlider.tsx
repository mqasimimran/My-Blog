'use client';
import { useState } from 'react';
import SiteImage from '@/components/SiteImage';
export default function BeforeAfterSlider({ beforeSrc, afterSrc, alt }: {
    beforeSrc: string;
    afterSrc: string;
    alt: string;
}) {
    const [position, setPosition] = useState(50);
    return <figure><div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-ink-100">
 <SiteImage src={afterSrc} alt={`${alt}, after`} className="absolute inset-0 h-full w-full object-contain" draggable={false}/>
 <div className="absolute inset-0 bg-ink-100" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}><SiteImage src={beforeSrc} alt={`${alt}, before`} className="h-full w-full object-contain" draggable={false}/></div>
 <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${position}%` }}><span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow">↔</span></div>
 <span className="absolute left-3 top-3 bg-black/70 px-2 py-1 text-xs text-white">Before</span><span className="absolute right-3 top-3 bg-black/70 px-2 py-1 text-xs text-white">After</span>
 <input aria-label={`Compare before and after: ${alt}`} type="range" min="0" max="100" value={position} onChange={e => setPosition(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-30"/>
 </div><figcaption className="mt-2 text-sm text-ink-500">Drag to compare, or use the arrow keys when focused.</figcaption></figure>;
}
