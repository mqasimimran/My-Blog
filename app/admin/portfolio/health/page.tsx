'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminNav from '@/app/admin/AdminNav';
type Report = {
    issues: {
        title: string;
        issue: string;
        href: string;
    }[];
    checks: {
        url: string;
        status: string;
    }[];
    totalLinks: number;
    nextOffset: number | null;
};
export default function Health() {
    const [report, setReport] = useState<Report | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState('');
    async function load(links = false, offset = 0) { setBusy(true); setError(''); try {
        const res = await fetch(`/api/admin/portfolio-health?links=${links}&offset=${offset}`);
        const json = await res.json();
        if (!res.ok)
            throw new Error(json.error);
        setReport(prev => ({ ...json, checks: offset ? [...(prev?.checks || []), ...json.checks] : json.checks }));
    }
    catch (e) {
        setError(String(e));
    }
    finally {
        setBusy(false);
    } }
    useEffect(() => { let active = true; fetch('/api/admin/portfolio-health').then(async (r) => { const j = await r.json(); if (!r.ok)
        throw new Error(j.error); return j; }).then(j => { if (active)
        setReport(j); }).catch(e => { if (active)
        setError(String(e)); }); return () => { active = false; }; }, []);
    return <div className="flex min-h-screen"><AdminNav /><main className="min-w-0 flex-1 p-6 md:p-10"><h1 className="type-h2">Portfolio health</h1><p className="my-4 text-ink-500">Check completeness and review external destinations. Some sites block automated checks; “could not verify” does not mean broken.</p><button disabled={busy} onClick={() => load(true, report?.checks.length ? report.nextOffset || 0 : 0)} className="rounded-lg border border-ink-100 px-5 py-3">{busy ? 'Checking…' : report?.checks.length && report.nextOffset !== null ? 'Check next links' : 'Check external links'}</button>{error && <p role="alert" className="my-4">{error}</p>}{report && <><h2 className="type-h3 mt-8">{report.issues.length} content checks to review</h2><ul>{report.issues.map((i, n) => <li key={n} className="border-b border-ink-100 py-4"><Link className="font-medium underline" href={i.href}>{i.title}</Link><p className="text-ink-500">{i.issue}</p></li>)}</ul><h2 className="type-h3 mt-8">External links ({report.checks.length}/{report.totalLinks})</h2><ul>{report.checks.map(i => <li key={i.url} className="break-all border-b border-ink-100 py-4"><a href={i.url} target="_blank" rel="noopener noreferrer" className="underline">{i.url}</a><p>{i.status}</p></li>)}</ul></>}</main></div>;
}
