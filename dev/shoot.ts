/** Takes the pictures for the front page from the game itself: bun dev/shoot.ts (build first), or only the title: bun dev/shoot.ts title */
import { mkdir } from 'node:fs/promises';
import { appIcon, LOGO } from '../src/web/logo.ts';
import { edge } from './edge.ts';
import { serve } from './serve.ts';
const web = serve(8743), at = 'http://127.0.0.1:8743', b = await edge(), out = 'src/web/img/';
await mkdir(out, { recursive: true });
// Icons, from the one drawing.
const icon = async (file: string, n: number, body: string, clear = false) => { await b.size(n, n); await b.send('Emulation.setDefaultBackgroundColorOverride', clear ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {}); await b.go('data:text/html,' + encodeURIComponent(`<body style="margin:0"><img src="data:image/svg+xml,${encodeURIComponent(body)}" style="display:block;width:100vw;height:100vh">`), 300); await b.shot(out + file); };
await icon('icon-192.png', 192, appIcon(4)); await icon('icon-512.png', 512, appIcon(4)); await icon('icon-180.png', 180, appIcon(5)); await icon('icon-mask.png', 512, appIcon(8)); await icon('icon-32.png', 32, appIcon(4)); await icon('logo.png', 960, LOGO, true);
await b.send('Emulation.setDefaultBackgroundColorOverride', {});
// Faces and tools, as small pictures that go straight into the page.
await b.size(1280, 800); await b.go(at + '/play?demo', 1500); await b.run(`Promise.all(['20px "Jersey 15"','700 20px "Pixelify Sans"'].map(f=>document.fonts.load(f))).then(()=>1)`); await Bun.sleep(700);
const art = await b.run<Record<string, string>>(`Object.fromEntries([...HERO_IDS.map(k=>['!'+k,ICO['!'+k]]),...MOTTS.map(m=>['?'+m.id,ICO['?'+m.id]]),...WEAPON_IDS.flatMap(k=>[[k,ICO[k]],[k+'*',ICO[k+'*']]]),...FUSION_IDS.map(k=>[k+'*',ICO[k+'*']]),...ROUTE.map(k=>['@'+k,emblem(PLACES[k].em,48).toDataURL()])])`);
await Bun.write('src/web/art.json', JSON.stringify(art, null, 1) + '\n');
await b.run(`$('#about').remove();1`); await Bun.sleep(400); await b.shot(out + 'title.webp');
await b.size(1200, 630); await Bun.sleep(900); await b.shot(out + 'share.jpg');
if (process.argv[2] === 'title') { await b.close(); web.stop(true); process.exit(0); }
// One real moment from each place.
const who: Record<string, string> = { marsh: 'wren', town: 'bram', wood: 'posy', yard: 'morrow', ice: 'alder', shore: 'ines', vault: 'odile', cinder: 'tock', glass: 'sable', throne: 'corin' };
// Plays `secs` seconds as fast as it can, then stops the clock. Every place gets a hidden window of its own, so they run side by side.
const stage = async (e: typeof b, map: string, hero: string, secs: number) => {
  await e.go(`${at}/play?watch&map=${map}&hero=${hero}`, 1200);
  await e.run(`(()=>{let n=0;const max=${secs}*60;while(n++<max*3&&(n<max||mode!=='play')){if(mode==='play')step(1/60);else if(crate1)chestStep(1/60);watchStep(1/60)}})()`);
  // A moment of real time, for the letters, the map and the notices.
  const ended = await e.run(`(async()=>{await Promise.all(['20px "Jersey 15"','700 20px "Pixelify Sans"'].map(f=>document.fonts.load(f)));const nap=t=>new Promise(r=>setTimeout(r,t));let i=0;do await nap(700);while(mode!=='play'&&i++<12);eye.hold=true;for(const s of['#badge','#toast','#say','#shout','#intro'])$(s).style.display='none';return mode})()`);
  if (ended !== 'play') throw new Error(`${map} ended in ${ended}`);
  await Bun.sleep(400);
};
const jobs: [string, string, string, number, number, number, number][] = [...Object.entries(who).map(([m, h]): [string, string, string, number, number, number, number] => [m, m, h, 26, 960, 600, 1]), ['phone', 'marsh', 'wren', 22, 390, 800, 2]];
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(async ([file, map, hero, secs, w, h, scale]) => { const e = await edge(); try { await e.size(w, h, scale, scale > 1); await stage(e, map, hero, secs); await e.shot(`${out}${file}.webp`); b.log.push(...e.log); } finally { await e.close(); } }));
console.log('problems:', b.log.length ? b.log : 'none');
await b.close(); web.stop(true);
