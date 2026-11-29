import Link from 'next/link'
import type { Metadata } from 'next'
import CopyFeedUrl from '@/app/components/CopyFeedUrl'
import { SITE_URL } from '@/site.config'

export const metadata: Metadata = {title:'Subscribe with RSS',description:'Follow new articles in your preferred RSS reader.'}
export default function RssPage() {
  return <main className="container-page section-y"><div className="mx-auto max-w-2xl space-y-8">
    <p className="type-meta">Follow the blog</p>
    <h1 className="type-h1">Subscribe with RSS</h1>
    <p className="type-lead">Get new articles in your feed reader, without checking the website for updates.</p>
    <CopyFeedUrl url={`${SITE_URL}/feed.xml`}/>
    <ol className="list-decimal space-y-3 pl-5 text-ink-700"><li>Copy the feed URL above.</li><li>Open your RSS reader and choose its add-feed or subscribe option.</li><li>Paste the URL to follow new posts.</li></ol>
    <p className="text-sm text-ink-500">The raw feed is an XML document for feed readers. Seeing XML when you open it in a browser is normal.</p>
    <div className="flex flex-wrap gap-6"><a className="underline" href="/feed.xml">Open raw XML feed</a><Link className="underline" href="/blog">Browse articles</Link></div>
  </div></main>
}
