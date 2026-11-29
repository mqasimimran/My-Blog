'use client';
import { useState } from 'react';
import { youtubeClip } from '@/lib/portfolioVideo';
import { instagramPost } from '@/lib/portfolioStudio';
import SiteImage from '@/components/SiteImage';
export default function ExternalVideo({ url, title, cover }: {
    url: string;
    title: string;
    cover?: string;
}) {
    const [playing, setPlaying] = useState(false);
    const yt = youtubeClip(url), ig = instagramPost(url);
    if (!yt && !ig)
        return null;
    const source = yt ? `https://www.youtube-nocookie.com/embed/${yt.id}?autoplay=1` : `${ig}embed/`;
    const link = yt?.url || ig!;
    return <div>
  <div className={`relative overflow-hidden rounded-xl bg-ink-900 ${ig || yt?.short ? 'mx-auto aspect-[9/16] max-w-sm' : 'aspect-video'}`}>
   {playing ? <iframe src={source} title={title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <button type="button" onClick={() => setPlaying(true)} className="absolute inset-0 grid w-full place-items-center text-white" aria-label={`Play ${title}`}>
    {(cover || yt) && <SiteImage loading="lazy" src={cover || `https://i.ytimg.com/vi/${yt!.id}/hqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-contain opacity-65"/>}
    <span className="relative rounded-full bg-black/70 px-6 py-4">▶ Play {ig ? 'Instagram video' : 'video'}</span>
   </button>}
  </div>
  <a href={link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm underline">Watch on {yt ? 'YouTube' : 'Instagram'} ↗</a>
  {ig && <p className="mt-2 text-xs text-ink-500">Instagram playback depends on the creator allowing embeds. If it does not load, open it on Instagram.</p>}
 </div>;
}
