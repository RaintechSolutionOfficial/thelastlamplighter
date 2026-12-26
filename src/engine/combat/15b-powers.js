/* ---------- elements, combinations and ultimates ---------- */
// What each creature cannot stand, and what it shrugs off.
const WEAK={},SAFE={};for(const k in FOES){WEAK[k]=FOES[k].weak;SAFE[k]=FOES[k].safe}
const shed=el=>ELEMENTS[el].col;
const poison=(e,dmg,src)=>{if(!(e.pois>0)||dmg>=e.pd){e.pd=dmg;e.ps=src}e.pois=4;e.pt??=.5};
const chill=(e,t)=>{if(e.boss){e.slow=Math.max(e.slow,t);return}e.stun=Math.max(e.stun||0,t);e.ice=Math.max(e.ice||0,t)};
function afflict(e,what,dmg,src){if(e.dead)return;const k=1+G.element;
  if(what==='burn')ignite(e,dmg*.16*k,src);else if(what==='stun')e.stun=Math.max(e.stun||0,.6*k);else if(what==='freeze')chill(e,1.1*k);else if(what==='poison')poison(e,dmg*.14*k,src);else if(what==='curse')e.curse=G.t+4*k;else if(what==='slow')e.slow=Math.max(e.slow,1.6*k);else if(what==='cut')hurt(e,dmg*.6*k,src,0,0,0,{el:'steel'})}
const STATUS={fire:'burn',storm:'stun',frost:'freeze',venom:'poison',light:'burn',shadow:'curse',steel:'cut'};
// Everything along a line.
function along(x,y,a,len,half,fn){const c=Math.cos(a),s=Math.sin(a),n=Math.ceil(len/90),met=new Set();for(let i=0;i<n;i++){const q=(i+.5)/n*len;near(x+c*q,y+s*q,len/n/2+half,e=>{if(met.has(e))return;const dx=e.x-x,dy=e.y-y,t=dx*c+dy*s;if(t<-e.r||t>len+e.r||Math.abs(dy*c-dx*s)>half+e.r)return;met.add(e);fn(e,c,s)})}}
const ray=(x,y,a,len,w,col,t=.2)=>G.fx.push({k:'ray',x,y,a,len,w,col,t,m:t});
const shard=(x,y,a,dmg,src,el,v=360,p=2,k='shard')=>{if(G.shots.length<200)G.shots.push({k,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:7*G.area,dmg,p,t:.7,hit:new Set(),src,el,col:shed(el)})};
const cloud=(x,y,r,dmg,t,src,o={})=>{if(G.zones.length>60)return;const z={x,y,r,r0:r,dmg,t,m:t,b:G.t,tick:0,src,cloud:1,el:'venom',also:'poison',...o};G.zones.push(z);return z};
const well=(x,y,r,dmg,t,src,o={})=>{const z={x,y,r,r0:r,dmg,t,m:t,b:G.t,tick:0,src,well:1,el:'shadow',also:'curse',...o};G.zones.push(z);return z};
// Two elements meeting. `n` creatures are hit, or the place itself when there are none.
function react(key,x,y,dmg,src,n=1){const q=REACTIONS[key],col=shed(q.el),A=G.area,hit=(e,k,dx=0,dy=0,pow=60)=>{hurt(e,dmg*k,src,dx,dy,pow,{el:q.el});afflict(e,q.also,dmg,src)};
  if(q.also==='heal')heal(1.5);
  switch(q.act){
    case'burst':blast(x,y,54*A,[col,'#fff8d8']);sfx('boom',.12,x);near(x,y,54*A,(e,dx,dy)=>hit(e,1.1,dx,dy,110));break;
    case'bolt':{const l=[{x,y,r:14}];near(x,y,130,e=>{if(l.length<n+1)l.push(e);return l.length<n+1});l.slice(0,n).forEach((e,i)=>after(i*.07,()=>{const X=e.x,Y=e.y;fall(e,[col,'#ffffff']);near(X,Y,34*A,(o,dx,dy)=>hit(o,1.4,dx,dy,60))}));break}
    case'cloud':cloud(x,y,46*A*(n>1?1.35:1),dmg*.32,2.6,src,{el:q.el,also:q.also});break;
    case'nova':G.fx.push({k:'ring',x,y,r:115*A,t:.45,m:.45,col});sfx('ward',.2,x);near(x,y,115*A,(e,dx,dy)=>hit(e,.9,dx,dy,160));break;
    case'beam':for(let i=0,a=rnd(TAU);i<Math.min(3,n+(key==='light+light'?1:0));i++){const b=a+i*Math.PI/2,c=Math.cos(b),s=Math.sin(b),L=230*A;ray(x-c*L,y-s*L,b,L*2,13,col,.26);along(x-c*L,y-s*L,b,L*2,13,e=>hit(e,1))}sfx('beam',.12,x);break;
    case'collapse':well(x,y,64*A,dmg*1.5,.55,src,{el:q.el,also:q.also});break;
    case'blades':case'shards':{const m=(q.act==='blades'?5:7)+(n>1?3:0),a=rnd(TAU);for(let i=0;i<m;i++)shard(x,y,a+i/m*TAU,dmg*(q.act==='blades'?.6:.45),src,q.el,q.act==='blades'?300:420,q.act==='blades'?4:2,q.act==='blades'?'blade':'shard');sfx('swing',.12,x);break}
    case'freeze':G.fx.push({k:'ring',x,y,r:95*A,t:.4,m:.4,col});sfx('ice',.15,x);near(x,y,95*A,(e,dx,dy)=>hit(e,.6,dx,dy,20));break}}
