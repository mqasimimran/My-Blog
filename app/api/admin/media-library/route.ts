import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/requireAdminSession';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { portfolioInventory, imageUrls, references } from '@/lib/portfolioInventory';
import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
function fail(e: unknown) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Media request failed' }, { status: 400 }); }
export async function GET() { const denied = await requireAdminSession(); if (denied)
    return denied; try {
    const groups = await portfolioInventory();
    const { data, error } = await supabaseAdmin.from('media_assets').select('*');
    if (error)
        throw error;
    const all = new Map<string, {
        id?: string;
        title: string;
        url: string;
    }>();
    for (const group of groups)
        for (const row of group.rows)
            for (const url of imageUrls(row))
                all.set(url, { title: String(row.title || row.name || url.split('/').pop()), url });
    for (const row of data || [])
        all.set(row.url, row);
    return NextResponse.json({ data: [...all.values()].map(a => ({ ...a, uses: references(groups, a.url) })) });
}
catch (e) {
    return fail(e);
} }
export async function POST(req: NextRequest) { const denied = await requireAdminSession(); if (denied)
    return denied; try {
    const body = await req.json();
    if (typeof body.url !== 'string' || typeof body.title !== 'string' || body.title.length > 200)
        throw new Error('Invalid media');
    const url = new URL(body.url);
    const allowed = [process.env.R2_PUBLIC_URL, process.env.NEXT_PUBLIC_SUPABASE_URL].filter(Boolean).map(v => new URL(v!).origin);
    if (url.protocol !== 'https:' || !allowed.includes(url.origin) || url.search || url.hash)
        throw new Error('Use an uploaded file URL from your storage.');
    const { error } = await supabaseAdmin.from('media_assets').upsert({ url: url.href, title: body.title }, { onConflict: 'url' });
    if (error)
        throw error;
    return NextResponse.json({ ok: true });
}
catch (e) {
    return fail(e);
} }
export async function DELETE(req: NextRequest) { const denied = await requireAdminSession(); if (denied)
    return denied; try {
    const id = req.nextUrl.searchParams.get('id');
    const { data: asset, error } = await supabaseAdmin.from('media_assets').select('*').eq('id', id).single();
    if (error || !asset)
        throw new Error('Register this media in the library before deleting it.');
    const uses = references(await portfolioInventory(), asset.url);
    if (uses.length)
        throw new Error('This asset is used by content, including drafts. Remove those references first.');
    const url = new URL(asset.url);
    if (process.env.R2_PUBLIC_URL && url.href.startsWith(process.env.R2_PUBLIC_URL.replace(/\/$/, '') + '/')) {
        const key = decodeURIComponent(url.href.slice(process.env.R2_PUBLIC_URL.replace(/\/$/, '').length + 1));
        if (!/^(blog-images|resume-images)\//.test(key) || key.includes('..'))
            throw new Error('Unsupported storage path');
        const c = new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! } });
        await c.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME!, Key: key }));
    }
    else {
        const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;
        if (url.origin !== origin)
            throw new Error('Unsupported storage host');
        const m = url.pathname.match(/^\/storage\/v1\/object\/public\/(blog-images|resume-images)\/(.+)$/);
        if (!m || decodeURIComponent(m[2]).includes('..'))
            throw new Error('Unsupported storage path');
        const { error } = await supabaseAdmin.storage.from(m[1]).remove([decodeURIComponent(m[2])]);
        if (error)
            throw error;
    }
    const { error: removeError } = await supabaseAdmin.from('media_assets').delete().eq('id', id);
    if (removeError)
        throw removeError;
    return NextResponse.json({ ok: true });
}
catch (e) {
    return fail(e);
} }
