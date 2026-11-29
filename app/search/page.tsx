'use client'

import { usePageVisible } from '@/app/components/PageVisibility'
import { useState, useEffect, Suspense, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { SkeletonTextCardGrid } from '@/app/components/Skeleton'
import EmptyState from '@/app/components/EmptyState'
import SplitText from '@/app/components/ui/SplitText'
import { useLocale } from '@/app/components/LocaleProvider'

type Result = {
  id: string
  title: string
  type: 'Project' | 'Blog' | 'Design' | 'Service'
  url: string
  description?: string | null
}

function SearchResults() {
  const visible = usePageVisible()
  const { tx } = useLocale()
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get('q') || ''

  const [draft, setDraft] = useState({ urlQuery: initialQuery, value: initialQuery })
  const query = draft.urlQuery === initialQuery ? draft.value : initialQuery
  if (draft.urlQuery !== initialQuery) setDraft({ urlQuery: initialQuery, value: initialQuery })
  const [results, setResults] = useState<Result[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeType, setActiveType] = useState<'All' | Result['type']>('All')

  useEffect(() => {
    async function runSearch() {
      setIsLoading(true)

      const [projectsRes, articlesRes, designsRes, servicesRes] = await Promise.all([
        supabase.from('projects').select('id, title, slug, description'),
        supabase.from('articles').select('id, title, slug, excerpt').eq('published', true),
        supabase.from('designs').select('id, title, category'),
        supabase.from('services').select('id, name, slug, tagline').eq('active', true),
      ])

      const allResults: Result[] = [
        ...(projectsRes.data || []).map((p) => ({ id: p.id, title: p.title, type: 'Project' as const, url: `/projects/${p.slug}`, description: p.description })),
        ...(articlesRes.data || []).map((a) => ({ id: a.id, title: a.title, type: 'Blog' as const, url: `/blog/${a.slug}`, description: a.excerpt })),
        ...(designsRes.data || []).map((d) => ({ id: d.id, title: d.title, type: 'Design' as const, url: `/design?item=${d.id}`, description: d.category })),
        ...(servicesRes.data || []).map((s) => ({ id: s.id, title: s.name, type: 'Service' as const, url: s.slug ? `/services/${s.slug}` : '/services', description: s.tagline })),
      ]

      setResults(allResults)
      setIsLoading(false)
    }

    runSearch()
  }, [])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  const q = query.trim().toLowerCase()
  const matched = q
    ? results.filter((r) => visible(r.url) && (r.title.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q)))
    : []

  const filtered = activeType === 'All' ? matched : matched.filter((r) => r.type === activeType)

  // Count the search (once per term, after typing pauses) so the admin can see what people look for.
  const logged = useRef(new Set<string>())
  useEffect(() => {
    if (q.length < 2 || logged.current.has(q)) return
    const t = setTimeout(() => {
      logged.current.add(q)
      fetch('/api/track-search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, found: matched.length > 0 }), keepalive: true }).catch(() => {})
    }, 1500)
    return () => clearTimeout(t)
  }, [q, matched.length])

  const typeCounts = {
    Project: matched.filter((r) => r.type === 'Project').length,
    Blog: matched.filter((r) => r.type === 'Blog').length,
    Design: matched.filter((r) => r.type === 'Design').length,
    Service: matched.filter((r) => r.type === 'Service').length,
  }

  const tabs: Array<'All' | Result['type']> = ['All', 'Project', 'Blog', 'Design', 'Service']

  return (
    <main className="pb-24 pt-12 md:pt-20">
      <div className="container-page">
        <h1 className="type-display text-ink-900"><SplitText text={tx("Search")} /></h1>

        <form onSubmit={handleSearchSubmit} role="search" className="mb-12 mt-10">
          <label htmlFor="site-search" className="sr-only">{tx("Search the site")}</label>
          <input
            id="site-search"
            type="text"
            value={query}
            onChange={(e) => setDraft({ urlQuery: initialQuery, value: e.target.value })}
            placeholder={tx("Projects, posts, design work, services")}
            autoFocus
            className="w-full border-b-2 border-ink-900 bg-transparent py-3 text-2xl font-semibold tracking-[-0.03em] text-ink-900 outline-none transition-colors duration-200 placeholder:text-ink-300 focus:border-accent-600 md:text-4xl"
          />
        </form>

        {q && !isLoading && (
          <div className="flex flex-wrap gap-2 mb-10">
            {tabs.map((tab) => {
              const count = tab === 'All' ? matched.length : typeCounts[tab]
              return (
                <button
                  key={tab}
                  onClick={() => setActiveType(tab)}
                  className={`text-xs font-medium px-4 py-2 rounded-full transition-colors ${
                    activeType === tab ? 'bg-accent-600 text-white' : 'bg-ink-100 text-ink-500 hover:bg-ink-100'
                  }`}
                >
                  {tx(tab)} ({count})
                </button>
              )
            })}
          </div>
        )}

        {isLoading ? (
          <SkeletonTextCardGrid count={6} columns={2} />
        ) : !q ? (
          <EmptyState icon="search" title={tx("Search the whole site")} description={tx("Projects, blog posts, design work, and services, all in one place.")} />
        ) : filtered.length === 0 ? (
          <EmptyState icon="search" title={`No results for "${query}"`} description={tx("Try a different word, or browse from the main nav instead.")} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((result) => (
              <Link
                key={`${result.type}-${result.id}`}
                href={result.url}
                className="border border-ink-100 rounded-none p-6 hover:border-accent-600/40 hover:shadow-sm transition-all block"
              >
                <span className="text-xs font-medium text-accent-600 mb-2 block">
                  {tx(result.type)}
                </span>
                <h2 className="text-base font-medium text-ink-900 mb-1 leading-snug">{result.title}</h2>
                {result.description && (
                  <p className="text-sm text-ink-500 line-clamp-2">{result.description}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default function SearchPage() {
  const visible = usePageVisible()
  const { tx } = useLocale()
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-ink-300 text-xs font-mono">{tx("Loading...")}</p>
      </main>
    }>
      <SearchResults />
    </Suspense>
  )
}
