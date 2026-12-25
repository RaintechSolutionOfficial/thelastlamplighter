/** Pictures of the dialogs at one window size: bun dev/looks.ts folder width height "name=code;;name=code" */
import { edge } from './edge.ts';
const [dir, w, h, list] = process.argv.slice(2) as [string, string, string, string], web = Bun.serve({ port: 0, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); return /\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
const b = await edge();
try {
  await b.size(Number(w), Number(h)); await b.go(`http://127.0.0.1:${web.port}/`, 700);
  for (const f of ['ui', 'checks-new']) await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/${f}.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`);
  await b.run(`(()=>{save.set.mute=true;save.coins=4200})()`);
  for (const [name, code] of list.split(';;').map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)] as const; })) { const r = await b.run(`(async()=>{${code}})()`); await Bun.sleep(350); await b.shot(`${dir}/${name}.png`); if (r !== undefined) console.log(name, JSON.stringify(r)); }
} catch (e) { console.log('FAIL', (e as Error).message.slice(0, 600)); } finally { const l = b.log.filter(x => !/favicon/.test(x)); if (l.length) console.log('errors:', l.slice(0, 5).join('\n')); await b.close(); web.stop(true); }
process.exit(0);
