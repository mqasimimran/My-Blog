import { accentCss } from '@/lib/accent'
import { getPresentation } from '@/lib/sitePresentationServer'

// Reuses the root layout's request-scoped settings read; no second database fetch.
export default async function AccentStyle() {
  const { accent_color } = await getPresentation()
  const css = accent_color ? accentCss(accent_color) : null
  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null
}
