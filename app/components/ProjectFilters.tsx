'use client'

import { usePresentation } from '@/app/components/PageVisibility'
import { homeCaseStudies } from '@/lib/homeCaseStudies'
import { pageVisible } from '@/lib/sitePresentation'
import { projectTitle, projectCategory } from '@/lib/projectPresentation'

import { mediaCover } from '@/lib/portfolioVideo'
import SiteImage from '@/components/SiteImage'
import { useState, useEffect, useRef } from 'react'
import useStackShrink from '@/app/components/ui/useStackShrink'
import Link from 'next/link'
import { ArrowUpRight } from '@phosphor-icons/react'
import { supabase } from '@/lib/supabase'
import SplitText from '@/app/components/ui/SplitText'
import { ButtonLink } from '@/app/components/ui/Button'
import { SkeletonBlock } from '@/app/components/Skeleton'
import { useLocale } from '@/app/components/LocaleProvider'

type Project = {
  id: string
  href?: string
  kind?: 'client' | 'campaign'
  title: string
  slug: string
  category: string
  tech_stack: string | null
  description: string
  status: string | null
  live_url: string | null
  feature_image: string | null
  preview_video_url: string | null
  screenshots?: string[] | null
}

// `key` is compared (upper-case) with the category stored in the database. `label` is what visitors read.
const CATEGORIES = [
  { key: 'ALL', label: 'All' },
  { key: 'AI & ML', label: 'AI & ML' },
  { key: 'GAME DEV', label: 'Game dev' },
  { key: 'SOFTWARE ENG', label: 'Software eng' },
  { key: 'WEB APPS', label: 'Web apps' },
  { key: 'DESIGN', label: 'Design' },
  { key: 'CASE STUDIES', label: 'Case studies' },
  { key: 'CAMPAIGNS', label: 'Campaigns' },
]

