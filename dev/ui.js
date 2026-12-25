// Puts one screen up, to look at it.
window.ui={
  night(map='marsh',hero='wren',t=400){save.map=map;save.sel=hero;begin();$('#travel').hidden=true;document.body.classList.add('test');G.t=t;G.lv=14;G.weps=[{id:HEROES[hero].wep,lv:6,evo:true,plus:1,mods:{damage:.2}},{id:'storm',lv:4,mods:{}},{id:'ring',lv:6,mods:{}},{id:'broth',lv:2,mods:{}}].filter((w,i,a)=>a.findIndex(v=>v.id===w.id)===i);G.pas={bellows:2,wick:3,heart:1};stats();retrick();G.hp=G.max*.62;G.coins=214;G.kills=1893;G.pts=81250;G.chain=320;G.glass=7;G.ult=.7;G.bless={id:'flame',t:28,m:40};hudSlots();hud()},
  chest(n=5,gold=1){G.gold=gold;const r=Math.random;let k=0;Math.random=()=>k++===0?{5:.01,3:.1,2:.3,1:.9}[n]:r();openChest();Math.random=r},
  hold(f){window.held=f;requestAnimationFrame=()=>0}
};
window.fwd=(f,s)=>{for(let i=0;i<s*60;i++)f(1/60)};
window.hush=()=>{$('#badge').classList.remove('on')};
