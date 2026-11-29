import { supabase } from '@/lib/supabase'
export async function uploadPrivateMedia(file: File): Promise<string> {
  const res = await fetch('/api/admin/private-media', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: file.type, size: file.size }) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Upload failed')
  const { error } = await supabase.storage.from('client-private').uploadToSignedUrl(data.path, data.token, file, { contentType: file.type })
  if (error) throw error
  return data.path
}
export async function previewPrivateMedia(path: string): Promise<string> {
  const res = await fetch(`/api/admin/private-media?path=${encodeURIComponent(path)}`)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Preview unavailable')
  return data.url
}
