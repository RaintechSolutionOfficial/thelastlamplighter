// Checks for the newer systems, run inside the page: await checkNew()
window.quietNight=(hero='wren',map='marsh')=>{closePanel();$('#title').hidden=true;save.map=map;newRun(hero);mode='play';G.elite=G.swarm=G.ringAt=G.miniAt=G.eventAt=G.troubleAt=1e9;G.bossN=99;G.spawn=-1e9;G.said=99;G.weps=[];G.pas={};G.combo={};stats();retrick(true)};
window.dummy=(dx=60,dy=0,hp=1e6,kind='mud')=>{const e=foe(kind,G.x+dx,G.y+dy);e.hp=e.max=hp;e.spd=0;return e};
window.runFor=(s,each)=>{for(let i=0;i<s*60;i++){G.inv=1;G.hp=Math.max(1,Math.min(G.hp,G.max));each?.(i);if(mode!=='play')mode='play';clock+=1/60;step(1/60);if(i%20===0)render()}};
window.checkNew=()=>{const out=[],ok=(n,v,x='')=>out.push([n,!!v,x]);const old=readMove;readMove=()=>[0,0];const was=JSON.stringify(save);
  try{
    ok('thirty-three weapons, thousands of combinations',WEAPON_IDS.length===33&&COMBOS.length===7698,COMBOS.length);
    ok('every combination has its own name and text',new Set(COMBOS.map(c=>c.name)).size===COMBOS.length&&new Set(COMBOS.map(c=>JSON.stringify(c.needs))).size===COMBOS.length);
    // every tool hurts what is near it, at every level and evolved
    for(const id of WEAPON_IDS){const dmg=[];for(const[lv,evo]of[[1],[3],[6],[6,true]]){quietNight();G.weps=[{id,lv,cd:.05,evo,mods:{}}];stats();retrick(true);for(const[x,y]of[[60,0],[-70,20],[20,75],[-10,-70],[110,40]])dummy(x,y);runFor(6);dmg.push(Math.round(Object.values(G.by).reduce((a,b)=>a+b,0)))}ok('tool '+id,dmg[0]>0&&dmg[3]>dmg[0]*1.8,dmg.join(' '))}
    // every meeting of elements does something
    for(const k in REACTIONS){quietNight();const l=[[30,0],[-30,10],[0,40]].map(p=>dummy(...p));const hp=()=>l.reduce((a,e)=>a+e.hp,0),h0=hp();G.hp=50;regrid();react(k,G.x,G.y,20,'x:test',2);runFor(3);ok('meeting '+k,hp()<h0,Math.round(h0-hp()))}
    // modifications change the numbers they name
    for(const m of MOD_IDS){quietNight();const id=m==='pierce'?'ember':'storm';G.weps=[{id,lv:3,cd:9,mods:{}}];stats();G.S={};const a={...st(id)};G.weps[0].mods={[m]:m==='count'||m==='pierce'?2:.2};G.S={};const b=st(id),key={damage:'dmg',speed:'cd',cooldown:'cd',crit:'crit',critDamage:'cm',element:'dmg',count:'n',pierce:'pierce',blast:'area',leech:'leech',chain:'chain'}[m];ok('modification '+m,key==='cd'?b.cd<a.cd:b[key]>a[key],`${a[key]} ${b[key]}`)}
    // five tools, five charms, never more
    quietNight();G.lv=40;let most=0;for(let i=0;i<160;i++){const c=pick(draw(3));if(c)grant(c);most=Math.max(most,G.weps.length)}ok('never more than five tools',most===5&&Object.keys(G.pas).length===5,most);ok('modification cards turn up',G.weps.some(w=>Object.keys(w.mods).length),JSON.stringify(G.weps.map(w=>w.mods)));
    ok('combinations are recorded once',(()=>{const n=save.n.combos;recombine();return save.n.combos===n&&n>0})(),save.n.combos);
    // ultimates
    for(const h of HERO_IDS){quietNight(h);const e=[dummy(60,0),dummy(-90,30),dummy(20,-120)],h0=e.reduce((a,x)=>a+x.hp,0);regrid();G.ult=1;ultimate();const used=G.ult===0;runFor(4.5);const d=h0-e.reduce((a,x)=>a+x.hp,0);ok('ultimate '+h,used&&(d>0||h==='tock'),Math.round(d))}
    // statuses
    quietNight();const e=dummy(80);poison(e,5,'x:t');ignite(e,5,'x:t');chill(e,1);e.curse=G.t+2;const h0=e.hp;runFor(3);ok('poison and fire keep hurting',e.hp<h0-20,Math.round(h0-e.hp));
  }catch(x){ok('ran to the end',false,x.stack)}
  readMove=old;save=readSave(was);mode='title';const bad=out.filter(o=>!o[1]);return{passed:out.length-bad.length,of:out.length,bad:bad.map(b=>b.join(' | ')),notes:out.filter(o=>/^tool|^ult/.test(o[0])).map(o=>o[0]+': '+o[2])}};
