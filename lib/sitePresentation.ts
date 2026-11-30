import { safeLink } from './portfolioStudio'

export const PUBLIC_PAGES = [
  ['/projects', 'Projects'], ['/design', 'Design & case studies'], ['/video-editing', 'Video editing'],
  ['/experiments', 'Experiments'], ['/courses', 'Courses'], ['/blog', 'Blog'], ['/shop', 'Shop'],
  ['/services', 'Services'], ['/about', 'About / journey'], ['/resume', 'Resume'],
  ['/tech-stack', 'Tech stack'], ['/desk', 'Digital desk'], ['/wallpapers', 'Wallpapers'],
  ['/roadmap', 'Roadmap'], ['/media-kit', 'Media kit'], ['/links', 'Links'],
] as const
export type HomeFeature = { kind: 'client' | 'campaign'; id: string; cover_url: string }
export type Presentation = {
  hidden_pages: string[]
  homepage_features: HomeFeature[]
  available_for_work?: boolean
  availability_message?: string
  reply_time?: string
  now_text?: string
  accent_color?: string | null
}
export const defaultPresentation: Presentation = { hidden_pages: ['/courses'], homepage_features: [] }
export function pageVisible(path: string, hidden: string[]) {
  const clean = path.split(/[?#]/)[0].replace(/^\/ur(?=\/|$)/, '') || '/'
  return !hidden.some(base => clean === base || clean.startsWith(base + '/'))
}
export function presentationError(row: Record<string, unknown>): string | null {
  if ('hidden_pages' in row && (!Array.isArray(row.hidden_pages) || row.hidden_pages.some(p => !PUBLIC_PAGES.some(([path]) => path === p)))) return 'Invalid page visibility selection.'
  if ('homepage_features' in row) {
    if (!Array.isArray(row.homepage_features) || row.homepage_features.length > 12) return 'Choose up to 12 homepage case studies.'
    const seen = new Set<string>()
    for (const f of row.homepage_features) {
      if (!f || !['client', 'campaign'].includes(f.kind) || typeof f.id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(f.id) || typeof f.cover_url !== 'string' || (f.cover_url && !safeLink(f.cover_url))) return 'Invalid homepage feature or cover URL.'
      const key = f.kind + ':' + f.id
      if (seen.has(key)) return 'This case study is already featured.'
      seen.add(key)
    }
  }
  return null
}
