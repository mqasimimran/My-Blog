import 'server-only';
import { lookup } from 'node:dns/promises';
import { request } from 'node:https';
import { isIP } from 'node:net';
export function publicAddress(ip: string) {
    if (isIP(ip) === 6)
        return /^[23][0-9a-f]{3}:/i.test(ip) && !ip.toLowerCase().startsWith('2001:db8:');
    const p = ip.split('.').map(Number);
    return p.length === 4 && p.every(n => Number.isInteger(n) && n >= 0 && n <= 255) && ![0, 10, 127].includes(p[0]) && p[0] < 224 && !(p[0] === 169 && p[1] === 254) && !(p[0] === 172 && p[1] >= 16 && p[1] <= 31) && !(p[0] === 192 && p[1] === 168) && !(p[0] === 100 && p[1] >= 64 && p[1] <= 127) && !(p[0] === 198 && [18, 19].includes(p[1]));
}
export async function checkPublicLink(value: string): Promise<string> {
    let u: URL;
    try {
        u = new URL(value);
    }
    catch {
        return 'Invalid URL';
    }
    if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443') || u.hostname.includes(':') || u.hostname === 'localhost')
        return 'Unsupported URL';
    try {
        const addresses = await lookup(u.hostname, { all: true });
        if (!addresses.length || addresses.some(a => !publicAddress(a.address)))
            return 'Private address blocked';
        const ip = addresses[0];
        // Pin the validated DNS result for this request. Never follow redirects to unvalidated destinations.
        return await new Promise(resolve => { const req = request(u, { method: 'HEAD', lookup: (_host, _options, cb) => cb(null, ip.address, ip.family), timeout: 5000 }, res => { res.resume(); const status = res.statusCode || 0; resolve(status === 404 || status === 410 ? 'Broken (' + status + ')' : status >= 200 && status < 300 ? 'OK' : status >= 300 && status < 400 ? 'Redirect — review destination' : 'Could not verify (' + status + ')'); }); req.on('timeout', () => req.destroy(new Error('Timeout'))); req.on('error', () => resolve('Could not verify — timeout or connection error')); req.end(); });
    }
    catch {
        return 'Could not verify — DNS error';
    }
}
