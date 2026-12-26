/** Makes the trailer from the game itself: bun dev/trailer.ts [launch-kit/trailer.mp4]. To look at shots only: bun dev/trailer.ts sheet folder [shot,shot] [pictures] */
import { edge } from './edge.ts';
import { mp4 } from './mp4.ts';
const web = Bun.serve({ port: 0, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); return /[\\~:]|\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
type Page = Awaited<ReturnType<typeof edge>>;
interface Shot { id: string; at: number; len: number; ui: string[] }
/** A hidden window with the game in it, its clock stopped, ready to be filmed. */
async function camera(): Promise<Page> {
  const b = await edge(); await b.size(1920, 1080); await b.go(`http://127.0.0.1:${web.port}/`, 700);
  await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/trailer.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`); await b.run('film.ready()'); return b;
}
/** The menus are part of the page, not of the canvas: they are photographed, and the film shows the photograph. */
async function menus(b: Page, s: Shot) { for (const k of s.ui) { await b.run(`film.setUi('${s.id}','${k}')`); await Bun.sleep(450); const r = await b.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 2 } }); await b.run(`film.pic('${k}','data:image/png;base64,${r.data}')`); } }
/** Shares the shots out over a few windows, the longest first. */
async function spread<T>(shots: Shot[], windows: number, work: (b: Page, s: Shot) => Promise<T>) {
  const queue = [...shots].sort((a, b) => b.len - a.len), done = new Map<string, T>();
  await Promise.all(Array.from({ length: Math.min(windows, queue.length) }, async () => { const b = await camera(); try { for (let s = queue.shift(); s; s = queue.shift()) { await menus(b, s); done.set(s.id, await work(b, s)); const bad = b.log.find(l => !l.includes('favicon')); if (bad) throw new Error(s.id + ': ' + bad); } } finally { await b.close(); } }));
  return done;
}
interface Reel { id: string; first: number; sizes: number[]; keys: number[]; data: string; desc: string; space: { matrix?: string }; events: unknown[] }
const bytes = (s: string) => new Uint8Array(Buffer.from(s, 'base64'));
/** Every shot in its own order, one after another, with the sound mixed over all of them. */
async function make(file: string, all: Shot[]) {
  const t0 = performance.now(), reels = await spread(all, 6, (b, s) => b.run<Reel>(`film.shoot('${s.id}',${RATE})`)), order = [...reels.values()].sort((a, b) => a.first - b.first);
  let next = 0; for (const r of order) { if (r.first !== next) throw new Error(`${r.id} starts at picture ${r.first}, but the one before it ends at ${next}`); if (r.desc !== order[0]!.desc) throw new Error(r.id + ' was packed differently'); next += r.sizes.length; }
  console.log(`${order.length} shots, ${next} pictures, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  const b = await camera(); try {
    await b.run('window.E=[];1'); for (const r of order) await b.run(`E.push(...${JSON.stringify(r.events)}),1`);
    const m = await b.run<{ lufs: number; peak: number; notes: number; env: number[]; secs: number }>('film.mix(E)'), s = await b.run<{ sizes: number[]; data: string; desc: string }>('film.encodeSound()'); if (b.log.some(l => !l.includes('favicon'))) throw new Error(b.log.join('\n'));
    console.log(`sound: ${m.notes} notes, ${m.lufs.toFixed(1)} LUFS, highest peak ${(20 * Math.log10(m.peak)).toFixed(1)} dB`); console.log('level per beat:', m.env.join(' '));
    let n = 0; const keys = order.flatMap(r => { const k = r.keys.map(i => i + n); n += r.sizes.length; return k; });
    const out = mp4({ width: 1920, height: 1080, fps: 60, video: { sizes: order.flatMap(r => r.sizes), data: Buffer.concat(order.map(r => bytes(r.data))), desc: bytes(order[0]!.desc), keys, matrix: order[0]!.space?.matrix === 'bt709' ? 1 : 6 }, audio: { sizes: s.sizes, data: bytes(s.data), desc: bytes(s.desc), rate: 48000 } });
    await Bun.write(file, out); console.log(`${file}: ${(out.length / 1e6).toFixed(1)} MB, ${(n / 60).toFixed(1)} s, colours ${JSON.stringify(order[0]!.space)}`);
  } finally { await b.close(); }
}
/** Bits a second for the picture. */
const RATE = 5.8e6;
const [mode, ...rest] = process.argv.slice(2);
try {
  const first = await camera(), all = await first.run<Shot[]>('film.shots()'); await first.close();
  if (mode === 'sheet') {
    const [folder, only, n = '8'] = rest, want = only && only !== 'all' ? only.split(',') : all.map(s => s.id), odd = want.filter(id => !all.some(s => s.id === id));
    if (!folder || odd.length) throw new Error(folder ? `no such shot: ${odd}. There are: ${all.map(s => s.id)}` : 'say which folder the sheets go in');
    await spread(all.filter(s => want.includes(s.id)), 6, async (b, s) => { const r = await b.run<{ url: string; ms: number; frames: number }>(`film.sheet('${s.id}',${n})`); await Bun.write(`${folder}/${s.id}.jpg`, Buffer.from(r.url.split(',')[1], 'base64')); console.log(s.id, r.frames + ' pictures', (r.ms / r.frames).toFixed(1) + ' ms each'); });
  } else await make(mode ?? 'launch-kit/trailer.mp4', all);
} catch (e) { console.log('FAIL', (e as Error).message.slice(0, 1200)); process.exitCode = 1; } finally { web.stop(true); }
process.exit();
