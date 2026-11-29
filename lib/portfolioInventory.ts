import 'server-only';
import { siteConfig } from '@/site.config';
import { supabaseAdmin } from './supabaseAdmin';
export const inventoryTables = ['projects', 'designs', 'articles', 'services', 'client_logos', 'design_campaigns', 'portfolio_entries', 'products', 'journey_entries', 'certifications', 'experiences', 'education', 'testimonials', 'courses', 'course_lessons', 'site_settings', 'client_projects'];
export type InventoryRow = {
    id: string;
    title?: string;
    name?: string;
    [key: string]: unknown;
};
export async function portfolioInventory() {
    const groups = await Promise.all(inventoryTables.map(async (table) => { const rows: InventoryRow[] = []; for (let offset = 0;; offset += 500) {
        const { data, error } = await supabaseAdmin.from(table).select('*').order('id').range(offset, offset + 499);
        if (error)
            throw new Error(`Could not inspect ${table}. Apply migrations and retry.`);
        rows.push(...data);
        if (data.length < 500)
            break;
    } return { table, rows }; }));
    return [...groups, { table: 'site_config', rows: [{ id: 'config', title: 'Site configuration', config: siteConfig }] }];
}
export function references(groups: Awaited<ReturnType<typeof portfolioInventory>>, url: string) { return groups.flatMap(g => g.rows.filter(r => JSON.stringify(r).replaceAll('&amp;', '&').includes(url)).map(r => ({ table: g.table, id: String(r.id), title: String(r.title || r.name || g.table) }))); }
export function imageUrls(value: unknown): string[] {
    if (typeof value === 'string')
        return value.match(/https:\/\/[^\s<>"']+\.(?:png|jpe?g|webp|avif|gif|svg)(?:\?[^\s<>"']*)?/gi) || [];
    if (Array.isArray(value))
        return value.flatMap(imageUrls);
    if (value && typeof value === 'object')
        return Object.values(value).flatMap(imageUrls);
    return [];
}
