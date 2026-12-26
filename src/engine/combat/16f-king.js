/* ---------- the Unlit King: the last fight ---------- */
// He comes once, at the end of the last place. No ring of fire and no small creatures: only him, what he does to the ground, and what he hides behind.
// Every so often he shuts his wings and for a number of seconds nothing can hurt him. What feeds that shield stands around him, and is another thing each time. Break all of it and he falls;
// be too slow, and he puts out every light but three.
const KING={first:13,every:21,ward:16,down:5.5,chunk:.15,open:1.7,rest:[1.35,1,.75]};
// What stands around him. `hp` is counted like that of a creature: it grows with the night in the same way.
const WARDS={
  lantern:{n:4,hp:125,r:22,name:'soul lanterns',one:'soul lantern',text:'Break the four soul lanterns!',far:[235,190]},
  heart:{n:3,hp:175,r:24,name:'chained hearts',one:'chained heart',text:'Break the three chained hearts!',far:[165,135]},
  mirror:{n:3,hp:160,r:26,name:'black mirrors',one:'black mirror',text:'Smash the three black mirrors!',far:[330,250]},
};
const WARD_IDS=Object.keys(WARDS);
// What one of his blows costs: a share of all the health you can have, so that he is as hard for a thin lamplighter as for a stout one. After two and a half minutes he loses patience.
const kingBite=k=>Math.max(6,G.max*k*Math.min(1.3,grim().dmg)*(1+clamp(((G.king?.t||0)-150)/150,0,1.5))+Math.min(G.armor,6)*.5);
const kingHurts=k=>{strike(kingBite(k));return mode!=='play'};

/* ---- marked ground, in more shapes than a circle ---- */
// `in` says whether a place, counted from the middle of the mark, is part of it.
const SHAPES={
  disc:(h,u,v)=>u*u+v*v<h.r*h.r,
  donut:(h,u,v)=>{const d=u*u+v*v;return d<h.r*h.r&&d>h.r0*h.r0},
  cone:(h,u,v)=>{if(u*u+v*v>h.r*h.r)return false;let q=Math.abs(Math.atan2(v,u)-h.a)%TAU;if(q>Math.PI)q=TAU-q;return q<h.w},
  line:(h,u,v)=>{const c=Math.cos(h.a),s=Math.sin(h.a),q=u*c+v*s;return q>0&&q<h.len&&Math.abs(v*c-u*s)<h.w},
  cells:(h,u,v)=>{if(Math.abs(u)>=h.r||Math.abs(v)>=h.r)return false;return(Math.floor((u+h.r)/h.s)+Math.floor((v+h.r)/h.s)&1)===h.odd},
};
// Ground that goes off after `t` seconds. `bite` is the share of your health it costs, `blow` what it looks like.
function hazard(h){const K=G.king;if(K){h.m=h.t;K.haz.push(h)}return h}
const underfoot=(h,x=G.x,y=G.y+8)=>SHAPES[h.k](h,x-h.x,y-h.y);
// Whether a spot is about to be struck: the simulated player in dev/bot.js asks this.
const inHazard=(x,y,within=9)=>{const K=G.king;if(!K)return false;if(K.doom&&!K.doom.safe.some(q=>(x-q.x)**2+(y+8-q.y)**2<(q.r-14)**2))return true;for(const h of K.haz)if(h.t<within&&!h.soft&&underfoot(h,x,y+8))return true;for(const q of K.pools)if((x-q.x)**2+(y+8-q.y)**2<(q.r+10)**2)return true;
  const g=K.gaze;if(g)for(const o of g.two?[0,Math.PI]:[0]){const a=g.a+o+g.da*.25,c=Math.cos(a),s=Math.sin(a),u=x-g.e.x,v=y+8-g.e.y,q=u*c+v*s;if(q>0&&q<g.len&&Math.abs(v*c-u*s)<70)return true}return false};

