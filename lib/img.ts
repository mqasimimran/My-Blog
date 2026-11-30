// Files are compressed before upload. Deliver them without Vercel transformations.
export function imageFallback(src: string): string | null {
  const origin = process.env.NEXT_PUBLIC_MEDIA_ORIGIN
  if (!origin) return null
  try {
    const url = new URL(src)
    return url.origin === origin && !url.search && !url.hash && !url.username && !url.password
      ? `/api/media-image?url=${encodeURIComponent(src)}` : null
  } catch { return null }
}

export const BLOG_CARD_SIZES = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'
