/* ---------- combat ---------- */
// One hit. `src` is a tool, 'x:' and the name of a trick or combination, or something else such as gas.
function hurt(e,dmg,src,kx=0,ky=0,pow=120,o){
  if(e.dead||e.rise>0)return;const trick=src[1]===':',W=trick?null:WEAPONS[src],S=W&&G.weps.some(w=>w.id===src)?st(src):null,el=o?.el||W?.el;
  if(e.mk>G.t)dmg*=1.15;if(e.curse>G.t)dmg*=1.2;if(el)dmg*=WEAK[e.kind]===el?1.3:SAFE[e.kind]===el?.75:1;if(e.boss&&G.nails)dmg*=1+G.nails*.06;if(e.guard>0)dmg*=.3;if(e.trait==='stony')dmg*=.62;
  const sharp=has('bright'),crit=o?.sure||Math.random()<(S?S.crit:.06+G.crit)+(sharp?.08:0);if(crit&&sharp)used('bright');dmg*=rnd(1.12,.9)*(crit?(S?S.cm:2+G.cruel)+(sharp?.5:0):1);
  const by=trick?'tricks':src,real=Math.min(dmg,e.hp);G.by[by]=(G.by[by]||0)+real;if(trick){const id=src.slice(2);G.td[id]=(G.td[id]||0)+real}e.hp-=dmg;e.fl=.09;e.sq=.13;e.hurtT=.35;const l=Math.hypot(kx,ky)||1,k=pow*(e.heavy??1);e.kx+=kx/l*k;e.ky+=ky/l*k;
  const lee=S?S.leech:G.leech;if(lee&&G.hp<G.max&&G.sip<G.max*.03){const v=Math.min(real*lee,G.max*.03-G.sip);G.sip+=v;heal(v)}
  if(save.set.numbers&&G.nums.length<70)G.nums.push({x:e.x+rnd(8,-8),y:e.y-e.r,v:Math.max(1,Math.round(dmg)),t:.6,crit,vx:rnd(26,-26)});crit?sfx('crit',.07,e.x):sfx('hit',.055,e.x);
  if(e.hp>0&&WHEN[src]?.(e)&&!(o?.el)){e.hp=0;if(G.nums.length<70)burst(e.x,e.y,8,'#ff5c6a',200)}
  const x=e.x,y=e.y;if(e.hp<=0)kill(e,src,crit);
  if(S&&(!o?.el||o.proc)){if(S.chain&&G.sparked<9&&Math.random()<S.chain){let q=null;near(x,y,120,t=>{if(t!==e){q=t;return false}});if(q){G.sparked++;G.fx.push({k:'arc',x,y,x1:q.x,y1:q.y,col:el?shed(el):'#fff',t:.14,m:.14});hurt(q,dmg*.35,'x:leap',q.x-x,q.y-y,30)}}
    comboHit(e,src,S)}
  return crit}
