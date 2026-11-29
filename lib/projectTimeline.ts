import { safeLink } from './portfolioStudio'
export type TimelineStage = { title: string; text: string; image_url: string }
export function timelineError(value: unknown): string | null {
  if (!Array.isArray(value) || value.length > 20) return 'Use up to 20 timeline stages.'
  for (const stage of value) {
    if (!stage || typeof stage !== 'object' || typeof stage.title !== 'string' || !stage.title.trim() || stage.title.length > 120 || typeof stage.text !== 'string' || stage.text.length > 5000 || typeof stage.image_url !== 'string' || (stage.image_url && !safeLink(stage.image_url))) return 'Each stage needs a title, description and a valid optional image URL.'
  }
  return null
}
