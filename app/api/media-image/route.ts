import { NextRequest } from 'next/server'
import { publicMediaUrl } from '@/lib/publicMedia'

// Emergency transport fallback only: no resizing, transformation or arbitrary URL proxying.
export async function GET(request: NextRequest) {
  const url = publicMediaUrl(request.nextUrl.searchParams.get('url') || '', process.env.R2_PUBLIC_URL)
  if (!url) return new Response('Invalid image', { status: 400 })
  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10000), cache: 'no-store' })
    const type = response.headers.get('content-type')?.split(';')[0] || ''
    const limit = 10 * 1024 * 1024
    if (!response.ok || !response.body || !['image/jpeg','image/png','image/webp','image/avif','image/gif'].includes(type) || Number(response.headers.get('content-length')) > limit) {
      await response.body?.cancel()
      return new Response('Image unavailable', { status: 502 })
    }
    const reader = response.body.getReader(), chunks: Uint8Array[] = []
    let size = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) { await reader.cancel(); return new Response('Image too large', { status: 413 }) }
      chunks.push(value)
    }
    return new Response(Buffer.concat(chunks), { headers: {
      'Content-Type': type, 'Content-Length': String(size),
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex',
    } })
  } catch { return new Response('Image unavailable', { status: 502 }) }
}
