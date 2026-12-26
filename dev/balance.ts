/** Damage a second of every tool, in a crowd and against one large creature: bun dev/balance.ts [browsers] [file.json] [tool,tool] */
import { edge } from './edge.ts';
const parts = Number(process.argv[2] ?? 6), file = process.argv[3], only = (process.argv[4] ?? '').split(',').filter(Boolean);
const web = Bun.serve({ port: 0, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); return /\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
const one = async (part: number) => {
  const b = await edge();
  try {
    await b.size(1240, 800); await b.go(`http://127.0.0.1:${web.port}/`, 700);
    for (const f of ['ui', 'checks-new', 'balance']) await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/${f}.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`);
    return await b.run<Record<string, number | string>[]>(`(async()=>{save.set.mute=true;return balance(${part},${parts},${JSON.stringify(only)})})()`);
  } finally { await b.close(); }
};
const rows = (await Promise.all(Array.from({ length: parts }, (_, i) => one(i)))).flat().sort((a, b) => Number(b.evo) - Number(a.evo));
const cols = Object.keys(rows[0]!);
console.log([cols, ...rows.map(r => cols.map(c => r[c] ?? ''))].map(l => l.map((v, i) => String(v).padEnd(i ? 9 : 11)).join('')).join('\n'));
if (file) await Bun.write(file, JSON.stringify(rows, null, 1));
web.stop(true); process.exit(0);
