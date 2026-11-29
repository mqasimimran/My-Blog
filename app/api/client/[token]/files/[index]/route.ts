import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
export async function GET(_req: Request, {params}: {params:Promise<{token:string;index:string}>}) {
  const {token,index} = await params
  const missing = () => NextResponse.json({error:'File unavailable'},{status:404})
  if (!/^[a-f0-9]{16,64}$/.test(token) || !/^\d{1,4}$/.test(index)) return missing()
  const {data:room} = await supabaseAdmin.from('client_projects').select('files,revoked').eq('public_token',token).maybeSingle()
  const file = room?.files?.[Number(index)]
  if (!room || room.revoked || !file?.path) return missing()
  const {data,error} = await supabaseAdmin.storage.from('client-private').createSignedUrl(file.path,60,{download:true})
  if (error || !data) return missing()
  return new NextResponse(null,{status:302,headers:{Location:data.signedUrl,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}})
}