const fall=(e,pal)=>{G.fx.push({k:'bolt',c:0,pal,x:e.x,y:e.y,t:.26,m:.26,z:Array.from({length:7},()=>rnd(16,-16)),w:pick([-1,1])});sfx('zap',.12,e.x)};

// The generated combinations that work right now, sorted by when they act.
function recombine(quiet){const on=activeCombos(kitOf(G.hero,G.weps,G.pas)),before=G.combo||{},fresh=[],own=id=>held(id)?.id||id;
  G.combo={};G.procs={};G.chants=[];G.gifts=[];G.charge=0;
  for(const c of on){G.combo[c.id]=1;const e=c.effect;if(e.k==='proc')for(const w of new Set(e.to.map(own)))(G.procs[w]||=[]).push(c);if(e.k==='chant')G.chants.push(c);if(e.k==='gift'){(G.gifts[own(e.to[0])]||=[]).push(c);G.charge+=e.charge}
    if(!before[c.id]&&!quiet){if(!save.n['combo.'+c.id]){tell({t:'combo',id:c.id,tier:c.tier});if(c.tier!=='fitting')fresh.unshift(c);else fresh.push(c)}}}
  // A joined tool has what is meant for itself, and the better half of what is meant for either of the two it was.
  G.boon=comboMods(on);for(const w of G.weps){const f=WEAPONS[w.id].from;if(!f)continue;const o={...G.boon[w.id]},[a,b]=f.map(id=>G.boon[id]||{});for(const k of MOD_IDS){const v=Math.max(a[k]||0,b[k]||0);if(v)o[k]=(o[k]||0)+v}G.boon[w.id]=o}
  const big=fresh.filter(c=>c.tier!=='fitting');if(!big.length)return;const c=big[0],w=own(c.effect.to.find(id=>held(id))||c.effect.to[0]);
  if(big.length>1)badge(w,`${big.length} new combinations`,'Now working',0,big.slice(0,3).map(c=>c.name).join(', '));else badge(w,c.name,{bond:'New bond',triad:'New triad',legend:'Legendary pair',ultimate:'Ultimate form',arcane:'Arcane trio',gift:'New gift',kin:'Kindred tools',pocket:'Shared pocket',colours:'New colours',crown:'Crowned tool',secret:'A secret of '+HEROES[G.hero].name}[c.tier],0,c.text)}