/* ---- his body: which drawing, and what he does next ---- */
KINGF.smash=[WIND,WIND+1,BLOWS,BLOWS+1,BLOWS+2];
const kpose=(e,n,i=0)=>{e.po=n;e.pi=i},cue=(e,t,f)=>e.cues.push({t,f}),kingAim=e=>Math.atan2(G.y+8-e.y-30,G.x-e.x);
// Stops whatever he was doing. Marks that were his go with it.
function kingHalt(e){e.cues=[];e.po='';e.busy=0;e.air=0;e.fly=null;e.kx=e.ky=0;const K=G.king;if(K){K.haz=K.haz.filter(h=>h.free);K.gaze=null;K.eyes=[];K.doom=null}}
function kingFrame(e){if(e.po){const l=KINGF[e.po];if(e.po==='roar'||e.po==='cast'||e.po==='doom')return l[(clock*9|0)&1];if(e.po==='ward')return l[(clock*2.4|0)%4];if(e.po==='down')return l[(clock*1.6|0)&1];return l[Math.min(l.length-1,e.pi)]}
  if(e.guard>.9)return HURT;return e.moving?Math.round(e.wk*8)%8:STAND+((G.t*2.2|0)&3)}
// The ground splits along a line, from him outwards.
const split1=(x,y,a,len,w,bite)=>{const K=G.king;if(K){K.rips.push({x,y,a,len,w,bite,q:0,t:1.1,m:1.1,hit:0});sfx('crack',.05,x)}};
const kingPool=(x,y,r,t)=>{const K=G.king;if(!K)return;if(K.pools.length>7)K.pools.shift();K.pools.push({x,y,r,t,m:t,s:1+(K.pools.length%3),tick:.4})};
const KRED=['#b8232f','#ffd9a8'];
const KINGDO={
  // the mace goes round in front of him, twice when he is hurt
  reap(e,p){const n=p>1?3:p?2:1,cut=(t,wind)=>cue(e,t,()=>{const a=kingAim(e);kpose(e,'sweep',0);sfx('dash',.2,e.x);hazard({k:'cone',x:e.x,y:e.y+30,a,w:1.15,r:285,t:wind,bite:.24,blow(h){kpose(e,'sweep',1);cue(e,.07,()=>kpose(e,'sweep',2));cue(e,.24,()=>kpose(e,'sweep',3));e.kx+=Math.cos(a)*620;e.ky+=Math.sin(a)*620;G.fx.push({k:'reap',x:h.x,y:h.y,a,w:h.w,r:h.r,t:.42,m:.42});sfx('scythe',.05,e.x);sfx('land',.05,e.x);G.shake=Math.max(G.shake,.35)}})});
    for(let i=0;i<n;i++)cut(i*.98,i?.58:.8);e.busy=n*.98+.35},
  // his eye flies to where you stand, looks, and bursts
  eye(e,p){const n=1+p;for(let i=0;i<n;i++){cue(e,i*.62,()=>{kpose(e,'throw',0);sfx('spit',.05,e.x)});cue(e,i*.62+.4,()=>{kpose(e,'throw',1);const K=G.king,x=G.x+G.mx*(i%2?90:30),y=G.y+8+G.my*(i%2?90:30);sfx('leap',.05,e.x);K.eyes.push({x0:e.x+(G.x>e.x?70:-70),y0:e.y-60,x1:x,y1:y,t:.5,m:.5,x:e.x,y:e.y,z:0});
      hazard({k:'disc',x,y,r:128,t:1.55,bite:.2,blow(h){K.eyes=K.eyes.filter(q=>q.x1!==h.x);blast(h.x,h.y,h.r*.95,KRED);burst(h.x,h.y,18,'#cf3340',260,320);sfx('boom',.05,h.x);sfx('splash',.1,h.x);kingPool(h.x,h.y,96,6);const s=rnd(TAU);for(let j=0;j<9+p*2;j++)spit({x:h.x,y:h.y,dmg:0},s+j/(9+p*2)*TAU,150,kingBite(.11),8,'drop')}})})}e.busy=n*.62+.7},
  // the mace comes down and the ground opens in lines
  spines(e,p){const n=p?5:3,wave=(t,wind,off)=>cue(e,t,()=>{const a=kingAim(e)+off;kpose(e,'smash',0);cue(e,wind*.55,()=>kpose(e,'smash',1));for(let i=0;i<n;i++)hazard({k:'line',x:e.x,y:e.y+44,a:a+(i-(n-1)/2)*(p?.42:.36),len:680,w:25,t:wind,bite:0,blow(h){split1(h.x,h.y,h.a,h.len,h.w,.2)}});cue(e,wind,()=>{kpose(e,'smash',2);G.shake=Math.max(G.shake,.45);sfx('land',.05,e.x);sfx('crash',.05,e.x);puff(e.x,e.y+58,10,'#4a1a28')});cue(e,wind+.09,()=>kpose(e,'smash',3))});
    wave(0,.95,0);if(p>1)wave(1.35,.75,.2);e.busy=p>1?2.9:1.65},
  // every other square of the ground, and then the ones between
  grid(e,p){const s=118,K=G.king,x=Math.round(G.x/s)*s,y=Math.round(G.y/s)*s,n=p>1?3:2;kpose(e,'cast');sfx('rite',.5,e.x);for(let i=0;i<n;i++)cue(e,i*.95,()=>hazard({k:'cells',x,y,r:s*3.5,s,odd:i%2,t:1.15,bite:.2,blow(h){sfx('boom',.05,h.x);sfx('ignite',.05,h.x);G.shake=Math.max(G.shake,.3);for(let a=0;a<7;a++)for(let b=0;b<7;b++)if(((a+b)&1)===h.odd)K.fires.push({x:h.x-h.r+(a+.5)*s,y:h.y-h.r+(b+.5)*s,r:s/2,t:.62,m:.62})}}));e.busy=n*.95+.5},
  // everything around him burns, only not close to him; and then close to him
  crown(e,p){kpose(e,'roar');sfx('kingroar',.3);const x=e.x,y=e.y+34,K=G.king;hazard({k:'donut',x,y,r0:132,r:470,t:1.5,bite:.24,blow(h){sfx('bomb');G.shake=.5;for(let j=0;j<4;j++)for(let i=0,n=12+j*6;i<n;i++){const a=i/n*TAU+j*.3,q=178+j*82;K.fires.push({x:x+Math.cos(a)*q,y:y+Math.sin(a)*q,r:40,t:.6+j*.05,m:.6+j*.05})}}});
    cue(e,1.55,()=>{kpose(e,'smash',1);hazard({k:'disc',x,y,r:172,t:p>1?.85:1,bite:.24,blow(h){kpose(e,'smash',3);blast(h.x,h.y,h.r,KRED);G.fx.push({k:'ring',x:h.x,y:h.y,r:h.r+20,t:.4,m:.4,col:'#ff4a3a'});sfx('boom');G.shake=.5}})});e.busy=p>1?2.9:3.1},
  // up into the dark, and down on you
  dive(e,p){const n=p>1?2:1;for(let i=0;i<n;i++){const t0=i*2.15;cue(e,t0,()=>{kpose(e,'rise');e.fly='up';sfx('leap',.05,e.x);puff(e.x,e.y+58,12,'#4a1a28')});
      cue(e,t0+1.05,()=>{e.fly='hold';hazard({k:'disc',x:e.x,y:e.y+40,r:150,t:.72,bite:.26,blow(h){e.fly=null;e.air=0;kpose(e,'land');e.land=.28;blast(h.x,h.y,h.r*.9,KRED);crush(h.x,h.y,h.r);G.shake=.6;sfx('land');sfx('crash');sfx('boom');puff(h.x,h.y,16,'#4a1a28');G.fx.push({k:'ring',x:h.x,y:h.y,r:h.r+40,t:.45,m:.45,col:'#ff4a3a'});const a=rnd(TAU),m=p?8:6;for(let j=0;j<m;j++)hazard({k:'line',x:h.x,y:h.y,a:a+j/m*TAU,len:430,w:20,t:.5,bite:0,blow(q){split1(q.x,q.y,q.a,q.len,q.w,.17)}})}})});
      cue(e,t0+1.58,()=>{kpose(e,'dive');e.fly='down'})}e.busy=n*2.15+.55},
  // his wings push you away, and what they lose is sharp
  gust(e,p){const a=kingAim(e);kpose(e,'gust',0);sfx('dash',.05,e.x);hazard({k:'cone',x:e.x,y:e.y+20,a,w:.95,r:540,t:.9,bite:0,soft:1,blow(h){kpose(e,'gust',1);cue(e,.16,()=>kpose(e,'gust',2));sfx('gust');G.shake=Math.max(G.shake,.25);if(underfoot(h)){G.kick=[Math.cos(a)*760,Math.sin(a)*760]}G.fx.push({k:'gale',x:h.x,y:h.y,a,w:h.w,r:h.r,t:.7,m:.7})}});
    for(let j=0;j<3+(p>1);j++)cue(e,.98+j*.34,()=>{if(j){kpose(e,'gust',j%2)}const n=11+p*2,gap=1+rnd(n-4)|0,b=kingAim(e);sfx('swing',.05,e.x);for(let i=0;i<n;i++)if(i<gap||i>gap+1)spit(e,b+(i-(n-1)/2)*.15,255,kingBite(.12),8,'plume')});e.busy=2.4+(p>1?.3:0)},
  // the eye over his head opens all the way, and what it looks at burns
  gaze(e,p){const K=G.king,d=pick([-1,1]),a=kingAim(e)-d*1.05;kpose(e,'cast');sfx('rite',.5,e.x);K.gaze={e,a,da:d*.78,len:620,warm:1,t:3,m:3,two:p>1,tick:0};e.busy=4.2},
  // the sky comes down in embers
  starfall(e,p){kpose(e,'cast');sfx('ward',.1,e.x);const n=15+p*4;for(let i=0;i<n;i++)cue(e,.1+i*.15,()=>{const on=i%4===0,b=rnd(TAU),q=on?0:rnd(290,70),x=G.x+Math.cos(b)*q+(on?G.mx*50:0),y=G.y+8+Math.sin(b)*q*.85+(on?G.my*50:0);G.king.fall.push({x,y,t:1.05,m:1.05});hazard({k:'disc',x,y,r:60,t:1.05,bite:.16,blow(h){blast(h.x,h.y,56,KRED);sfx('boom',.08,h.x)}})});e.busy=n*.15+.9},
  // every light goes out but three. Whoever is not in one of them goes out as well.
  doom(e){const K=G.king;kpose(e,'doom');sfx('kingdoom');toast('Get into the light!',true);const s=rnd(TAU),safe=[];for(let i=0;i<3;i++){let x,y;for(let j=0;j<9;j++){const a=s+i/3*TAU+rnd(.5,-.5),q=rnd(270,150);x=G.x+Math.cos(a)*q;y=G.y+Math.sin(a)*q*.8;const f=free(x,y,40);if(Math.hypot(f.x-x,f.y-y)<20)break}safe.push({x,y,r:84})}
    K.doom={t:3.1,m:3.1,safe};cue(e,3.15,()=>kpose(e,'roar'));e.busy=3.9},
};
function kingAct(e,dt,dx,dy,d){const K=G.king;if(!K||!e.cues)return 0;const p=phaseOf(e);e.open=Math.max(0,(e.open||0)-dt);if(e.guard>0)e.guard-=dt;
  if(e.ward>0)return kingWarded(e,dt,d);
  // the next part of the fight waits until he is off his knees, and until the dark he called has come
  if(p>(e.phase||0)&&!(e.air>0)&&!(e.open>0)&&!K.doom){e.phase=p;kingHalt(e);e.open=0;kpose(e,'roar');e.busy=1.5;e.cd=.3;G.bad.length=0;G.shake=.6;sfx('kingroar');sfx('boss');G.fx.push({k:'ring',x:e.x,y:e.y,r:330,t:.8,m:.8,col:'#ff4a3a'});burst(e.x,e.y-40,40,'#ff4a3a',380);toast(`${bossName(e.kind)}: ${p>1?'the last of it':'something changes'}`,true);say(RAGE[e.kind][p-1]);if(d<260)G.kick=[dx/d*640,dy/d*640];return 0}
  for(let i=0;i<e.cues.length;i++){const q=e.cues[i];if((q.t-=dt)<=0){e.cues.splice(i--,1);q.f();if(mode!=='play'||!e.cues)return 0}}
  if(e.fly){if(e.fly==='up'){e.air=Math.min(520,(e.air||0)+1250*dt);const k=Math.min(1,dt*3.2);e.x+=(G.x-e.x)*k;e.y+=(G.y-34-e.y)*k}else if(e.fly==='down')e.air=Math.max(24,e.air-4200*dt);return 0}
  if(e.busy>0){e.busy-=dt;if(e.busy<=0){e.po='';e.cd=KING.rest[p];if(e.open>0)e.cd=.4}return 0}
  // down on his knees after the shield broke: he can only take it
  if(e.open>0)return 0;
  if(K.t>K.wardAt&&!G.dead){kingWard(e);return 0}
  e.cd-=dt;if(e.cd<0){const l=MOVES[e.kind][p];let m=pickMove(e,l,p);if(d>470&&!['dive','eye','starfall','gust'].includes(m)&&l.includes('dive')&&e.lastMove!=='dive2'){m='dive';e.lastMove='dive2'}if(m==='reap'&&d>360)m='spines';e.lastAt=G.t;KINGDO[m](e,p);return 0}
  return d>330?1.35:d>170?.9:.25}

