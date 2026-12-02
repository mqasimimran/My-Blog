import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import { SITE_URL } from '@/site.config'
import { getPresentation } from '@/lib/sitePresentationServer'
import { sitemapEntries, sitemapSegment, type SitemapPage } from '@/lib/sitemap'

// Re-evaluate publication schedules and page visibility on every sitemap request.
export const dynamic = 'force-dynamic'

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
const STATIC_PATHS = ['/', '/about', '/projects', '/design', '/blog', '/services', '/resume',
  '/tech-stack', '/contact', '/privacy', '/shop', '/wallpapers', '/courses', '/roadmap',
  '/media-kit', '/links', '/video-editing', '/experiments', '/desk']

// Supabase caps a single response. Page through every table, and fail rather than
// telling search engines that content disappeared during a database outage.
async function readAll<T>(query: (start: number, end: number) => PromiseLike<{data: T[] | null; error: unknown}>, table: string): Promise<T[]> {
  const rows: T[] = []
  for (let start = 0; ; start += 500) {
    const {data, error} = await query(start, start + 499)
    if (error || !data) throw new Error('Could not build sitemap: ' + table)
    rows.push(...data)
    if (data.length < 500) return rows
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString()
  const [projects, articles, services, products, courses, lessons, clients, campaigns, settings] = await Promise.all([
    readAll((a,b) => db.from('projects').select('id,slug').eq('published',true).or('publish_at.is.null,publish_at.lte.'+now).order('id').range(a,b), 'projects'),
    readAll((a,b) => db.from('articles').select('id,slug,title_ur,content_ur').eq('published',true).or('publish_at.is.null,publish_at.lte.'+now).order('id').range(a,b), 'articles'),
    readAll((a,b) => db.from('services').select('id,slug').eq('active',true).order('id').range(a,b), 'services'),
    readAll((a,b) => db.from('products').select('id,slug').eq('active',true).order('id').range(a,b), 'products'),
    readAll((a,b) => db.from('courses').select('id,slug').eq('published',true).order('id').range(a,b), 'courses'),
    readAll((a,b) => db.from('course_lessons').select('id,course_id,slug').order('id').range(a,b), 'lessons'),
    readAll((a,b) => db.from('client_logos').select('id,slug').eq('show_on_design',true).order('id').range(a,b), 'clients'),
    readAll((a,b) => db.from('design_campaigns').select('id,client_id').eq('published',true).order('id').range(a,b), 'campaigns'),
    getPresentation(),
  ])
  const pages: SitemapPage[] = STATIC_PATHS.map(path => ({path}))
  for (const [prefix, rows] of [['projects',projects], ['services',services], ['shop',products]] as const) {
    for (const row of rows) {
      const slug = sitemapSegment(row.slug)
      if (slug) pages.push({path: '/' + prefix + '/' + slug})
    }
  }
  for (const row of articles) {
    const slug = sitemapSegment(row.slug)
    if (slug) pages.push({path: '/blog/' + slug, urdu: !!(row.title_ur && row.content_ur)})
  }
  const courseSlugs = new Map(courses.map(c => [c.id, sitemapSegment(c.slug)]))
  for (const slug of courseSlugs.values()) if (slug) pages.push({path: '/courses/' + slug})
  for (const lesson of lessons) {
    const course = courseSlugs.get(lesson.course_id), slug = sitemapSegment(lesson.slug)
    if (course && slug) pages.push({path: '/courses/' + course + '/' + slug})
  }
  const clientSlugs = new Map(clients.map(c => [c.id, sitemapSegment(c.slug || c.id)]))
  for (const slug of clientSlugs.values()) if (slug) pages.push({path: '/design/clients/' + slug})
  for (const campaign of campaigns) {
    const client = clientSlugs.get(campaign.client_id)
    if (client) pages.push({path: '/design/clients/' + client + '/campaigns/' + sitemapSegment(campaign.id)})
  }
  // No fabricated lastmod dates: these tables do not track the last substantive edit.
  // Google ignores priority/changefreq; keep the feed focused on canonical URLs.
  return sitemapEntries(SITE_URL, pages, settings.hidden_pages)
}