function comboHit(e,w,S){const l=G.procs[w];if(l)for(const c of l)if(!(G.tc[c.id]>G.t)&&G.sparked<8){const q=c.effect;G.tc[c.id]=G.t+q.gap*rnd(1.25,.85);G.sparked++;const x=e.x,y=e.y,dmg=(12+S.blow*.5)*q.power*hpK();after(.01,()=>react(q.react,x,y,dmg,'x:'+c.id,q.n))}
  const g=G.gifts[w];if(g&&Math.random()<.14)afflict(e,STATUS[pick(g).effect.el],S.blow,'x:'+g[0].id)}
const hpK=()=>1+G.t/420; // combinations keep some pace with the night
function chantStep(){G.sparked=0;for(const c of G.chants){G.tc[c.id]??=G.t+rnd(c.effect.gap,2);if(G.tc[c.id]>G.t||!G.foes.length)continue;const q=c.effect,S=st(q.to.find(held));G.tc[c.id]=G.t+q.gap;const l=closest(12);if(!l.length)continue;
  for(let i=0;i<Math.min(q.n,l.length);i++){const e=pick(l);after(.05+i*.12,()=>react(q.react,e.x,e.y,(14+S.blow*.7)*q.power*hpK(),'x:'+c.id,1))}}}
// The thickest crowd in sight.
function crowd(R=70,reach=1e9){let b=null,m=-1;for(let i=0,l=G.foes;i<12&&l.length;i++){const e=pick(l);if(e.dead||!seen(e)||Math.hypot(e.x-G.x,e.y-G.y)>reach)continue;let n=e.boss?6:e.elite?3:0;near(e.x,e.y,R,()=>{n++});if(n>m){m=n;b=e}}return b}