/* ---- the shield ---- */
function kingWard(e){const K=G.king,id=WARD_IDS[K.n++%WARD_IDS.length],W=WARDS[id];kingHalt(e);e.ward=1;kpose(e,'ward');K.ward={id,t:KING.ward,m:KING.ward,left:W.n,n:W.n,a:rnd(TAU),beat:1.6,x:e.x,y:e.y};G.bad.length=0;sfx('shackle');sfx('boss');G.shake=.4;toast(W.text,true);G.fx.push({k:'ring',x:e.x,y:e.y,r:200,t:.6,m:.6,col:'#ff4a3a'});
  if(Math.hypot(G.x-e.x,G.y-e.y)<120){const d=Math.hypot(G.x-e.x,G.y-e.y)||1;G.kick=[(G.x-e.x)/d*420,(G.y-e.y)/d*420]}
  const far=[Math.min(W.far[0],VW/2-60),Math.min(W.far[1],VH/2-90)];for(let i=0;i<W.n;i++){const a=K.ward.a+i/W.n*TAU,o=id==='heart'?{x:e.x+Math.cos(a)*far[0],y:e.y+Math.sin(a)*far[1]}:free((id==='mirror'?G.x:e.x)+Math.cos(a)*far[0],(id==='mirror'?G.y:e.y)+Math.sin(a)*far[1],30);wardProp(id,o.x,o.y,i)}}
