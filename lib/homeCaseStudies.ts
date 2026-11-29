import { pageVisible, type Presentation } from './sitePresentation'

type Client = { id: string; name: string; slug: string | null; summary: string | null; share_image_url: string | null }
type Campaign = { id: string; client_id: string; title: string; summary: string | null; share_image_url: string | null }

// Call with public-only query results. Missing or unpublished sources are omitted.
export function homeCaseStudies(settings: Presentation, clients: Client[], campaigns: Campaign[]) {
  return settings.homepage_features.flatMap(f => {
    const campaign = f.kind === 'campaign' ? campaigns.find(c => c.id === f.id) : null
    const client = clients.find(c => c.id === (campaign?.client_id || f.id))
    if (!client || (f.kind === 'campaign' && !campaign)) return []
    const href = '/design/clients/' + encodeURIComponent(client.slug || client.id) + (campaign ? '/campaigns/' + campaign.id : '')
    if (!pageVisible(href, settings.hidden_pages)) return []
    return [{
      id: f.kind + ':' + f.id, kind: f.kind, href, title: campaign?.title || client.name,
      slug: '', category: campaign ? 'CAMPAIGNS' : 'CASE STUDIES', tech_stack: null,
      description: (campaign?.summary || client.summary || '').replace(/#{1,6} /g, ''),
      status: null, live_url: null, feature_image: f.cover_url || campaign?.share_image_url || client.share_image_url || null,
      preview_video_url: null,
    }]
  })
}