function kill(e,src,crit){
  e.dead=true;G.kills++;if(has('atonce')&&G.kills%50===0){used('atonce');G.volley=1;wave(110,'#ffdf94')}
  if(src==='storm'&&ready('twice',.2)){const S=st('storm'),p={x:e.x,y:e.y,r:e.r};after(.8,()=>bolt(p,S.dmg*.7,38*S.area,'x:twice'))}
  save.st.kills[e.kind]=kills(e.kind)+1;tell({t:'kill',kind:e.kind,elite:!!e.elite,map:G.map});ultGain(e.boss?20:e.mini?12:e.elite?6:1);if(src==='broth'&&G.weps.some(w=>w.id==='broth'&&w.lv>2))heal(.6);if(src==='scythe'){const w=G.weps.find(w=>w.id==='scythe');if(w&&(w.fed=(w.fed||0)+1)%(w.evo?4:10)===0&&w.lv>4)mend(2)}if(crit&&src==='spark'&&G.weps.some(w=>w.id==='spark'&&w.lv>4)&&Math.random()<.12)drop('coin',e.x,e.y);if(e.ice>0&&G.weps.some(w=>w.id==='thorn'&&w.lv>4)&&!(G.tc.shatter>G.t)){G.tc.shatter=G.t+.08;for(let i=0;i<5;i++)shard(e.x,e.y,i/5*TAU+rnd(.5),st('thorn').dmg*.4,'x:shatter','frost')}if(e.pois>0&&src!=='x:spread'&&G.weps.some(w=>w.id==='broth'&&w.lv>4))near(e.x,e.y,60,o=>{if(!(o.pois>0))poison(o,e.pd,'broth')});const m0=mult();G.chain++;G.topChain=Math.max(G.topChain,G.chain);{const p=Math.round(WORTH[e.kind]*(e.elite?10:1)*P.worth*(G.hush>0?2:1)),q=G.tally[e.kind]||=[0,0];q[0]++;q[1]+=worth(p);score(p)}if(mult()>m0){sfx('tier');pulse()}const col=TINT[e.kind];
  if(G.fx.length<150)G.fx.push({k:e.boss?'fallen':'die',kind:e.elite?e.kind+'+':e.kind,x:e.x,y:e.y-(e.air||0),vx:e.kx*.5,vy:e.ky*.5,flip:e.x>G.x,t:e.boss?1.5:.5,m:e.boss?1.5:.5});
  if(!e.boss){sfx(e.kind,.07,e.x);burst(e.x,e.y,e.elite?22:6,col,e.elite?230:130,420);puff(e.x,e.y+e.r*.5,e.elite?6:1)}
  gem(e.x,e.y,e.xp);
  if(e.kind==='stump')for(let i=0;i<(e.elite?5:2);i++){const m=foe('moth',e.x+rnd(14,-14),e.y-10);m.ky=-120;m.kx=rnd(120,-120)}
  if(e.boss){G.boss=null;if(e.very)ringOut();if(e.called)relicFrom('ritual',e.x,e.y-20);for(let i=0;i<4;i++)drop('glass',e.x+rnd(80,-80),e.y+rnd(50,-50));if(e.mini){tell({t:'miniboss'});badge('chest',FOES[e.kind].name+' falls','Something it was carrying is on the ground')}else tell({t:'boss',kind:e.kind,map:G.map,clean:!(G.safe<G.t-(e.at||0)),tools:G.weps.length});sfx('fall');G.stop=.14;G.slow=1;for(let i=0;i<11;i++)after(.05+i*.12,()=>{const x=e.x+rnd(e.r,-e.r),y=e.y+rnd(e.r,-e.r);blast(x,y,i>9?110:rnd(44,24));burst(x,y,6,col,240,300);sfx('boom',.05,x);G.shake=Math.max(G.shake,.3)});for(let i=0;i<14;i++)drop('coin',e.x+rnd(70,-70),e.y+rnd(70,-70));drop('chest',e.x,e.y+10);lantern(e.x-60,e.y+20,true);G.shake=.6;G.bad.length=0;if((e.very||e.kind===P.bosses[2][1])&&!G.won&&!e.called){G.won=true;tell({t:'win',map:G.map,hero:G.hero});G.inv=4;save.wins++;(save.maps[G.map]||={best:0,won:0}).won=(save.maps[G.map].won||0)+1;save.st.wins[G.hero]=(save.st.wins[G.hero]||0)+1;store();after(2.3,win)}else {toast(bossName(e.kind)+' falls');after(2.4,()=>say(FALLS[e.kind]||''))}}
  else if(e.elite){drop('chest',e.x,e.y);for(let i=0;i<2;i++)drop('glass',e.x+rnd(30,-30),e.y+rnd(30,-30));if(e.trait==='teeming')for(let i=0;i<6;i++){const a=i/6*TAU,m=foe(e.kind,e.x+Math.cos(a)*16,e.y+Math.sin(a)*16);m.kx=Math.cos(a)*300;m.ky=Math.sin(a)*300}if(e.trait==='spiteful')for(let i=0;i<14;i++)spit(e,i/14*TAU,140)}
  else if(Math.random()<.008*(1+1.5*(1-G.hp/G.max)))lantern(e.x,e.y);
  else{const r=Math.random();if(r<.035)drop('coin',e.x,e.y);else if(r<.0375)drop('lure',e.x,e.y);else if(r<.0395)drop('bomb',e.x,e.y)}}