// It is a creature as far as every tool is concerned, so all of them can hit it; but it stands where it is put and leaves nothing behind.
function wardProp(id,x,y,i){const W=WARDS[id],e=foe('mud',x,y);e.hp=e.max=e.hp/FOES.mud.hp*W.hp;Object.assign(e,{prop:id,i,r:W.r,spd:0,heavy:0,xp:0,shoot:0,lunge:0,fuse:0,cd:1.2+i*.8,born:G.t});blast(x,y,40,KRED);puff(x,y,6,'#4a1a28');return e}
function propStep(e,dt){const K=G.king,w=K?.ward;if(!w||!G.boss){e.dead=true;return}e.kx=e.ky=0;e.moving=false;
  if(e.prop==='heart'){const a=w.a+e.i/w.n*TAU,f=WARDS.heart.far;e.x=G.boss.x+Math.cos(a)*Math.min(f[0],VW/2-60);e.y=G.boss.y+Math.sin(a)*Math.min(f[1],VH/2-90)}
  else if(e.prop==='mirror'&&(e.cd-=dt)<0){e.cd=2.7;const a=Math.atan2(G.y+8-e.y,G.x-e.x);hazard({k:'line',x:e.x,y:e.y,a,len:720,w:15,t:.95,bite:.14,blow(h){ray(h.x,h.y,h.a,h.len,26,'#ff4a3a',.3);sfx('beam',.08,h.x)}})}
  else if(e.prop==='lantern'&&(e.cd-=dt)<0){e.cd=3.4;sfx('spit',.1,e.x);for(let i=0;i<6;i++)spit(e,e.i*.5+i/6*TAU,112,kingBite(.1),7,'wisp')}
  if((e.x-G.x)**2+(e.y-G.y)**2<(e.r+8)**2)strike(kingBite(.08))}
