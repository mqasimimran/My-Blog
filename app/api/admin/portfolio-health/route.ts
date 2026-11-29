import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/requireAdminSession';
import { portfolioInventory } from '@/lib/portfolioInventory';
import { checkPublicLink } from '@/lib/checkPublicLink';
export async function GET(req: NextRequest) {
    const denied = await requireAdminSession();
    if (denied)
        return denied;
    try {
        const groups = await portfolioInventory(), issues: {
            title: string;
            issue: string;
            href: string;
        }[] = [], links = new Set<string>();
        for (const { table, rows } of groups) {
            for (const r of rows) {
                const title = String(r.title || r.name || table);
                const href = table === 'projects' ? `/admin/projects/edit/${r.id}` : table === 'designs' ? `/admin/designs/edit/${r.id}` : table === 'articles' ? `/admin/edit/${r.id}` : table === 'services' ? `/admin/services/edit/${r.id}` : '/admin/portfolio';
                if (table === 'projects') {
                    if (!r.feature_image && !(r.screenshots as string[] | undefined)?.length)
                        issues.push({ title, href, issue: 'Missing cover' });
                    if (!r.description)
                        issues.push({ title, href, issue: 'Missing short description' });
                    if (!r.problem || !r.approach || !r.outcome)
                        issues.push({ title, href, issue: 'Case study needs brief, approach or deliverables/outcome' });
                }
                if (table === 'designs' && !(r.images as string[] | undefined)?.length)
                    issues.push({ title, href, issue: 'Missing design images' });
                if (table === 'design_campaigns' && !r.summary)
                    issues.push({ title, href: '/admin/campaigns', issue: 'Missing case study' });
                for (const key of ['live_url', 'github_url', 'play_url', 'website_url', 'url', 'verify_url'])
                    if (typeof r[key] === 'string' && String(r[key]).startsWith('https://'))
                        links.add(String(r[key]));
            }
            if (table === 'projects' && rows.filter(r => r.featured).length > 4)
                issues.push({ title: 'Homepage selection', issue: 'More than four projects featured. Consider a smaller selection.', href: '/admin/portfolio' });
        }
        const all = [...links];
        const offset = Math.max(0, Number(req.nextUrl.searchParams.get('offset')) || 0);
        const batch = all.slice(offset, offset + 10);
        const checks = req.nextUrl.searchParams.get('links') === 'true' ? await Promise.all(batch.map(async (url) => ({ url, status: await checkPublicLink(url) }))) : [];
        return NextResponse.json({ issues, checks, totalLinks: all.length, nextOffset: offset + batch.length < all.length ? offset + batch.length : null });
    }
    catch (e) {
        return NextResponse.json({ error: e instanceof Error ? e.message : 'Check failed' }, { status: 500 });
    }
}
