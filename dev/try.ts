/** Runs one line of code in the game, in a hidden browser: bun dev/try.ts "checks-new checks-arms" "arms()" [picture.png] [width height] */
import { edge } from './edge.ts';
const [files, code, shot, w, h] = process.argv.slice(2), web = Bun.serve({ port: 0, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); return /\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
const b = await edge();
try {
  await b.size(Number(w ?? 1240), Number(h ?? 800)); await b.go(`http://127.0.0.1:${web.port}/`, 700);
  for (const f of files.split(' ').filter(Boolean)) await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/${f}.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`);
  const r = await b.run(`(async()=>{save.set.mute=true;return ${code}})()`);
  console.log(Array.isArray(r) ? r.map(x => Array.isArray(x) ? x.join('\t') : JSON.stringify(x)).join('\n') : typeof r === 'string' ? r : JSON.stringify(r));
  if (shot) await b.shot(shot);
  if (b.log.length) console.log('errors:', b.log.slice(0, 5).join('\n'));
} catch (e) { console.log('FAIL', (e as Error).message.slice(0, 900)); if (b.log.length) console.log('errors:', b.log.slice(0, 5).join('\n')); } finally { await b.close(); web.stop(true); }
process.exit(0);
