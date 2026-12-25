/** Runs every in-page check of the game side by side: bun dev/checks-all.ts */
import { edge } from './edge.ts';
const web = Bun.serve({ port: 8746, hostname: '127.0.0.1', async fetch(r) { const p = decodeURIComponent(new URL(r.url).pathname), f = Bun.file('.' + (p === '/' ? '/index.html' : p)); if (p === '/favicon.ico') return new Response(Bun.file('src/web/img/icon-32.png')); return /\/\.|\.\./.test(p) || !await f.exists() ? new Response('', { status: 404 }) : new Response(f); } });
const suites: [string, string[], string, [number, number, number?]?][] = [
  ...[0, 1, 2].map(i => [`arms${i + 1}of3`, ['ui', 'checks-new', 'checks-arms'], `await checkArms(${i},3)`] as [string, string[], string]),
  ...([[1366, 768], [1920, 950], [390, 844, 3]] as [number, number, number?][]).map(s => [`view${s[0]}`, ['ui', 'checks-new', 'checks-view'], 'await checkView()', s] as [string, string[], string, [number, number, number?]]),
  ...([[1240, 800], [390, 780], [812, 375]] as [number, number][]).map(s => [`dialogs${s[0]}`, ['ui', 'checks-new', 'checks-dialogs'], 'await checkDialogs()', s] as [string, string[], string, [number, number]]),
  ['endless', ['ui', 'checks-new', 'checks-endless'], 'await checkEndless()', [1366, 768]],
  ['review', ['ui', 'checks-review'], 'await checkReview()'], ['final', ['ui', 'checks-new', 'checks-final'], 'await checkFinal()'], ['new', ['ui', 'checks-new'], 'await checkNew()'], ['foes', ['ui', 'checks-new', 'checks-foes'], 'await checkFoes()'],
  ['wonders', ['ui', 'checks-wonders'], 'await checkWonders()'], ['core', ['ui', 'checks'], 'await checks()'], ['places', ['ui', 'checks-places'], 'await checkPlaces()'], ['fixes', ['ui', 'checks-fixes'], '[...await checkFixes(),...await checkSecond()]'],
];
let failed = 0; const queue = [...suites];
const line = (r: any): [boolean, string] => { if (typeof r === 'string') { const m = /^(\d+) of (\d+)/.exec(r); return [!!m && m[1] === m[2], r]; } if (Array.isArray(r)) { const bad = r.filter(x => x[0] !== 'ok'); return [!bad.length, `${r.length - bad.length} of ${r.length} ${bad.map(x => x.join(' ')).join('; ')}`]; } return [r.passed === r.of, `${r.passed} of ${r.of} ${r.bad.join('; ')}`]; };
await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { for (let s; s = queue.shift();) { const [name, files, code, size = [1240, 800]] = s, t = Date.now(), b = await edge(); try {
  await b.size(...size); await b.go('http://127.0.0.1:8746/', 700);
  for (const f of files) await b.run(`new Promise((r,x)=>{const s=document.createElement('script');s.src='/dev/${f}.js';s.onload=()=>r(1);s.onerror=x;document.head.append(s)})`);
  const [ok, text] = line(await b.run(`(async()=>{save.set.mute=true;return ${code}})()`)); if (!ok || b.log.length) failed++; console.log(ok ? 'ok  ' : 'FAIL', name.padEnd(11), text.trim(), b.log.length ? 'errors: ' + b.log.slice(0, 3).join(' | ') : '', `(${((Date.now() - t) / 1000).toFixed(0)} s)`);
} catch (e) { failed++; console.log('FAIL', name, (e as Error).message.slice(0, 500)); } finally { await b.close(); } } }));
web.stop(true); process.exit(failed ? 1 : 0);