Object.assign(FIRE,{
  broth(w,s){let ok=false;for(let i=0;i<s.n;i++){const e=crowd(60,420);if(!e)break;ok=true;G.shots.push({k:'ladle',x:G.x,y:G.y,x0:G.x,y0:G.y,x1:e.x+rnd(16,-16),y1:e.y+rnd(12,-12),t:.6,s,w,src:w.id,evo:w.evo,lv:w.lv,c:tier(w)})}if(!ok)return false;sfx('pour',.1);act('attack',Math.atan2(G.shots.at(-1).y1-G.y,G.shots.at(-1).x1-G.x))},
  hand(w,s){w.h=(w.h||0)+1;const c=tier(w),L=230*s.area,[A]=HUE.hand[c],turn=w.h%12===0,go=(a,k=1)=>{ray(G.x,G.y,a,L,10*k,A,.2);along(G.x,G.y,a,L,12,(e,q,z)=>{hurt(e,s.dmg*k,'hand',q,z,40);if(w.lv>4)e.slow=Math.max(e.slow,.5)})};
    for(let i=0;i<s.n;i++)go(-Math.PI/2+(w.h/12+i/s.n)*TAU);if(w.h%3===0)sfx('tick',.05);
    if(turn){if(w.evo){for(let i=0;i<12;i++)go(i/12*TAU,1.4);sfx('bell',.3)}else if(w.lv>2){G.fx.push({k:'ring',x:G.x,y:G.y,r:150*s.area,t:.4,m:.4,col:A});near(G.x,G.y,150*s.area,(e,dx,dy)=>hurt(e,s.dmg*1.4,'hand',dx,dy,90));sfx('bell',.3)}}
    return s.cd/12/s.spd}, // twelve strokes to a turn
  spark(w,s){const t=aimed(1)[0];if(!t||Math.hypot(t.x-G.x,t.y-G.y)>430)return false;w.mag=(w.mag||0)+1;const last=w.mag%6===0,a=Math.atan2(t.y-G.y,t.x-G.x),c=tier(w);act('attack',a);sfx('shot',.05);G.fx.push({k:'flare',t:.08,m:.08});
    for(let i=0;i<s.n;i++){const b=a+(i-(s.n-1)/2)*.11+rnd(.04,-.04);G.shots.push({k:'pellet',x:G.x+Math.cos(a)*14,y:G.y-4+Math.sin(a)*14,vx:Math.cos(b)*s.spd,vy:Math.sin(b)*s.spd,r:6*bulk(s),dmg:s.dmg,p:s.pierce,t:.55,hit:new Set(),src:'spark',c,sure:last&&w.lv>2,evo:w.evo})}
    if(last)after(.1,()=>sfx('reload',.1));return s.cd*(last?.65:.07)}, // six quick shots and the reload are one round
  thorn(w,s){const l=aimed(Math.max(1,s.n));if(!l.length)return false;sfx('thorn',.1);const a0=Math.atan2(l[0].y-G.y,l[0].x-G.x),R=20*s.area,row=(x,y,a,n)=>{for(let i=0;i<n;i++)after(i*.045,()=>{const q=46*(i+1),px=x+Math.cos(a)*q,py=y+Math.sin(a)*q,big=w.lv>2&&i===n-1,r=big?R*1.8:R;G.fx.push({k:'spike',x:px+rnd(5,-5),y:py+rnd(5,-5),r,c:tier(w),t:.4,m:.4});near(px,py,r,(e,dx,dy)=>{hurt(e,s.dmg*(big?1.6:1),'thorn',dx,dy,70);if(big)chill(e,1);else e.slow=Math.max(e.slow,.5)})})};
    act('cast',a0);const rows=s.n+(w.evo?2:0);for(let i=0;i<rows;i++){const e=l[i%l.length],a=w.evo?a0+i/rows*TAU:Math.atan2(e.y-G.y,e.x-G.x)+(i>=l.length?.35*i:0);row(G.x,G.y+8,a,6);if(w.evo)after(.16,()=>{for(const o of[-.7,.7])row(G.x+Math.cos(a)*120,G.y+8+Math.sin(a)*120,a+o,3)})}},
  scythe(w,s){sfx('scythe',.05);act('attack',FACING[G.dir]);const a=FACING[G.dir];for(let i=0;i<s.n;i++)G.shots.push({k:'scythe',x:G.x,y:G.y,a:a+i/s.n*TAU,q:26,reach:290*s.area,r:22*bulk(s),dmg:s.dmg,p:1e9,t:2.6/s.spd,sp:s.spd,hc:.4,hit:new Set(),src:'scythe',c:tier(w)})},
  snuff(w,s){let ok=false;for(let i=0;i<s.n;i++){const e=crowd(90,460);if(!e)break;ok=true;const z=well(e.x,e.y,80*s.area,s.dmg,s.dur,'snuff',{lv:w.lv,evo:w.evo,c:tier(w)});if(i===0)act('cast',Math.atan2(z.y-G.y,z.x-G.x))}if(!ok)return false;sfx('snuff',.2)}
});
const WHEN={scythe:e=>!e.boss&&!e.elite&&e.hp<e.max*(G.weps.find(w=>w.id==='scythe')?.evo?.33:.166)}; // who can be cut down at once

