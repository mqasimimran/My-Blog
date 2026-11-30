// Only public image objects beneath our configured R2 URL may use the fallback.
export function publicMediaUrl(value: string, base: string | undefined): URL | null {
  if (!base) return null
  try {
    const root = new URL(base), url = new URL(value)
    const prefix = root.pathname.replace(/\/$/, '') + '/'
    const path = decodeURIComponent(url.pathname.slice(prefix.length))
    if (root.protocol !== 'https:' || url.origin !== root.origin || !url.pathname.startsWith(prefix) || url.username || url.password || url.search || url.hash || path.includes('..') || path.includes('\\') || !/^(blog-images|resume-images)\/[a-zA-Z0-9/_.-]+\.(png|jpe?g|webp|avif|gif)$/i.test(path)) return null
    return url
  } catch { return null }
}