function propFell(e){e.dead=true;const K=G.king,w=K?.ward,c={lantern:'#9fe8ff',heart:'#ff4a3a',mirror:'#cbb8ff'}[e.prop];burst(e.x,e.y-20,22,c,260,300);blast(e.x,e.y-10,46,[c,'#ffffff']);sfx('shatter',.05,e.x);G.shake=Math.max(G.shake,.25);G.fx.push({k:'arc',x:e.x,y:e.y-20,x1:G.boss?.x??e.x,y1:(G.boss?.y??e.y)-60,col:c,t:.3,m:.3});if(!w)return;
  if(--w.left<=0){if(Math.random()<.75)lantern(e.x,e.y,G.hp<G.max*.4);kingBreaks()}else toast(w.left>1?`${w.left} ${WARDS[w.id].name} left`:`One ${WARDS[w.id].one} left`)}
// What he does behind it, so that breaking it is not a rest.
function kingWarded(e,dt,d){const K=G.king,w=K.ward;if(!w){e.ward=0;return 0}w.t-=dt;w.a+=(w.id==='heart'?.75:0)*dt;
  if((w.beat-=dt)<=0){w.beat=w.id==='heart'?2.6:2.1;const n=1+Math.min(2,K.n/2|0);for(let i=0;i<n;i++){const b=rnd(TAU),q=i?rnd(150,80):0,x=G.x+Math.cos(b)*q,y=G.y+8+Math.sin(b)*q;K.fall.push({x,y,t:1,m:1});hazard({k:'disc',x,y,r:58,t:1,bite:.14,blow(h){blast(h.x,h.y,54,KRED);sfx('boom',.08,h.x)}})}}
  if(w.t<=0){for(const o of G.foes)if(o.prop){o.dead=true;burst(o.x,o.y,10,'#ff4a3a',200)}K.ward=null;e.ward=0;kingHalt(e);K.wardAt=K.t+KING.every;say('Too slow, little lamp.');KINGDO.doom(e,phaseOf(e));return 0}
  return w.id==='heart'&&d>90?.55:0}
