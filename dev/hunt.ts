/** Hunts for errors: plays pieces of nights in every place, with sound running, full screens of words, both languages, and half of it on a device
 *  that asks for less movement. bun dev/hunt.ts [seconds for each window, 45] */
import { edge } from './edge.ts';
const web = Bun.serve({ port: 0, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); if (p === '/favicon.ico') return new Response(''); return /\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
const secs = Number(process.argv[2]) || 45, found = new Map<string, string>(); let pieces = 0;
await Promise.all([0, 1, 2, 3, 4].map(async n => { const b = await edge(), less = n % 2 === 1; try {
  await b.size(...([[1366, 768], [390, 844], [1240, 800], [812, 375], [1920, 950]] as const)[n]!);
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: less ? 'reduce' : 'no-preference' }] });
  await b.go(`http://127.0.0.1:${web.port}/`, 700);
  for (const f of ['ui', 'checks-new', 'checks-phones', 'checks-hunt']) await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/${f}.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`);
  const r = await b.run<{ pieces: number; bad: [string, string][] }>(`hunt(${n},5,${secs * 1000})`); pieces += r.pieces; for (const [k, v] of r.bad) found.set(k, v);
} catch (e) { found.set('window ' + n, (e as Error).message.slice(0, 500)); } finally { for (const l of b.log) if (!/gstatic|googleapis|firebase|favicon/.test(l)) found.set(l.slice(0, 200), 'in the console'); await b.close(); } }));
web.stop(true); console.log(`${pieces} pieces of nights, ${found.size} kinds of errors`); for (const [k, v] of found) console.log('-', k, '\n    ', v); process.exit(found.size ? 1 : 0);
