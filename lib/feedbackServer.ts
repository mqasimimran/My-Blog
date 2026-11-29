import { supabaseAdmin } from '@/lib/supabaseAdmin'

export async function getBoard(token: string) {
  if (!/^[a-f0-9]{16,64}$/.test(token)) return null
  const { data } = await supabaseAdmin.from('feedback_boards').select('id, title, client_name, image_url, status, approved_name, approved_at, image_path, version_label, revoked, client_project_id').eq('public_token', token).maybeSingle()
  if (!data || data.revoked) return null
  if (data.client_project_id) {
    const { data: room } = await supabaseAdmin.from('client_projects').select('revoked').eq('id', data.client_project_id).maybeSingle()
    if (!room || room.revoked) return null
  }
  if (data.image_path) {
    const signed = await supabaseAdmin.storage.from('client-private').createSignedUrl(data.image_path, 300)
    if (!signed.data) return null
    data.image_url = signed.data.signedUrl
  }
  return data
}
export async function getComments(boardId: string) {
  const { data } = await supabaseAdmin.from('feedback_comments').select('id, x, y, body, author_name, from_owner, resolved, created_at').eq('board_id', boardId).order('created_at')
  return data || []
}