function lantern(x,y,big=Math.random()<.12){const l=G.drops.filter(p=>p.k==='light'&&!p.got);if(l.length>5)(l.find(p=>!p.big)||l[0]).got=true;const o=free(x,y);G.drops.push({k:'light',x:o.x,y:o.y,t:0,big})} // one in eight is a bright one
const mend=n=>{const v=Math.min(n,G.max-G.hp);G.hp+=v;if(v>=1)G.nums.push({x:G.x,y:G.y-26,v:Math.round(v),t:.9,heal:1,vx:0})};
const TINT={rat:'#a58a9a',stump:'#8a5b3c',hound:'#a9d4ea',candle:'#8fd0ff',moth:'#d9c4f2',mud:'#c79374',bat:'#a86fc4',hollow:'#e6ecdf',beetle:'#48b0a4',toad:'#ef9a4d',singer:'#c46aa8',mourner:'#6f86b0',shade:'#7a5cb8',orrery:'#ffcf5c',widow:'#ff8a3d',crier:'#ffcf5c',stag:'#8fe0ff',digger:'#a89a78',bear:'#dcebf2',abbot:'#4f8cff',sentry:'#e0b04a',warden:'#b9c4c0',astrarch:'#ffcf5c',queen:'#ffe3ee',king:'#8fc46a',snuffer:'#7a5a92',chorister:'#bfe8f0',cinder:'#ff7a4d',drowned:'#6fc8f0',harrower:'#a86fc4',gloam:'#7a5cb8'};
function gem(x,y,v){if(G.moonlit>0||G.hush>0)v*=2;if(G.gems.length>=260){const g=pick(G.gems);g.v+=v;return}const o=free(x+rnd(6,-6),y+rnd(6,-6),6);G.gems.push({x:o.x,y:o.y,v,s:0,b:G.t})}
const drop=(k,x,y)=>{const o=free(x,y);G.drops.push({k,x:o.x,y:o.y,t:0})};
const after=(t,f)=>G.timers.push({t,f});
const thin=()=>(calm?.5:1)*(save.set.battery?.35:{low:.35,medium:.65}[save.set.particles]||1);
function burst(x,y,n,col,v=120,g=0){n=Math.ceil(n*thin());for(let i=0;i<n&&G.bits.length<340;i++){const a=rnd(TAU),s=rnd(v,v*.2),t=rnd(.55,.25);G.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(g?v*.6:0),g,t,m:t,col})}}
function puff(x,y,n,col='#8fa8a4'){if(n<3&&Math.random()>thin())return;for(let i=0;i<n&&G.bits.length<340;i++){const t=rnd(.6,.35);G.bits.push({x:x+rnd(10,-10),y:y+rnd(6,-6),vx:rnd(30,-30),vy:rnd(-18,-46),g:0,t,m:t,smoke:rnd(9,5),col})}}
function blast(x,y,r,pal){G.fx.push({k:'boom',x,y,r,t:.36,m:.36,pal});puff(x,y,2,'#6d6a78')}
function strike(dmg){ // damage to the player
  if(G.inv>0||mode!=='play'||dodged())return;if(G.vigil>0||G.nurse){if(G.nurse){G.nurse=0;if(G.pal)G.pal.t=MOTT.get(save.mott)?.every||0}else G.vigil--;G.inv=.7;sfx('ward');G.fx.push({k:'ring',x:G.x,y:G.y,r:60,t:.4,m:.4,col:'#7dffd8'});return}act('hurt');G.safe=0;G.clean=false;dmg=Math.max(1,dmg-G.armor);G.hits++;G.chain=G.chain>>1;G.hp-=dmg;G.inv=.45;G.shake=.3;G.redT=.3;G.stop=.05;sfx('hurt',.1);burst(G.x,G.y,8,'#ff6258');
  if(ready('ash',.4)){const d=st('ember').dmg;for(let i=0;i<14;i++)spark(G.x,G.y,i/14*TAU,d,'ash')}
  if(G.hp<=0){if(has('stubborn')&&!G.stub){G.stub=1;used('stubborn');G.hp=G.max*.2;G.inv=2.5;flash(200,40);sfx('revive');say('No.')}else if(G.lives>0){G.lives--;G.hp=G.max*.5;G.inv=2.5;flash(260,60);sfx('revive');save.st.relit++;toast(G.lives||save.up.life||!HEROES[G.hero].lives?'Your spare match catches':'You remember the way back')}else{G.hp=0;die()}}}
