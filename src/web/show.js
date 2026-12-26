/* ---------- the demo at its own web address ---------- */
// Everything open, for showing the game to somebody. Counters go just far enough to open the map; medals already met are not handed out again.
function openAll(){save.set=structuredClone(readSave((()=>{try{return localStorage.getItem(SAVE_KEY)}catch{return null}})()).set);save.own=[...HERO_IDS];save.motts=MOTTS.map(m=>m.id);save.relics=RELICS.map(r=>r.id);save.met=1;save.coins=5000;
  for(const k of ROUTE)for(const g of MAPS[k].open)save.n[g.stat]=Math.max(save.n[g.stat]||0,g.goal);for(const m of MEDALS)if((m.val()||0)>=m.goal)save.ach[m.id]=1;for(const p of PAGES)if(p.ok())save.pages[p.id]=1;save.due=[];store()}
if(WATCH||DEMO&&!save.met)openAll();
if(WEB&&!WATCH){const e=document.createElement('small');e.id='about';e.innerHTML=DEMO?'Demo: everything is open, and kept apart from your real game. <a href="/play">Start the real game</a>':'<a href="/">About the game</a>, or <a href="/play?demo">try it with everything open</a>';$('#title').append(e)}

/* ---- the game playing itself, on the front page ---- */
const eye={hero:'wren',map:'marsh',x:0,y:0,t:0,side:1,at:-9,hold:false};
// Away from danger, towards sparks, and round whatever is in the way.
function wander(){let x=0,y=0;const push=(dx,dy,d,w)=>{x+=dx/d*w;y+=dy/d*w};
  for(const e of G.foes){const dx=G.x-e.x+.01,dy=G.y-e.y+.01,l=Math.hypot(dx,dy),d=l-e.r;if(d<95)push(dx,dy,l,(e.boss?9:1)*1500/Math.max(d,8)**1.7)}
  for(const b of G.bad){const dx=G.x-b.x+.01,dy=G.y-b.y,d=Math.hypot(dx,dy);if(d<90)push(dx,dy,d,4)}
  for(const f of G.fx)if(f.k==='mark'){const dx=G.x-f.x+.01,dy=G.y-f.y,d=Math.hypot(dx,dy);if(d<f.r+20)push(dx,dy,d,6)}
  let to=null,m=1e9;for(const q of[...G.gems,...G.drops]){const d=Math.hypot(q.x-G.x,q.y-G.y)/(q.k?3:1);if(d<m){m=d;to=q}}if(to)push(to.x-G.x,to.y-G.y,Math.hypot(to.x-G.x,to.y-G.y)||1,3);
  const l=Math.hypot(x,y)||1;x/=l;y/=l;if(G.bump&&x*G.wallX+y*G.wallY<-.2){if(G.t-eye.at>=1.2)eye.side=-x*G.wallY+y*G.wallX<0?-1:1;eye.at=G.t}if(G.t-eye.at<.3&&G.wallX!==undefined){x=-G.wallY*eye.side+G.wallX*.2;y=G.wallX*eye.side+G.wallY*.2}
  eye.x+=(x-eye.x)*.14;eye.y+=(y-eye.y)*.14;const n=Math.hypot(eye.x,eye.y);return n<.12?[0,0]:[eye.x/Math.max(1,n),eye.y/Math.max(1,n)]}
// Starts late in a night with the hero's own tool, a joined one and two more, different every time, shortly before the first boss.
function watchNight(){const own=HEROES[eye.hero].wep,two=pick(FUSION_IDS.filter(f=>!WEAPONS[f].from.includes(own))),kit=[own,two];while(kit.length<4){const k=pick(WEAPON_IDS);if(!kit.includes(k)&&!WEAPONS[two].from.includes(k))kit.push(k)}save.sel=eye.hero;save.map=eye.map;save.mott=eye.mott||pick(MOTTS).id;save.relic='';save.set.mute=true;save.due=[];begin();$('#travel').hidden=true;
  G.t=166;G.lv=15;G.elite=G.t+7;G.swarm=G.t+30;G.ringAt=G.t+60;G.bandAt=G.t+3;G.miniAt=G.t+95;G.evAt=G.trAt=1e9;G.said=99;G.weps=kit.map((id,i)=>({id,lv:i<2?6:4,evo:i<2,plus:0,cd:.3+i*.2,mods:{}}));G.pas={wick:3,heart:2,coat:2,bellows:1};
  stats();retrick(true);G.hp=G.max;G.kills=612;G.pts=48200;G.coins=96;G.chain=130;G.ult=.8;for(let i=0;i<46;i++)foe(oneOf(waveNow()),...edge());hudSlots();hud();eye.x=eye.y=eye.t=0;eye.at=-9}
// Upgrades and chests are shown for a moment, and then something is taken.
function watchStep(dt){if(eye.hold)return false;if(!G)return true;if(mode==='play'){eye.t=0;if(G.hp<G.max*.35)G.hp+=G.max*.3*dt;if(G.ult>=1&&G.foes.length>14)ultimate();if(G.t>330||G.room)watchNight();return true}
  eye.t+=dt;const b=[...document.querySelectorAll('#panel .opts [data-a]')];
  if(mode==='level'){eye.i??=Math.random()*b.length|0;const k=eye.i%Math.max(1,b.length);b[k]?.classList.toggle('aim',eye.t>.7);if(eye.t>1.4){eye.i=undefined;eye.t=0;acts[k]?.()}}
  else if(mode==='chest'){if(crate1?.l&&crate1.t>crate1.end+1.3)takeAll()}else if(mode==='over'||mode==='win')watchNight();return true}
if(WATCH){document.body.classList.add('watch');readMove=wander;audioOn=()=>{};pause=()=>{};HTMLElement.prototype.focus=()=>{};
  const aim1=q=>{if(Object.hasOwn(HEROES,q.get('hero')||''))eye.hero=q.get('hero');if(Object.hasOwn(PLACES,q.get('map')||''))eye.map=q.get('map')};aim1(ASKED);
  addEventListener('message',e=>{if(e.origin!==location.origin||typeof e.data!=='string')return;if(e.data==='hold'||e.data==='go'){eye.hold=e.data==='hold';return}aim1(new URLSearchParams(e.data));watchNight()})}
