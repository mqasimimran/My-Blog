import { NextRequest, NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/requireAdminSession'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

const types: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf', 'application/zip': 'zip' }
export async function POST(req: NextRequest) {
  const denied = await requireAdminSession()
  if (denied) return denied
  const b = await req.json().catch(() => ({}))
  if (!types[b.type] || !Number.isInteger(b.size) || b.size < 1 || b.size > 20 * 1024 * 1024) return NextResponse.json({ error: 'Choose a JPG, PNG, WebP, PDF or ZIP up to 20 MB.' }, { status: 400 })
  const path = `${crypto.randomUUID()}.${types[b.type]}`
  const { data, error } = await supabaseAdmin.storage.from('client-private').createSignedUploadUrl(path)
  if (error) return NextResponse.json({ error: 'Private storage unavailable. Apply the client review rooms migration.' }, { status: 500 })
  return NextResponse.json({ path, token: data.token }, { headers: { 'Cache-Control': 'no-store' } })
}
export async function GET(req: NextRequest) {
  const denied = await requireAdminSession()
  if (denied) return denied
  const path = req.nextUrl.searchParams.get('path') || ''
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf|zip)$/.test(path)) return NextResponse.json({ error: 'Invalid file' }, { status: 400 })
  const { data, error } = await supabaseAdmin.storage.from('client-private').createSignedUrl(path, 300)
  if (error) return NextResponse.json({ error: 'File unavailable' }, { status: 404 })
  return NextResponse.json({ url: data.signedUrl }, { headers: { 'Cache-Control': 'no-store' } })
}