// The lantern goes out before the results appear.
function die(){mode='dying';G.dead=true;G.dieT=1.7;G.shake=.5;G.stop=.12;bank();dropNight();sfx('die');burst(G.x,G.y,16,'#ffdf94',200,300)}
function flash(r,dmg){G.fx.push({k:'ring',x:G.x,y:G.y,r,t:.45,m:.45});near(G.x,G.y,r,(e,dx,dy)=>hurt(e,dmg,'flash',dx,dy,420))}
function boom(x,y,r,dmg,src){const pal=src==='flask'?HUE.flask[tierOf('flask')]:src==='ember'&&tierOf('ember')>2?['#4fb8ff','#b8e8ff']:0;blast(x,y,r,pal);burst(x,y,3,pal?pal[1]:'#ffb45c',170,200);sfx('boom',.12,x);near(x,y,r,(e,dx,dy)=>hurt(e,dmg,src,dx,dy,90))}
function bolt(e,dmg,r,src){const c=tierOf('storm');G.fx.push({k:'bolt',c,x:e.x,y:e.y,t:.26,m:.26,z:Array.from({length:7},()=>rnd(16,-16)),w:pick([-1,1])});G.fx.push({k:'scorch',x:e.x,y:e.y+e.r*.6,r:r*.6,t:1.4,m:1.4});sfx('zap',.09,e.x);burst(e.x,e.y,5,HUE.storm[c][0],220,260);const x=e.x,y=e.y;near(x,y,r,(o,dx,dy)=>hurt(o,dmg,src,dx,dy,60));if(src==='storm')struck(x,y)}
// With aiming by hand, tools that shoot go where you last moved.
function aimed(n){if(save.set.auto)return closest(n);if(!G.foes.some(e=>!e.dead&&seen(e)))return[];if(G.mx||G.my)G.aim=Math.atan2(G.my,G.mx);const a=G.aim??FACING[G.dir];return Array.from({length:Math.min(n,1)},()=>({x:G.x+Math.cos(a)*300,y:G.y+Math.sin(a)*300,r:0}))}
function closest(n){return G.foes.filter(e=>!e.dead&&seen(e)).map(e=>[(e.x-G.x)**2+(e.y-G.y)**2,e]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1])}

// Sweeps from level 3 knock shots out of the air.
function parry(a,full,R){for(const b of G.bad){const dx=b.x-G.x,dy=b.y-G.y;if(b.t<=0||dx*dx+dy*dy>R*R)continue;let d=Math.abs(Math.atan2(dy,dx)-a)%TAU;if(d>Math.PI)d=TAU-d;if(full||d<.8){b.t=0;burst(b.x,b.y,4,'#ff6fa8',130)}}}
// Turns a shot toward the nearest creature it has not hit yet.
function steer(s,r,turn){let b=null,m=1e9;near(s.x,s.y,r,(e,dx,dy)=>{const d=dx*dx+dy*dy;if(d<m&&!s.hit.has(e)){m=d;b=e}});if(!b)return false;const a=Math.atan2(s.vy,s.vx);let q=Math.atan2(b.y-s.y,b.x-s.x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));const n=a+clamp(q,-turn,turn),v=Math.hypot(s.vx,s.vy);s.vx=Math.cos(n)*v;s.vy=Math.sin(n)*v;return true}

