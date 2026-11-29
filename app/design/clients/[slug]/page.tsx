import ProjectTimeline from '@/app/components/ProjectTimeline'
import StudioCollection from '@/app/components/StudioCollection'
import ClientLinks from '@/app/components/ClientLinks'
import DesignTestimonials from '@/app/components/DesignTestimonials'
import { getDesignClient } from '@/lib/designCaseStudy'
import { mediaCover } from '@/lib/portfolioVideo'
import SiteImage from '@/components/SiteImage'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { SITE_URL } from '@/site.config'
import { JsonLd, author, clip, pageMeta, absolute } from '@/lib/seo'
import ClientGallery from './ClientGallery'

const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
async function get(slug: string) {
  const c = await getDesignClient(slug)
  if (!c) return null
  const { data: designs } = await db().from('designs').select('id, title, category, images, created_at').eq('client_id', c.id).eq('published', true).order('created_at', { ascending: false })
  const {data: campaigns, error} = await db().from('design_campaigns').select('id,title,role').eq('client_id',c.id).eq('published',true).order('created_at',{ascending:false})
  if (error) throw new Error('Could not load client campaigns')
  return { c, designs: designs || [], campaigns: campaigns || [] }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getDesignClient((await params).slug)
  if (!c) return { title: 'Client not found', robots: { index: false } }
  return pageMeta({ title: `Design work for ${c.name}`, description: c.summary || `${c.role ? c.role + ' at ' : 'Design work for '}${c.name}.`, path: `/design/clients/${encodeURIComponent(c.slug || c.id)}`, image: c.share_image_url || '/design/clients/'+encodeURIComponent(c.slug || c.id)+'/share-image' })
}

// A client's own page: a short case study (role, period, what I did, their testimonial) and only their designs.
export default async function ClientPage({ params }: { params: Promise<{ slug: string }> }) {
  const r = await get((await params).slug)
  if (!r) notFound()
  const { c, designs, campaigns } = r
  const paras: string[] = String(c.summary || '').split(/\n\s*\n/).filter(Boolean)
  return (
    <main className="container-page pb-24 pt-12 md:pt-20">
      <JsonLd data={{ '@type': 'CollectionPage', name: `Design work for ${c.name}`, description: clip(c.summary), url: `${SITE_URL}/design/clients/${encodeURIComponent(c.slug || c.id)}`, author,
        about: { '@type': 'Organization', name: c.name, ...(c.link_url ? { url: c.link_url } : {}), ...(c.image_url ? { logo: absolute(c.image_url) } : {}) },
        hasPart: designs.slice(0, 20).map((d) => ({ '@type': 'CreativeWork', name: d.title, image: absolute(mediaCover(d.images?.[0])) })) }} />
      <Link href="/design" className="type-meta hover:text-ink-900">&larr; All design work</Link>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        {c.image_url && <div className="grid h-20 w-20 place-items-center border border-ink-100 bg-paper-raised p-3"><SiteImage src={c.image_url} alt={`${c.name} logo`} className="max-h-full max-w-full object-contain dark:hidden" />{c.dark_image_url ? <SiteImage src={c.dark_image_url} alt={`${c.name} logo`} className="hidden max-h-full max-w-full object-contain dark:block" /> : <SiteImage src={c.image_url} alt="" aria-hidden className="hidden max-h-full max-w-full object-contain dark:block" />}</div>}
        <div><h1 className="type-display text-ink-900" dir="auto">{c.name}</h1>
          <p className="mt-2 text-ink-500" dir="auto">{[c.role, c.period].filter(Boolean).join(' \u00b7 ')}</p></div>
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">{paras.length ? paras.map((p, i) => {
          const heading = /^## ([^\n]+)\n([\s\S]+)$/.exec(p)
          return heading ? <section key={i} className="mb-8"><h2 className="mb-3 text-2xl font-medium text-ink-900" dir="auto">{heading[1]}</h2><p className="text-lg leading-relaxed text-ink-700" dir="auto">{heading[2]}</p></section>
            : <p key={i} className="text-lg leading-relaxed text-ink-700" dir="auto">{p}</p>
        }) : <p className="text-lg text-ink-700">A selection of my design work for {c.name}.</p>}</div>
        <aside className="space-y-6 lg:col-span-4 lg:col-start-9">
          <div className="grid grid-cols-2 gap-px border border-ink-100 bg-ink-100">
            <div className="bg-paper p-5"><p className="font-display text-4xl leading-none text-ink-900">{designs.length}</p><p className="mt-2 text-sm text-ink-500">design{designs.length === 1 ? '' : 's'}</p></div>
            <div className="bg-paper p-5"><p className="font-display text-4xl leading-none text-ink-900">{new Set(designs.map((d) => d.category).filter(Boolean)).size}</p><p className="mt-2 text-sm text-ink-500">kind{new Set(designs.map((d) => d.category).filter(Boolean)).size === 1 ? '' : 's'} of work</p></div>
          </div>

          <ClientLinks name={c.name} website={c.link_url} socials={c.social_links} />
        </aside>
      </div>
      {campaigns.length > 0 && <section className="mt-16">
        <h2 className="type-h2">Campaigns</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {campaigns.map(campaign => <li key={campaign.id}>
            <Link className="block border border-ink-100 p-6 hover:border-ink-900" href={'/design/clients/'+encodeURIComponent(c.slug || c.id)+'/campaigns/'+campaign.id}>
              <h3 className="text-xl font-medium">{campaign.title}</h3>
              {campaign.role && <p className="mt-2 text-sm text-ink-500">{campaign.role}</p>}
              <span className="mt-4 inline-block text-sm underline">Read case study</span>
            </Link>
          </li>)}
        </ul>
      </section>}
      <DesignTestimonials references={[
        {column:'client_id', ids:[c.id]},
        {column:'campaign_id', ids:campaigns.map(campaign => campaign.id)},
        {column:'design_id', ids:designs.map(design => design.id)},
      ]} legacy={{quote:c.testimonial_quote, author:c.testimonial_author}} />
      <h2 className="type-h2 mt-20 text-ink-900">The work</h2>
<div className="my-12"><ProjectTimeline table="client_logos" id={c.id}/><StudioCollection compact target={`/design/clients/${c.slug || c.id}`}/></div>
      <ClientGallery designs={designs} />
    </main>
  )
}
