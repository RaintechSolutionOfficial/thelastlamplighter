/** Pictures of the same moment at several window sizes, to judge the hero's size and the width of the view: bun dev/size.ts folder */
import { mkdir } from 'node:fs/promises';
import { edge } from './edge.ts';
import { serve } from './serve.ts';
const dir = process.argv[2] ?? 'shots', port = Number(process.argv[3] ?? 8749), web = serve(port), sizes: [string, number, number, number][] = [['laptop', 1366, 768, 1], ['desktop', 1920, 1080, 1], ['phone', 390, 844, 3], ['window', 1920, 950, 1], ['side', 844, 390, 3]];
await mkdir(dir, { recursive: true });
await Promise.all(sizes.map(async ([n, w, h, d]) => { const b = await edge(); try { await b.size(w, h, d, d > 2); await b.go(`http://localhost:${port}/play?watch&hero=bram&map=town`, 600);
  const r = await b.run(`(async()=>{await Promise.all(['20px "Jersey 15"','700 20px "Pixelify Sans"'].map(f=>document.fonts.load(f)));let i=0;while(i++<1400&&(i<600||mode!=='play')){if(mode==='play')step(1/60);else if(crate1)chestStep(1/60);watchStep(1/60)}eye.hold=true;const t=performance.now();for(let k=0;k<30;k++)render();const ms=(performance.now()-t)/30;await new Promise(r=>setTimeout(r,500));const near=G.foes.filter(e=>Math.abs(e.x-G.x)<VW/2&&Math.abs(e.y-G.y)<VH/2).length;return [PX,VW,VH,'hero '+Math.round(60*(typeof HERO_SCALE==='number'?HERO_SCALE:1)*PX/devicePixelRatio)+' px high','drawn in '+ms.toFixed(1)+' ms',near+' of '+G.foes.length+' creatures in view'].join(' | ')})()`);
  console.log(n.padEnd(8), r); await b.shot(`${dir}/${n}.png`); if (b.log.length) console.log(b.log.slice(0, 2)); } finally { await b.close(); } }));
web.stop(true); process.exit(0);
