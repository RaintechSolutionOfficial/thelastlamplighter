/** Takes the devlog pictures: every kind of creature on two of them, the enemy roaring, and the last fight. bun dev/parade.ts (build first), or one of them: bun dev/parade.ts roar */
import { edge } from './edge.ts';
import { serve } from './serve.ts';
const only = process.argv[2], web = serve(8744), out = 'src/web/img/', page = await Bun.file('dev/parade.js').text();
const small = [['moth', 'mud', 'bat', 'hollow', 'beetle', 'toad', 'rat'], ['stump', 'hound', 'candle', '', 'singer', 'shade', 'orrery'], ['skarcher', 'mage', 'wyvern', 'zombie', 'goblin', 'troll', 'thornling']];
const large = [['queen', 'king', 'snuffer', 'warden'], ['astrarch', 'cinder', 'drowned', 'gloam']];
await Promise.all(([['foes', 'marsh', 'wren', small], ['bosses', 'yard', 'corin', large]] as const).filter(j => !only || j[0] === only).map(async ([file, map, hero, rows]) => {
  const e = await edge();
  try {
    await e.size(960, 600); await e.go('http://127.0.0.1:8744/play?demo', 1200); await e.run(page);
    console.log(file, await e.run(`parade('${map}','${hero}',${JSON.stringify(rows)})`), 'creatures', e.log.length ? e.log : ''); await Bun.sleep(300); await e.shot(`${out}${file}.webp`);
  } finally { await e.close(); }
}));
if (!only || only === 'roar') { const e = await edge(); try {
  await e.size(960, 600); await e.go('http://127.0.0.1:8744/play?demo', 1200);
  // the clock of the scene is held at the moment when he is loudest
  await e.run(`(async()=>{await document.fonts.load('20px "Jersey 15"');save.set.mute=true;save.sel='wren';save.mott='';home();renderTitle();depart(()=>1);Object.defineProperty(leaving,'at',{get:()=>clock-1.62});await new Promise(r=>setTimeout(r,400))})()`); await e.shot(`${out}roar.webp`);
} finally { await e.close(); } }
// the last fight, while thorns grow towards the hero
if (!only || only === 'unlit') { const e = await edge(); try {
  await e.size(960, 600); await e.go('http://127.0.0.1:8744/play?demo', 1200);
  await e.run(`(async()=>{await document.fonts.load('20px "Jersey 15"');window.requestAnimationFrame=()=>0;Object.assign(save.set,{mute:true,calm:false});save.map='throne';save.mott='';closePanel();$('#title').hidden=true;{const now=Date.now;Date.now=()=>1798189000000;newRun('wren');Date.now=now}mode='play';Object.assign(G,{t:592,bossN:2,lv:99,miniAt:1e9,elite:1e9,swarm:1e9,ringAt:1e9,bandAt:1e9,evAt:1e9});readMove=()=>[0,0];
    const go=(s,f)=>{for(let i=0;i<s*60;i++){if(mode!=='play')mode='play';if(f&&f()===false)return;G.hp=G.max;G.inv=1;G.xp=0;clock+=1/60;step(1/60)}};go(30,()=>!(G.boss&&!G.rite&&G.king));go(2);const b=G.boss;kingHalt(b);b.busy=b.open=0;G.king.wardAt=1e9;Object.assign(G,free(b.x+235,b.y+95));go(.4);b.cd=99;b.phase=1;KINGDO.spines(b,1);go(1.12);G.inv=0;for(const s of['#hud','#toast','#say','#shout','#intro','#badge'])if($(s))$(s).style.display='none';render()})()`); await e.shot(`${out}unlit.webp`);
} finally { await e.close(); } }
web.stop(true);
