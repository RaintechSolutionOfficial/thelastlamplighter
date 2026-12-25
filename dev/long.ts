/** Lets the self-playing game run a minute with every hero and place, as fast as it can: bun dev/long.ts */
import { edge } from './edge.ts';
import { serve } from './serve.ts';
const web = serve(8747), out: [string, ...(string | number)[]][] = [], logs: string[] = [];
await Promise.all([0, 1, 2, 3].map(async n => { const b = await edge(); try { await b.size(800, 500); await b.go('http://localhost:8747/play?watch', 500);
  out.push(...await b.run(`(async()=>{eye.hold=true;await new Promise(r=>setTimeout(r,100));const out=[],t0=performance.now(),H=HERO_IDS,M=Object.keys(PLACES);
  for(let j=${n};j<84&&performance.now()-t0<50000;j+=4){eye.hero=H[j%12];eye.map=M[j%7];eye.hold=false;watchNight();const kit=G.weps.map(w=>w.id).join('+');let stuck=0,worst=0,low=9;try{for(let i=0;i<3600;i++){if(mode==='play'){step(1/60);stuck=0}else{if(crate1)chestStep(1/60);stuck++}watchStep(1/60);worst=Math.max(worst,stuck);if(G)low=Math.min(low,G.hp/G.max);if(i%600===0){render();await 0}}
    out.push([eye.hero+' '+eye.map+' '+kit,'ok',+(worst/60).toFixed(1),+low.toFixed(2),mode])}catch(e){out.push([eye.hero+' '+eye.map+' '+kit,'ERROR',e.stack.slice(0,300),0,mode])}eye.hold=true}
  if(Object.keys(localStorage).length)out.push(['storage','ERROR','something was saved',0,'']);return out})()`)); logs.push(...b.log); } finally { await b.close(); } }));
web.stop(true); const bad = out.filter(o => o[1] !== 'ok');
console.log(`${out.length} minutes, ${bad.length} with errors, longest wait outside play ${Math.max(...out.map(o => Number(o[2]) || 0))} s, lowest health ${Math.min(...out.filter(o => o[1] === 'ok').map(o => Number(o[3])))}, tools seen: ${new Set(out.flatMap(o => o[0].split(' ')[2]?.split('+') ?? [])).size}`);
for (const x of [...bad.slice(0, 5), ...logs.slice(0, 5)]) console.log(x); process.exit(bad.length || logs.length ? 1 : 0);
