import 'server-only'
import { cache } from 'react'
import { defaultPresentation, type Presentation } from './sitePresentation'

export const getPresentation = cache(async (): Promise<Presentation> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return defaultPresentation
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?id=eq.1&select=hidden_pages,homepage_features,available_for_work,availability_message,reply_time,now_text,accent_color`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store',
    })
    if (!res.ok) return defaultPresentation
    const [data] = await res.json()
    return {
      hidden_pages: data?.hidden_pages ?? defaultPresentation.hidden_pages,
      homepage_features: data?.homepage_features ?? [],
      available_for_work: data?.available_for_work === true,
      availability_message: data?.availability_message || 'Available for new projects',
      reply_time: data?.reply_time || '',
      now_text: data?.now_text || '',
      accent_color: data?.accent_color || null,
    }
  } catch { return defaultPresentation }
})
