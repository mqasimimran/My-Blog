'use client'
import { useState, type ComponentPropsWithoutRef } from 'react'
import { imageFallback } from '@/lib/img'

type Props = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'srcSet'> & {
  src?: string | null
  alt: string
  quality?: number
}

export default function SiteImage({ src, alt, quality, onError, ...props }: Props) {
  const [failedSource, setFailedSource] = useState<string | null>(null)
  // quality remains accepted for existing callers; compression happens before upload.
  void quality
  if (!src) return null
  const fallback = failedSource === src ? imageFallback(src) : null
  return <img {...props} src={fallback || src} alt={alt} onError={event => {
    if (failedSource !== src && imageFallback(src)) setFailedSource(src)
    else onError?.(event)
  }} />
}