function kingBreaks(){const K=G.king,e=G.boss;K.ward=null;K.wardAt=K.t+KING.every;if(!e||e.dead)return;kingHalt(e);e.ward=0;const v=Math.min(e.hp-1,e.max*KING.chunk);e.hp-=v;e.open=KING.down;kpose(e,'down');e.busy=0;e.cd=.3;G.stop=.1;G.slow=.5;G.shake=.6;sfx('shatter');sfx('fall');sfx('kinghurt');toast('His shield breaks. Now!',true);G.nums.push({x:e.x,y:e.y-110,v:Math.round(v),t:1.4,crit:1,vx:0});burst(e.x,e.y-40,46,'#ff4a3a',420);burst(e.x,e.y-40,20,'#ffd9a8',300);blast(e.x,e.y-20,120,['#ff4a3a','#ffffff']);G.fx.push({k:'ring',x:e.x,y:e.y,r:260,t:.6,m:.6,col:'#ffd9a8'});after(KING.down,()=>{if(e.dead||e!==G.boss||e.ward)return;kpose(e,'roar');e.busy=.8;sfx('kingroar',.3);if(Math.hypot(G.x-e.x,G.y-e.y)<200){const l=Math.hypot(G.x-e.x,G.y-e.y)||1;G.kick=[(G.x-e.x)/l*480,(G.y-e.y)/l*480]}})}

