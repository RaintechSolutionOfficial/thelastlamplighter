// How strong every tool really is, measured in the game itself. Use it through dev/balance.ts, which shares the list out over several browsers.
// The same seed every time, so that two runs can be compared; nothing is drawn, so that it is quick.
window.fixed=seed=>{const old=Math.random;let q=seed;Math.random=()=>{q=q+0x6d2b79f5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return()=>{Math.random=old}};
// A crowd that walks in, dies and is replaced, or one large creature by itself. Gives back damage a second, and the most shots and patches there were at one time.
window.trial=(id,lv,evo,hp,{n=45,s=10,pas={},seed=7}={})=>{const back=fixed(seed);try{quietNight('bram');G.weps=[{id,lv,cd:.05,evo,plus:0,mods:{}}];G.pas={...pas};stats();retrick(true);const put1=d=>{const a=rnd(TAU),e=dummy(Math.cos(a)*d,Math.sin(a)*d*.8,hp);e.spd=n>1?55:40;if(n<2)e.heavy=.15};
  for(let i=0;i<n;i++)put1(n>1?rnd(390,90):200);let most=0;for(let i=0;i<s*60;i++){G.inv=1;G.hp=G.max;if(mode!=='play')mode='play';clock+=1/60;let live=0;for(const e of G.foes)if(!e.dead)live++;while(live++<n)put1(390);step(1/60);most=Math.max(most,G.shots.length+G.zones.length)}
  return{dps:Math.round(Object.values(G.by).reduce((a,b)=>a+b,0)/s),most,st:wstat(G.weps[0])}}finally{back()}};
// The charms somebody has by the tenth minute.
const LATE={wick:5,bellows:5,lens:5,twin:2,nail:3};
window.balance=(part,parts,only)=>{const old=readMove,was=JSON.stringify(save);readMove=()=>[0,0];save.set.numbers=false;const f=(x,d=2)=>+x.toFixed(d);
  try{return(only?.length?only:[...WEAPON_IDS,...FUSION_IDS]).filter((x,i)=>i%parts===part).map(id=>{const j=!!WEAPONS[id].from,a=j?null:trial(id,1,false,30),b=j?null:trial(id,6,false,150),c=trial(id,6,true,400),d=trial(id,6,true,1e8,{n:1}),e=trial(id,6,true,1500,{pas:LATE}),g=trial(id,6,true,1e8,{n:1,pas:LATE});
    return{id,l1:a?.dps,l6:b?.dps,evo:c.dps,alone:d.dps,late:e.dps,lateAlone:g.dps,most:e.most,cd1:a&&f(a.st.cd),cd6:b&&f(b.st.cd),cdE:f(c.st.cd),cdL:f(e.st.cd),nE:c.st.n,nL:e.st.n,aL:f(e.st.area)}})}finally{readMove=old;Object.assign(save,JSON.parse(was));home()}};