export default function ProjectFilters() {
  const { hidden_pages, homepage_features } = usePresentation()
  const { tx } = useLocale()
  const { t } = useLocale()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('ALL')

  useEffect(() => {
    let cancelled = false
    let inFlight = false
    let lastFetched = 0
    async function fetchFeaturedProjects(refreshSettings = false) {
      if (inFlight || (refreshSettings && Date.now() - lastFetched < 30000)) return
      inFlight = true
      try {
        // Layouts persist across navigation, so refresh the selection on mount and focus.
        const {data: saved, error: settingsError} = refreshSettings
          ? await supabase.from('site_settings').select('hidden_pages,homepage_features').eq('id',1).maybeSingle()
          : { data: null, error: null }
        const currentHidden = saved?.hidden_pages ?? hidden_pages
        const currentFeatures = saved?.homepage_features ?? homepage_features
        if (settingsError) console.warn('Could not refresh homepage selection:', settingsError.message)
        const campaignIds = currentFeatures.filter((f: {kind: string}) => f.kind === 'campaign').map((f: {id: string}) => f.id)
        const [projectResult, campaignResult] = await Promise.all([
          pageVisible('/projects', currentHidden) ? supabase.from('projects').select('id, title, slug, category, tech_stack, description, status, live_url, feature_image, preview_video_url, screenshots').eq('featured',true).eq('published',true).order('created_at',{ascending:false}).limit(4) : Promise.resolve({data:[]}),
          pageVisible('/design', currentHidden) && campaignIds.length ? supabase.from('design_campaigns').select('id,client_id,title,summary,share_image_url').in('id',campaignIds).eq('published',true) : Promise.resolve({data:[]}),
        ])
        const clientIds = [...new Set([...currentFeatures.filter((f: {kind: string}) => f.kind === 'client').map((f: {id: string}) => f.id), ...(campaignResult.data || []).map(c => c.client_id)])]
        const clientResult = pageVisible('/design', currentHidden) && clientIds.length
          ? await supabase.from('client_logos').select('id,name,slug,summary,share_image_url').in('id',clientIds).eq('show_on_design',true)
          : {data:[]}
        const features = homeCaseStudies({hidden_pages:currentHidden, homepage_features:currentFeatures}, clientResult.data || [], campaignResult.data || [])
        if (cancelled) return
        setProjects([...features, ...(pageVisible('/projects',currentHidden) ? projectResult.data || [] : [])])
        setIsLoading(false)
        lastFetched = Date.now()
      } finally { inFlight = false }
    }

    const refresh = () => fetchFeaturedProjects(true).catch(() => {if (!cancelled) setIsLoading(false)})
    void fetchFeaturedProjects(true).catch(() => {if (!cancelled) setIsLoading(false)})
    window.addEventListener('focus', refresh)
    return () => {cancelled = true; window.removeEventListener('focus',refresh)}
  }, [hidden_pages, homepage_features])

  const filtered =
    activeCategory === 'ALL' ? projects : projects.filter((p) => p.category.toUpperCase() === activeCategory)
  const listRef = useRef<HTMLUListElement>(null)
  useStackShrink(listRef, [filtered.length, isLoading])

  if (!isLoading && projects.length === 0) return null

  return (
    <section className="container-page section-y">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Pinned while the work stacks up beside it */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <h2 className="type-h2 text-ink-900"><SplitText text={t('home.featuredWork')} /></h2>
            <p className="type-lead mt-4 max-w-[40ch]">{tx("Explore selected projects, client case studies and campaigns.")}</p>
            <div role="group" aria-label={tx("Filter projects by category")} className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {CATEGORIES.filter(c => c.key === 'ALL' || projects.some(p => p.category.toUpperCase() === c.key)).map((category) => {
                const isActive = activeCategory === category.key
                return (
                  <button
                    key={category.key}
                    onClick={() => setActiveCategory(category.key)}
                    aria-pressed={isActive}
                    className={`border-b-2 pb-1.5 text-sm font-medium tracking-tight transition-colors duration-300 ${
                      isActive ? 'border-accent-600 text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-900'
                    }`}
                  >
                    {tx(category.label)}
                  </button>
                )
              })}
            </div>
            <div className="mt-10">
              {pageVisible('/projects', hidden_pages) && <ButtonLink href="/projects" variant="text">{tx("See all projects")}</ButtonLink>}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          {isLoading ? (
            <SkeletonBlock className="aspect-video w-full" />
          ) : filtered.length === 0 ? (
            <p className="text-base text-ink-500">{tx("No projects in this category yet.")}</p>
          ) : (
            // Each card sticks just under the navbar, so the next one slides up over it.
            <ul ref={listRef}>
              {filtered.map((project) => (
                <li data-no-animate key={project.id} className="sticky top-[72px] bg-paper pb-12">
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const { tx } = useLocale()
  const [isHovering, setIsHovering] = useState(false)
  // The cover picture; without one, the first screenshot; without either, the title's first letter.
  const cover = project.feature_image || mediaCover(project.screenshots?.[0]) || null
  const hasThumbnail = project.preview_video_url || cover

  return (
    <Link
      // Always the case study; the live demo is a button on that page.
      href={project.href || `/projects/${project.slug}`}
      data-cursor="View"
      className="group block"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="relative aspect-video w-full portfolio-image overflow-hidden border border-ink-100 bg-ink-50">
        {hasThumbnail ? (
          project.preview_video_url ? (
            <>
              {cover && (
                <SiteImage src={cover} sizes={'(min-width: 1024px) 50vw, 100vw'} alt={projectTitle(project.title)} className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${isHovering ? 'opacity-0' : 'opacity-100'}`} />
              )}
              {isHovering && <video src={project.preview_video_url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-contain" />}
            </>
          ) : (
            <SiteImage src={cover} sizes={'(min-width: 1024px) 50vw, 100vw'} alt={projectTitle(project.title)} className="absolute inset-0 h-full w-full object-contain" />
          )
        ) : (
          <div className="absolute inset-0 grid place-items-center text-ink-300" aria-hidden>
            <span className="type-display">{project.title.charAt(0)}</span>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
        <div>
          <h3 className="type-h3 text-ink-900 transition-colors duration-300 group-hover:text-accent-600">{projectTitle(project.title)}</h3>
          <p className="type-meta mt-2 flex flex-wrap gap-x-3">
            <span>{projectCategory(project.category)}</span>
            {project.status && <span>{tx(project.status)}</span>}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-900 transition-colors duration-300 group-hover:text-accent-600">
          {tx(project.kind ? "View case study" : "View project")}
          <ArrowUpRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 ease-[var(--ease-smooth)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
      <p className="mt-3 line-clamp-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-700">{project.description}</p>
    </Link>
  )
}