const FIRE={
  ember(w,s){const t=aimed(s.n);if(!t.length)return false;sfx('ember',.08);act('attack',Math.atan2(t[0].y-G.y,t[0].x-G.x));G.fx.push({k:'flare',t:.14,m:.14});w.shot=(w.shot||0)+1;if(has('blown')&&w.shot%4===0){used('blown');for(let i=0;i<10;i++)spark(G.x,G.y-6,i/10*TAU,s.dmg*.7,'blown')}const big=w.lv>2&&w.shot%3===0;if(big)burst(...lampPos(),6,'#ffdf94',150);for(let i=0;i<s.n;i++){const e=t[i%t.length],a=Math.atan2(e.y-G.y,e.x-G.x)+(i>=t.length?((i/t.length|0)*(i%2?1:-1))*.16:0);
    G.shots.push({k:'ember',x:G.x,y:G.y-6,vx:Math.cos(a)*s.spd,vy:Math.sin(a)*s.spd,ar:s.area,r:8*s.area*(big?1.7:1),dmg:s.dmg*(big?2:1),p:s.pierce+(big?2:0),t:1.5,hit:new Set(),src:w.id,evo:w.evo,c:tier(w),burn:w.lv>4})}},
  pole(w,s){w.sw=(w.sw||0)+1;const hv=w.lv>4&&w.sw%3===0,c=tier(w),R=126*s.area*(has('arm')?1.12:1)*(hv?1.3:1),base=FACING[G.dir];let healed=0;act('attack');const sweep=(a,full)=>{let top=null;const arm=(has('arm')?1+.5*G.hp/G.max:1)*(hv?1.7:1);if(has('arm'))used('arm');G.fx.push({k:'sweep',a,full,r:R,t:hv?.34:.26,m:hv?.34:.26,c,hv});if(hv){G.shake=Math.max(G.shake,.12);sfx('land',.3)}if(w.lv>2)parry(a,full,R);G.atk=.2;G.atkA=a;sfx('swing',.05,G.x+Math.cos(a)*200);
      near(G.x,G.y,R,(e,dx,dy)=>{let d=Math.abs(Math.atan2(dy,dx)-a)%TAU;if(d>Math.PI)d=TAU-d;if(full||d<.8||Math.hypot(dx,dy)<e.r+14){hurt(e,s.dmg*arm,w.id,dx,dy,230);if(has('hot')){used('hot');ignite(e,s.dmg*.12,'x:hot')}if(!top||e.hp>top.hp)top=e;if(full&&healed<4){healed++;G.hp=Math.min(G.max,G.hp+.5)}}});swept(a,full,R,s,top)};
    if(w.evo)for(let i=0;i<Math.min(s.n-1,4);i++)after(i*.16,()=>sweep(0,true));else[0,Math.PI,-Math.PI/2,Math.PI/2].slice(0,s.n).forEach((o,i)=>after(i*.11,()=>sweep(base+o)))},
  glow(w,s){w.fl=(w.fl||0)+1;w.lit=G.t;const flare=w.lv>2&&w.fl%4===0,R=78*s.area*(flare?1.4:1),inside=[];let n=0;if(flare)wave(R,HUE.glow[tier(w)][0]);near(G.x,G.y,R,(e,dx,dy)=>{inside.push(e);if(w.lv>4)e.mk=G.t+.7;hurt(e,s.dmg*(flare?2:1),w.id,dx,dy,w.evo?10:34);if(w.evo){e.slow=.6;if(n++<5)G.hp=Math.min(G.max,G.hp+.1)}});pulsed(w,s,R,inside)},
  flask(w,s){const t=G.foes.filter(seen);if(!t.length)return false;sfx('toss');act('attack');for(let i=0;i<s.n;i++){const e=pick(t);G.shots.push({k:'flask',x:G.x,y:G.y,x0:G.x,y0:G.y,x1:e.x,y1:e.y,t:.55,s,evo:w.evo,src:w.id,lv:w.lv})}},
  storm(w,s){const t=G.foes.filter(e=>!e.dead&&seen(e));if(!t.length)return false;act('cast');const hot=has('flash')?t.filter(e=>inFire(e.x,e.y,1)):[];for(let i=0;i<s.n;i++){const e=hot.length&&i%2===0?pick(hot):pick(t);after(i*.07,()=>{if(w.lv>2)near(e.x,e.y,38*s.area,o=>{o.stun=.5});bolt(e,s.dmg,38*s.area,w.id);
      const jump=w.evo?3:w.lv>4?1:0;if(jump){let c=0;near(e.x,e.y,150,o=>{if(o!==e&&c<jump){const j=++c;after(j*.05,()=>{near(o.x,o.y,26*s.area,q=>{q.stun=.5});bolt(o,s.dmg*.6,26*s.area,w.id)})}return c<jump})}})}},
  moon(w,s){const t=aimed(1)[0],a0=t?Math.atan2(t.y-G.y,t.x-G.x):FACING[G.dir];sfx('moon');act('attack',a0);w.th=(w.th||0)+1;const big=w.lv>4&&w.th%3===0;for(let i=0;i<s.n;i++){const a=w.evo?a0+i/s.n*TAU:a0+(i-(s.n-1)/2)*.42;
    G.shots.push({k:'moon',x:G.x,y:G.y,vx:Math.cos(a)*s.spd,vy:Math.sin(a)*s.spd,a,sp:s.spd,sp0:s.spd,r:17*s.area*(big?1.6:1),dmg:s.dmg*(big?1.3:1),p:1e9,t:3,hit:new Set(),src:w.id,c:tier(w),deep:w.lv>2})}}
};
function flies(w,s,lag=0){const o=[];const R=88*s.area*(1+.9*Math.sin(Math.PI*clamp(G.surge/.5,0,1)))*(w.lv>2?1+.26*Math.sin(G.ang*2.3):1);for(let i=0;i<s.n;i++){const a=(G.ang-lag)*s.spd+G.slip+i/s.n*TAU;o.push([G.x+Math.cos(a)*R,G.y+Math.sin(a)*R]);if(w.evo){const b=-(G.ang-lag)*s.spd*.8-G.slip+i/s.n*TAU;o.push([G.x+Math.cos(b)*R*1.6,G.y+Math.sin(b)*R*1.6])}}return o}

