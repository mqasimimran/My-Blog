import { youtubeClip } from './portfolioVideo';
export const studioKinds = ['video', 'experiment', 'desk', 'related', 'comparison', 'grid'] as const;
export type StudioKind = typeof studioKinds[number];
export type StudioEntry = {
    id: string;
    kind: StudioKind;
    title: string;
    description: string;
    category: string;
    target_path: string;
    url: string;
    cover_url: string;
    before_url: string;
    images: string[];
    published: boolean;
    publish_at: string | null;
    order_index: number;
};
export function safeLink(value: string): boolean {
    if (/^\/(?!\/)/.test(value))
        return !/[\\\s]/.test(value);
    try {
        const u = new URL(value);
        return u.protocol === 'https:' && !u.username && !u.password;
    }
    catch {
        return false;
    }
}
export function instagramPost(value: string) {
    try {
        const u = new URL(value);
        if (u.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(u.hostname) || u.port || u.username || u.password)
            return null;
        const m = u.pathname.match(/^\/(p|reel|tv)\/([\w-]+)\/?$/);
        return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : null;
    }
    catch {
        return null;
    }
}
export function studioError(row: Partial<StudioEntry>) {
    for (const key of ['title', 'kind', 'url', 'cover_url', 'before_url', 'category', 'description', 'target_path'] as const)
        if (row[key] !== undefined && typeof row[key] !== 'string')
            return 'Invalid text field.';
    if (row.images !== undefined && (!Array.isArray(row.images) || row.images.some(v => typeof v !== 'string' || !v.trim())))
        return 'Each tile must have an image URL.';
    if (row.order_index !== undefined && !Number.isInteger(row.order_index))
        return 'Display order must be a whole number.';
    if (!row.kind || !studioKinds.includes(row.kind))
        return 'Choose a content type.';
    if (!row.title?.trim() || row.title.length > 160)
        return 'Enter a title of up to 160 characters.';
    for (const value of [row.url, row.cover_url, row.before_url, ...(row.images || [])])
        if (value && !safeLink(value))
            return 'Use an HTTPS URL or a local /path.';
    if (row.target_path && !/^\/(?!\/)[^\s\\]*$/.test(row.target_path))
        return 'Choose a relative website page path.';
    if (row.publish_at && !Number.isFinite(Date.parse(row.publish_at)))
        return 'Enter a valid publish date.';
    if (row.kind === 'video' && !youtubeClip(row.url) && !instagramPost(row.url || ''))
        return 'Use a YouTube video, Shorts, or public Instagram post/reel link.';
    if (row.kind === 'comparison' && (!row.before_url || !row.cover_url || !row.target_path))
        return 'A comparison needs before and after images and a destination page.';
    if (row.kind === 'grid' && (!(row.images?.length) || row.images.length > 12 || row.images.length % 3 !== 0 || !row.target_path))
        return 'Use 3, 6, 9 or 12 tile images, in left-to-right order, and a destination page.';
    if (row.kind === 'related' && (!row.url || !row.target_path))
        return 'Select the source page and the related destination.';
    return null;
}
