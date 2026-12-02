import type { MetadataRoute } from 'next'

export type SitemapPage = { path: string; urdu?: boolean }

// Slugs are stored as text. Encode each segment so punctuation cannot become a query or fragment.
export const sitemapSegment = (value?: string | null) => value?.trim() ? encodeURIComponent(value.trim()) : null

export function sitemapEntries(origin: string, pages: SitemapPage[], hidden: string[]): MetadataRoute.Sitemap {
  const base = origin.replace(/\/+$/, '')
  const seen = new Set<string>()
  return pages.flatMap(({ path, urdu = true }) => {
    if (hidden.some(p => path === p || path.startsWith(p + '/'))) return []
    if (seen.has(path)) return []
    seen.add(path)
    const en = base + path
    if (!urdu) return [{ url: en }]
    const ur = base + (path === '/' ? '/ur' : '/ur' + path)
    const alternates = { languages: { en, ur, 'x-default': en } }
    return [{ url: en, alternates }, { url: ur, alternates }]
  })
}