// Clouds and wells: the ground effects that are not fire.
function groundStep(z,dt){
  if(z.cloud){if(z.tick<=0){z.tick=.4;near(z.x,z.y,z.r,e=>{hurt(e,z.dmg,z.src,0,0,0,{el:z.el,proc:1});if(z.also!=='freeze'||Math.random()<.2)afflict(e,z.also,z.dmg*2.5,z.src);if(z.src==='broth'||z.snow)e.slow=Math.max(e.slow,.5)})}
    if(z.t<=0&&z.evo){blast(z.x,z.y,z.r,HUE.broth[3]);sfx('boom',.1,z.x);near(z.x,z.y,z.r,(e,dx,dy)=>hurt(e,z.dmg*5,z.src,dx,dy,140))}}
  if(z.well){const R2=z.r*1.8;near(z.x,z.y,R2,(e,dx,dy)=>{if(e.boss||e.flyT>0)return;const l=Math.hypot(dx,dy)||1,k=220*dt*(e.elite?.4:1);if(l>10){e.x-=dx/l*Math.min(k,l);e.y-=dy/l*Math.min(k,l)}});
    if(z.lv>2){const e=closest(1)[0];if(e){const dx=e.x-z.x,dy=e.y-z.y,l=Math.hypot(dx,dy)||1;z.x+=dx/l*45*dt;z.y+=dy/l*45*dt}}
    if(z.tick<=0){z.tick=.3;near(z.x,z.y,z.r,e=>hurt(e,z.dmg*.12,z.src,0,0,0,{el:z.el}))}
    if(z.t<=0){const col=shed(z.el),go=(k,pal)=>{blast(z.x,z.y,z.r*k,pal);sfx('boom',.08,z.x);near(z.x,z.y,z.r*k,(e,dx,dy)=>{hurt(e,z.dmg,z.src,dx,dy,200,{el:z.el,proc:1});afflict(e,z.also,z.dmg,z.src)})};go(1,[col,'#1c1230']);if(z.lv>4)for(let i=0;i<8;i++)shard(z.x,z.y,i/8*TAU,z.dmg*.35,z.src,'shadow');if(z.evo)after(.3,()=>go(1.35,['#ffe08a','#ffffff']))}}}