/* ---- the fight as a whole ---- */
const lastIsKing=()=>!!FOES[P.bosses[2]?.[1]]?.final;
// Small ones do not stay for this. They go out like candles, and leave what they carried.
function kingClears(){let n=0;for(const e of G.foes)if(!e.boss&&!e.prop&&!e.dead){e.dead=true;gem(e.x,e.y,e.xp);if(n++<60&&G.fx.length<150)G.fx.push({k:'die',kind:e.elite?e.kind+'+':e.kind,x:e.x,y:e.y-(e.air||0),vx:0,vy:-60,flip:e.x>G.x,t:.6,m:.6})}G.bad.length=0;return n}
function kingComes(){const n=kingClears();G.king={t:0,n:0,wardAt:KING.first,haz:[],pools:[],eyes:[],rips:[],fires:[],fall:[],gaze:null,ward:null,doom:null,dark:0};if(n)sfx('snuff');G.snuff=3.4;G.arena=null}
// The King's own numbers, once he has climbed out.
function kingRises(e){Object.assign(e,{cues:[],po:'roar',pi:0,busy:1.6,cd:.4,open:0,ward:0,fly:null,wild:false,dmg:kingBite(.17)});sfx('kingroar');warmKing()}
function kingStep(dt){const K=G.king;if(!K)return;const e=G.boss?.kind==='unlit'?G.boss:null;if(!e&&!G.rite){for(const o of G.foes)if(o.prop)o.dead=true;G.king=null;const later={trAt:25,evAt:25,bandAt:12,elite:16,swarm:26,ringAt:60,miniAt:75};for(const k in later)G[k]=Math.max(G[k],G.t+later[k]);return} // whatever waited for him to go does not come all at once
  K.t+=dt;if(!e)return;for(const o of G.foes)if(!o.boss&&!o.prop&&!o.dead&&!(o.rise>0))o.dead=true; // nothing small may join, whoever called it
  for(let i=0;i<K.haz.length;i++){const h=K.haz[i];if((h.t-=dt)>0)continue;K.haz.splice(i--,1);if(e.dead)continue;const on=h.bite>0&&underfoot(h);h.blow(h);if(on&&kingHurts(h.bite))return;if(G.king!==K)return}
  for(const r of K.rips){r.t-=dt;const was=r.q;r.q=Math.min(r.len,r.q+1500*dt);if(!r.hit&&r.bite){const c=Math.cos(r.a),s=Math.sin(r.a),u=G.x-r.x,v=G.y+8-r.y,q=u*c+v*s;if(q>was-30&&q<r.q+6&&r.q>was&&Math.abs(v*c-u*s)<r.w+7){r.hit=1;if(kingHurts(r.bite))return}}}K.rips=K.rips.filter(r=>r.t>0);
  for(const q of K.pools){q.t-=dt;if((q.tick-=dt)<=0){q.tick=.55;if((G.x-q.x)**2+((G.y+8-q.y)*1.35)**2<(q.r*.9)**2&&kingHurts(.06))return}}K.pools=K.pools.filter(q=>q.t>0);
  for(const q of K.eyes){if(q.t>0){q.t=Math.max(0,q.t-dt);const u=1-q.t/q.m;q.x=q.x0+(q.x1-q.x0)*u;q.y=q.y0+(q.y1-q.y0)*u;q.z=Math.sin(u*Math.PI)*110+u*44}else q.z=44}
  for(const k of['fires','fall']){for(const q of K[k])q.t-=dt;K[k]=K[k].filter(q=>q.t>0)}
  const g=K.gaze;if(g){if(g.warm>0)g.warm-=dt;else{g.t-=dt;g.a+=g.da*dt;if((g.tick-=dt)<=0){g.tick=.09;sfx('beam',.35,e.x)}for(const o of g.two?[0,Math.PI]:[0])if(inLane(e.x,e.y+20,g.a+o,g.len,15)){if(kingHurts(.15))return;break}if(g.t<=0)K.gaze=null}}
  const D=K.doom;if(D&&(D.t-=dt)<=0){K.doom=null;K.dark=.7;G.shake=.7;sfx('bomb');sfx('kingroar',.3);for(const q of D.safe)G.fx.push({k:'ring',x:q.x,y:q.y,r:q.r+16,t:.6,m:.6,col:'#ffdf94'});if(!D.safe.some(q=>(G.x-q.x)**2+(G.y+8-q.y)**2<(q.r+6)**2)&&kingHurts(.48))return}
  K.dark=Math.max(0,K.dark-dt)}
// His pictures are large. They are drawn one at a time while the night is still young, so that none of them has to be drawn in the middle of the fight.
let kingWarmT=0;function warmKing(){clearTimeout(kingWarmT);const n=spr('unlit').n;let i=0;const next=()=>{const t=performance.now();while(i<n.length&&performance.now()-t<6)void n[i++];if(i<n.length)kingWarmT=setTimeout(next,70)};next()}
