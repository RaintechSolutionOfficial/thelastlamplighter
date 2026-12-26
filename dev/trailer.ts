/** Makes the trailer from the game itself: bun dev/trailer.ts [launch-kit/trailer.mp4]. To look at shots only: bun dev/trailer.ts sheet folder [shot,shot] [pictures] */
import { edge } from './edge.ts';
const web = Bun.serve({ port: 0, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); return /\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
type Page = Awaited<ReturnType<typeof edge>>;
interface Shot { id: string; at: number; len: number; ui: string[] }
/** A hidden window with the game in it, its clock stopped, ready to be filmed. */
async function camera(): Promise<Page> {
  const b = await edge(); await b.size(1920, 1080); await b.go(`http://127.0.0.1:${web.port}/`, 700);
  await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/trailer.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`); await b.run('film.ready()'); return b;
}
/** The menus are part of the page, not of the canvas: they are photographed, and the film shows the photograph. */
async function menus(b: Page, s: Shot) { for (const k of s.ui) { await b.run(`film.setUi('${s.id}','${k}')`); await Bun.sleep(450); const r = await b.send('Page.captureScreenshot', { format: 'png' }); await b.run(`film.pic('${k}','data:image/png;base64,${r.data}')`); } }
/** Shares the shots out over a few windows, the longest first. */
async function spread<T>(shots: Shot[], windows: number, work: (b: Page, s: Shot) => Promise<T>) {
  const queue = [...shots].sort((a, b) => b.len - a.len), done = new Map<string, T>();
  await Promise.all(Array.from({ length: Math.min(windows, queue.length) }, async () => { const b = await camera(); try { for (let s = queue.shift(); s; s = queue.shift()) { await menus(b, s); done.set(s.id, await work(b, s)); const bad = b.log.find(l => !l.includes('favicon')); if (bad) throw new Error(s.id + ': ' + bad); } } finally { await b.close(); } }));
  return done;
}
const [mode, ...rest] = process.argv.slice(2);
try {
  const first = await camera(), all = await first.run<Shot[]>('film.shots()'); await first.close();
  if (mode === 'sheet') {
    const [folder, only, n = '8'] = rest, want = only && only !== 'all' ? only.split(',') : all.map(s => s.id);
    await spread(all.filter(s => want.includes(s.id)), 4, async (b, s) => { const r = await b.run<{ url: string; ms: number; frames: number }>(`film.sheet('${s.id}',${n})`); await Bun.write(`${folder}/${s.id}.jpg`, Buffer.from(r.url.split(',')[1], 'base64')); console.log(s.id, r.frames + ' pictures', (r.ms / r.frames).toFixed(1) + ' ms each'); });
  }
} catch (e) { console.log('FAIL', (e as Error).message.slice(0, 1200)); process.exitCode = 1; } finally { web.stop(true); }
process.exit();
