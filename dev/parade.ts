/** Takes the devlog pictures: every kind of creature on two of them, and the enemy roaring. bun dev/parade.ts (build first), or one of them: bun dev/parade.ts roar */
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
web.stop(true);
