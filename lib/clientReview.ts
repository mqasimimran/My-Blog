import { safeLink } from './portfolioStudio'
import { timelineError } from './projectTimeline'
export const PRIVATE_FILE = /^[a-f0-9-]{36}\.(jpg|png|webp|pdf|zip)$/
export function clientReviewError(table: string, row: Record<string, unknown>) {
  if (['projects','client_logos','design_campaigns'].includes(table) && row.timeline !== undefined) return timelineError(row.timeline)
  if (!['client_projects','feedback_boards'].includes(table)) return null
  if (row.revoked !== undefined && typeof row.revoked !== 'boolean') return 'Invalid access setting.'
  if (row.public_token !== undefined && (typeof row.public_token !== 'string' || !/^[a-f0-9]{32,64}$/.test(row.public_token))) return 'Use a secure generated token.'
  if (table === 'feedback_boards') {
    if (row.image_path != null && (typeof row.image_path !== 'string' || !PRIVATE_FILE.test(row.image_path) || !/\.(jpg|png|webp)$/.test(row.image_path))) return 'Invalid private image.'
    if (row.image_url && (typeof row.image_url !== 'string' || !safeLink(row.image_url))) return 'Invalid image URL.'
    if (row.version_label !== undefined && (typeof row.version_label !== 'string' || !row.version_label.trim() || row.version_label.length > 120)) return 'Enter a version label up to 120 characters.'
  }
  if (table === 'client_projects' && row.files !== undefined) {
    if (!Array.isArray(row.files) || row.files.length > 100) return 'Use up to 100 files.'
    for (const f of row.files) {
      if (!f || typeof f.label !== 'string' || f.label.length > 200 || typeof f.url !== 'string' || (!f.path && !safeLink(f.url)) || (f.path && (typeof f.path !== 'string' || !PRIVATE_FILE.test(f.path))) || (f.category && !['Final files','Brand guidelines','Invoices','Useful links'].includes(f.category))) return 'Each handover item needs a valid private file or HTTPS link.'
    }
  }
  return null
}