// Ultimates: filled by putting creatures down, and let go with Space or the button.
const ULT_AT=()=>70+12*Math.min(8,G.ults);
const ultGain=n=>{if(G.ult<1){G.ult=Math.min(1,G.ult+n*(1+G.charge+(G.hero==='corin'?.25:0)+(G.gift.charge||0))/ULT_AT());if(G.ult>=1){sfx('ready');wave(60,'#ffdf94')}}};
const ultDmg=k=>k*(26+G.lv*3.2)*G.might*hpK();
function ultimate(){if(mode!=='play'||G.ult<1||G.dead||G.room)return;G.ult=0;G.ults++;tell({t:'ultimate'});act('cast');G.anim='cast';G.animT=0;G.inv=Math.max(G.inv,.8);G.shake=Math.max(G.shake,.25);sfx('ultimate');shout(HEROES[G.hero].ultimate.name);burst(G.x,G.y,20,HEROES[G.hero].col,260);ULT[G.hero]()}
const everyone=fn=>{for(const e of[...G.foes])if(!e.dead&&inView(e))fn(e)};
const ULT={
  wren(){const d=ultDmg(1.1);for(let k=0;k<3;k++)after(k*.28,()=>{wave(200+k*70,'#ff8a3d');sfx('ember');for(let i=0;i<20;i++){const a=(i+k*.5)/20*TAU;G.shots.push({k:'ember',x:G.x,y:G.y,vx:Math.cos(a)*400,vy:Math.sin(a)*400,r:10*G.area,dmg:d,p:4,t:1.3,hit:new Set(),src:'x:ult',c:2,burn:1})}})},
  bram(){const d=ultDmg(1);for(let i=0;i<9;i++)after(i*.33,()=>{G.fx.push({k:'sweep',a:0,full:true,r:185*G.area,t:.33,m:.33,c:2,hv:1});sfx('swing');G.inv=Math.max(G.inv,.35);near(G.x,G.y,185*G.area,(e,dx,dy)=>hurt(e,d,'x:ult',dx,dy,420));parry(0,true,190)})},
  hollis(){const d=ultDmg(1.5);for(let i=0;i<20;i++)after(i*.04,()=>{const a=i/20*TAU*2;G.shots.push({k:'fly',x:G.x,y:G.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:10,dmg:d,p:6,t:4,hit:new Set(),src:'x:ult',c:2})});sfx('lure')},
  ines(){const d=ultDmg(.42);for(let j=0;j<2;j++)for(let i=0;i<8;i++)after(j*.25+i*.03,()=>{const a=(i+j*.5)/8*TAU,r=90+j*110,x=G.x+Math.cos(a)*r,y=G.y+Math.sin(a)*r*.85;blast(x,y,50*G.area);near(x,y,56*G.area,(e,dx,dy)=>hurt(e,d*3,'x:ult',dx,dy,120));const z=fire(x,y,54*G.area,d,5,'x:ult');if(z)z.burn=1;sfx('ignite',.05,x)})},
  odile(){const d=ultDmg(2);for(let i=0;i<24;i++)after(i*.08,()=>{const t=G.foes.filter(e=>!e.dead&&inView(e));if(!t.length)return;const e=pick(t);near(e.x,e.y,46*G.area,o=>{o.stun=Math.max(o.stun||0,.6)});bolt(e,d,46*G.area,'x:ult')})},
  posy(){mend(G.max*.4);const d=ultDmg(.4);for(let i=0;i<9;i++)after(i*.05,()=>{const a=i*2.4,r=i?70+i*18:0,z=cloud(G.x+Math.cos(a)*r,G.y+Math.sin(a)*r,70*G.area,d,5,'x:ult');if(z)z.c=2});sfx('food')},
  fenn(){G.aside=4;G.inv=4;G.asideT=0;sfx('toss')},
  tock(){G.still=4;sfx('bell');wave(300,'#9fe8ff')},
  sable(){const roll=pick([1,2,2,3]);toast(['','Single','Double','Triple'][roll]+' damage');const d=ultDmg(.75)*roll;for(let i=0;i<48;i++)after(i*.035,()=>{const a=i/48*TAU*4;G.shots.push({k:'pellet',x:G.x,y:G.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:7*G.area,dmg:d,p:3,t:.7,hit:new Set(),src:'x:ult',c:roll,sure:roll>2});if(i%6===0){sfx('shot');if(roll>1&&i%12===0)drop('coin',G.x+rnd(90,-90),G.y+rnd(90,-90))}})},
  alder(){const d=ultDmg(3);for(let k=1;k<5;k++)after(k*.18,()=>{const n=k*8,R=k*72;sfx('ice');for(let i=0;i<n;i++){const a=i/n*TAU,x=G.x+Math.cos(a)*R,y=G.y+Math.sin(a)*R*.9;G.fx.push({k:'spike',x,y,r:26*G.area,c:3,t:.7,m:.7});near(x,y,26*G.area,(e,dx,dy)=>{if(e.ultAt===G.ults)return;e.ultAt=G.ults;hurt(e,d,'x:ult',dx,dy,60);chill(e,2.4)})}})},
  morrow(){G.fx.push({k:'sweep',a:0,full:true,r:Math.min(VW,VH)*.55,t:.6,m:.6,c:3,hv:1});sfx('harvest');const d=ultDmg(2.6);let fed=0;after(.15,()=>everyone(e=>{const weak=!e.boss&&e.hp<e.max*.34;hurt(e,weak?e.hp+1:d*(e.boss?2:1),'x:ult',e.x-G.x,e.y-G.y,160);if(weak&&fed<24){fed++;G.fx.push({k:'soul',x:e.x,y:e.y,t:.7,m:.7})}}));after(.8,()=>mend(Math.min(G.max*.35,fed*1.5+4)))},
  corin(){G.snuff=1.2;const z=well(G.x,G.y,150*G.area,ultDmg(3),1.3,'x:ult',{lv:0});z.big=1;z.r=170*G.area;after(1.32,()=>{blast(z.x,z.y,230*G.area,['#ffe08a','#ffffff']);sfx('bomb');near(z.x,z.y,230*G.area,(e,dx,dy)=>hurt(e,ultDmg(2),'x:ult',dx,dy,420,{el:'light'}));G.shake=.4})}
};
// Every big word goes away by the clock, never only by its animation: with animations turned off nothing else would take it down.
let shoutT;const shout=s=>{const e=$('#shout');e.textContent=s;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(shoutT);shoutT=setTimeout(()=>e.classList.remove('on'),1500)};
const noWords=()=>{for(const s of['#shout','#intro','#toast','#say'])$(s).classList.remove('on')}; // when a night starts or ends

