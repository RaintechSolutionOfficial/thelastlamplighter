/* ---------- one tick ---------- */
function step(dt){if(G.room)return roomTick(dt);
  G.t+=dt;G.ang+=dt;const[mx,my]=readMove(),pace=G.spd*(G.quick>0?1.14:1)*(G.aside>0?1.35:1)*(G.hold>0?.55:1)*(G.mires.some(m=>(m.x-G.x)**2+((m.y-G.y-14)*1.4)**2<m.r*m.r)?.5:1);walked(mx,my,pace,dt);G.mx=mx;G.my=my;if(G.hold>0)G.hold-=dt;for(const m of G.mires)m.t-=dt;if(G.mires.length)G.mires=G.mires.filter(m=>m.t>0);if(G.kick){G.x+=G.kick[0]*dt;G.y+=G.kick[1]*dt;const f=Math.exp(-6*dt);G.kick[0]*=f;G.kick[1]*=f;Object.assign(G,free(G.x,G.y));if(Math.hypot(...G.kick)<12)G.kick=0}if(Math.abs(mx)>.1)G.face=mx>0?1:-1;animate(dt);G.safe+=dt;G.sip=Math.max(0,G.sip-G.max*.03*dt);if(G.aside>0&&(G.asideT-=dt)<=0){G.asideT=.16;for(let i=0;i<3;i++)shard(G.x,G.y,rnd(TAU),ultDmg(.8),'x:ult','steel',260,5,'blade')}if(G.aside>0)G.aside-=dt;if(G.still>0)G.still-=dt;if(mx||my){G.walk+=dt;const st=G.walk*10|0;if(st%2===0&&st!==G.foot){sfx('step',.12);if(!calm)G.gr==='water'?burst(G.x-mx*6,G.y+20,3,'#8fd6d3',70,240):puff(G.x-mx*8,G.y+20,1,STEPCOL[G.gr]||'#4f8a80')}G.foot=st}
  G.atk=Math.max(0,G.atk-dt);G.lag=G.lag>G.hp?Math.max(G.hp,G.lag-Math.max(18,(G.lag-G.hp)*3)*dt):G.hp;if(G.hp<G.max*.25&&(G.beatT-=dt)<=0){G.beatT=.95;sfx('heart',.3)}
  G.hp=Math.min(G.max,G.hp+G.regen*dt);for(const k of['inv','shake','snuff','redT'])G[k]=Math.max(0,G[k]-dt);
  if((G.look-=dt)<=0){G.look=1;tell({t:'second',map:G.map,time:G.t,level:G.lv,tools:G.weps.length,unhurt:G.safe,dark:!lit()});notice();while(WHISPERS[G.said]&&G.t>=WHISPERS[G.said][0]){const i=G.said++,w=WHISPERS[i];if(G.t-w[0]<5&&!G.boss)say(HEARD[G.map]?.[i]||w[1])}}
  if(!(G.still>0))director(dt);riteStep(dt);regrid();G.S={};trickStep(dt,!!(mx||my));chantStep();
  for(let i=G.timers.length;i--;){const q=G.timers[i];if((q.t-=dt)<=0){G.timers.splice(i,1);q.f();if(mode!=='play')return}}
  for(const w of G.weps){const s=wstat(w);if(w.id==='ring'){if(w.lv>4&&(w.dive=(w.dive??2)-dt)<=0){const l=G.foes.length?flies(w,s).slice(0,6):[];w.dive=l.length?4:.5;if(l.length)sfx('lure',.5);for(const[x,y]of l){const a=Math.atan2(y-G.y,x-G.x);G.shots.push({k:'fly',x,y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:9,dmg:s.dmg*1.6,p:2,t:1.7,hit:new Set(),src:'ring',c:tier(w)})}}const fat=has('fat'),cool=has('slip')&&(mx||my)?.23:.35;for(const[x,y]of flies(w,s))near(x,y,fat?19:13,e=>{if(G.t-(e.hitAt||0)>cool){e.hitAt=G.t;if(fat)used('fat');hurt(e,s.dmg*(fat?1.2:1),'ring',e.x-G.x,e.y-G.y,130);touched(e,x,y)}});continue}
    w.cd-=dt;if(w.cd<=0){const r=FIRE[w.id](w,s);w.cd=r===false?.15:typeof r==='number'?r:s.cd}}
  if(save.set.autoult&&G.ult>=1&&(G.boss||G.foes.length>12))ultimate();if(G.volley){G.volley=0;for(const w of G.weps)w.cd=0}
  palStep(dt);wonderStep(dt);if(mode!=='play'||G.room)return;
  // creatures
  const far=Math.hypot(VW,VH)/2+50;
  for(const e of G.foes){if(e.dead)continue;if(G.still>0&&!e.boss){e.fl-=dt;continue}if(e.bite>0)e.bite-=dt;if(e.atk>0)e.atk-=dt;if(e.rise>0){e.rise-=dt;e.ph+=dt;if(!e.act)continue}if(e.trait==='mending'&&(e.mt=(e.mt||0)-dt)<=0){e.mt=2;G.fx.push({k:'ring',x:e.x,y:e.y,r:130,t:.5,m:.5,col:'#8fe0a0'});near(e.x,e.y,130,o=>{if(o!==e)o.hp=Math.min(o.max,o.hp+o.max*.12)})}e.fl-=dt;e.hurtT-=dt;if(e.ice>0)e.ice-=dt;if(e.pois>0){e.pois-=dt;if((e.pt-=dt)<=0){e.pt=.5;hurt(e,e.pd,e.ps||'x:venom',0,0,0,{el:'venom'});if(e.dead)continue}}e.slow-=dt;e.stun-=dt;e.ph+=dt;if(e.sq)e.sq=e.sq>0?Math.max(0,e.sq-dt):Math.min(0,e.sq+dt);if(e.land>0)e.land-=dt;if(e.burn>0){e.burn-=dt;if((e.bt-=dt)<=0){e.bt=.5;hurt(e,e.bd,e.bs);if(e.dead)continue}}let dx=G.x-e.x,dy=G.y-e.y,d=Math.hypot(dx,dy)||1,v=e.spd*(e.stun>0&&!e.boss?0:e.slow>0?.45:1)*(e.boss||inView(e)?1:HASTE);if(!WINGS[e.kind]&&!e.boss){if((e.gt=(e.gt||0)-dt)<=0){e.gt=.2;const g=PACE[groundAt(e.x,e.y+e.r*.5)];e.gs=g<1?g:1}v*=e.gs}
    if(e.boss)v*=bossAct(e,dt,dx,dy,d);
    if(e.flyT>0){if(!(e.stun>0)){if(d<420&&e.flyT>.02){const w=Math.hypot(e.vx,e.vy),c=(e.vx*dy-e.vy*dx)>0?1:-1,q=c*.55*dt,cs=Math.cos(q),sn=Math.sin(q),vx=e.vx*cs-e.vy*sn;e.vy=e.vx*sn+e.vy*cs;e.vx=vx}e.flyT=Math.max(inView(e)?.01:0,e.flyT-dt);e.x+=e.vx*dt;e.y+=e.vy*dt}if(e.flyT<=0||d>far*1.6){e.dead=true;continue}}
    else{if(e.shoot&&d<FOES[e.kind].reach&&!(e.stun>0)){e.cd-=dt;if(e.cd<0&&seen(e)){e.cd=e.shoot*rnd(1.15,.9);e.sq=-.2;e.atk=.3;sfx('spit',.08,e.x);const q=Math.atan2(dy,dx);if(e.kind==='orrery')for(const o of[-.32,0,.32])spit(e,q+o,150);else spit(e,q+(e.id%3-1)*.06,190)}}if(e.fuse&&!(e.stun>0)){if(e.lit>0){v=0;e.fl=(e.lit*14|0)%2?.05:0;if((e.lit-=dt)<=0){e.dead=true;const R=e.elite?115:72;blast(e.x,e.y,R,['#4f8cff','#b8e0ff']);sfx('boom',.05,e.x);if(e.elite)drop('chest',e.x,e.y);if(d<R+8)strike(e.dmg);if(mode!=='play')return;continue}}else if(d<58+(e.elite?30:0)){e.lit=.8;sfx('spit',.05,e.x)}}
      if(e.way>0&&follow(e)){if((e.way-=dt)<=0&&e.steps*FC>d*1.5+50)e.way=.5;e.x+=e.wx*v*dt;e.y+=e.wy*v*dt}else{e.way=0;if(e.boss)go(dx,dy);else heed(e,dt,dx,dy,d);if(d<e.r+3&&!e.act&&!e.boss)UX=UY=0;e.x+=UX*v*dt;e.y+=UY*v*dt}
      if(e.lunge&&d<240&&d>50&&!(e.stun>0)&&(e.cd-=dt)<0){e.cd=rnd(3.4,2.2);e.sq=-.2;e.atk=.35;e.kx+=dx/d*640;e.ky+=dy/d*640;puff(e.x,e.y+e.r,3,'#dff4fb');sfx('leap',.2,e.x)}
      if(d>far*1.35){const a=(mx||my)?Math.atan2(my,mx)+rnd(.9,-.9):rnd(TAU);[e.x,e.y]=edge(a)}}
    e.x+=e.kx*dt;e.y+=e.ky*dt;const f=Math.exp(-7*dt);e.kx*=f;e.ky*=f;
    if(G.arena&&e.boss&&e===G.boss){const a=G.arena,dx=e.x-a.x,dy=(e.y-a.y)/.8,q=Math.hypot(dx,dy);if(q>a.r){e.x=a.x+dx/q*a.r;e.y=a.y+dy/q*a.r*.8}}
    if(!e.boss&&!e.flyT){const cx=Math.floor(e.x/CELL),cy=Math.floor(e.y/CELL),a=grid.get(gk(cx,cy));if(a)for(let i=0,n=Math.min(a.length,14);i<n;i++){const o=a[i];if(o===e||o.dead)continue;const ox=e.x-o.x,oy=e.y-o.y,R=(e.r+o.r)*.8,q=ox*ox+oy*oy;if(q<R*R&&q>.01){const l=Math.sqrt(q),p=(R-l)*.18;e.x+=ox/l*p;e.y+=oy/l*p}}}
    if(!WINGS[e.kind]&&!e.flyT){if(e.boss){if(!e.air)crush(e.x,e.y+e.r*.5,e.r*.6)}else{const s=shove(e,e.r*.5,e.r*.7);if(s&&dx*NX+dy*NY<-.1*d)e.way=1.1}}
    if(!(e.air>20)&&(e.x-G.x)**2+(e.y-G.y)**2<(e.r+9)**2&&!(e.bite>0)&&!(e.rise>0)){e.bite=.7;e.atk=.22;strike(e.dmg);if(mode!=='play')return}}
  // player shots
  for(const s of G.shots){s.t-=dt;if(s.arm){armStep(s,dt);continue}if(s.k==='moon'){(s.tr||=[]).unshift([s.x,s.y]);s.tr.length=Math.min(s.tr.length,7)}else if(s.k!=='wave'&&s.k!=='scythe'&&!calm&&Math.random()<(s.col?.2:.45)&&G.bits.length<240)G.bits.push({x:s.x+rnd(3,-3),y:s.y+rnd(3,-3),vx:-(s.vx||0)*.18+rnd(16,-16),vy:-(s.vy||0)*.18+rnd(16,-16),g:0,t:rnd(.34,.18),m:.34,col:s.col?s.col:s.k==='ember'||s.k==='pellet'?pick(['#ffdf94','#ff7a4d','#ffb45c']):s.k==='star'?'#9fe8ff':'#7fb9b4'});
    if(s.k==='flask'){const q=1-s.t/.55;s.x=s.x0+(s.x1-s.x0)*q;s.y=s.y0+(s.y1-s.y0)*q-Math.sin(q*Math.PI)*70;if(s.t<=0){const fr=52*s.s.area;fire(s.x1,s.y1,fr,s.s.dmg,s.s.dur,s.src,s.evo).burn=s.lv>4;if(s.lv>2)boom(s.x1,s.y1,fr*.9,s.s.dmg*2,s.src);if(has('split')){used('split');const a=rnd(TAU);for(const o of[0,Math.PI]){const z=fire(s.x1+Math.cos(a+o)*fr,s.y1+Math.sin(a+o)*fr*.8,fr*.55,s.s.dmg*.6,s.s.dur*.8,'x:split');if(z)z.burn=s.lv>4}}burst(s.x1,s.y1,10,'#ff7a4d',190,340);sfx('ignite',.08,s.x1)}continue}
    if(s.k==='ladle'){const q=1-s.t/.6;s.x=s.x0+(s.x1-s.x0)*q;s.y=s.y0+(s.y1-s.y0)*q-Math.sin(q*Math.PI)*80;if(s.t<=0){cloud(s.x1,s.y1,46*s.s.area,s.s.dmg,s.s.dur,'broth',{evo:s.evo,c:s.c});burst(s.x1,s.y1,9,HUE.broth[s.c][0],160,320);sfx('mud',.08,s.x1)}continue}
    if(s.k==='scythe'){const u=1-s.t/(2.6/s.sp);s.a+=6.6*s.sp*dt;s.q=34+(s.reach-34)*u**1.35;s.x=G.x+Math.cos(s.a)*s.q;s.y=G.y+Math.sin(s.a)*s.q;if((s.hc-=dt)<=0){s.hc=.3;s.hit.clear()}}
    else if(s.k==='moon')moonStep(s,dt);
    else{if(s.w){const c=Math.cos(s.w*dt),n=Math.sin(s.w*dt),vx=s.vx;s.vx=vx*c-s.vy*n;s.vy=vx*n+s.vy*c}
      if(s.k==='ember'){if(has('fuse')&&!s.lit&&inFire(s.x,s.y,0,1.4)){s.lit=1;s.r*=1.6;s.dmg*=2;s.p++;used('fuse')}
        if(has('glass')&&(s.hm=(s.hm||0)+1)%3===0&&steer(s,110,.18))used('glass')}
      if(s.k==='fly'&&(s.hm=(s.hm||0)+1)%2===0)steer(s,170,.3);
      s.x+=s.vx*dt;s.y+=s.vy*dt}
    near(s.x,s.y,s.r,e=>{if(s.hit.has(e))return;s.hit.add(e);const lucky=hurt(e,s.dmg,s.src,s.vx||e.x-G.x,s.vy||e.y-G.y,s.k==='moon'||s.k==='scythe'?60:110,s.el||s.sure?{el:s.src==='x:ult'?s.el:s.el,sure:s.sure}:undefined);if(lucky&&s.k==='pellet'&&s.evo&&!s.kid&&G.shots.length<200){const a=Math.atan2(s.vy,s.vx),v=Math.hypot(s.vx,s.vy);for(const o of[-.5,.5])G.shots.push({...s,kid:1,x:e.x,y:e.y,vx:Math.cos(a+o)*v,vy:Math.sin(a+o)*v,p:1,t:.35,dmg:s.dmg*.7,hit:new Set([e])})}if(s.burn&&!e.dead)ignite(e,s.dmg*.07,s.src);if(s.src==='moon'){(s.cut4||=new Set()).add(e);if(!s.cut&&ready('conduct',.15)){s.cut=1;const S=st('storm');bolt(e,S.dmg*.6,30*S.area,'x:conduct')}}
      if(s.src==='ember'&&has('hotglass')&&(e.x-G.x)**2+(e.y-G.y)**2<(78*st('glow').area+e.r)**2){used('hotglass');boom(e.x,e.y,44*G.area,s.dmg*.5,'x:hotglass')}
      if(s.evo&&s.k==='ember')boom(s.x,s.y,52*(s.ar||G.area),s.dmg*.6,s.src);if(--s.p<=0){s.t=0;return false}})}
  for(const z of G.zones){z.t-=dt;z.tick-=dt;if(z.arm){GROUND[z.arm](z,dt);continue}if(z.step)z.step(z,dt);if(z.cloud||z.well){groundStep(z,dt);continue}if(!z.pale){if(has('wind')&&z.r<z.r0*1.7){z.r+=z.r0*.24*dt;used('wind')}
      if(z.main&&has('strays')){const d=st('ring').dmg*.7;for(const[x,y]of strays(z))near(x,y,12,e=>{if(G.t-(e.yAt||0)>.35){e.yAt=G.t;used('strays');hurt(e,d,'x:strays',e.x-z.x,e.y-z.y,20)}})}
      if(z.main&&z.tick<=0&&has('bait'))near(z.x,z.y,z.r*1.8+30,(e,dx,dy)=>{if(e.boss||e.flyT>0)return;const l=Math.hypot(dx,dy);if(l>z.r*.5){used('bait');e.kx-=dx/l*130*(e.heavy??1);e.ky-=dy/l*130*(e.heavy??1)}})}
    if(!z.pale&&Math.random()<.12&&G.bits.length<240)G.bits.push({x:z.x+rnd(z.r*.7,-z.r*.7),y:z.y+rnd(z.r*.4,-z.r*.4),vx:rnd(8,-8),vy:rnd(-40,-90),g:0,t:rnd(.7,.4),m:.7,sw:rnd(9),col:pick(['#ffdf94','#ff9a4d'])});if(z.evo){const e=closest(1)[0];if(e){const dx=e.x-z.x,dy=e.y-z.y,d=Math.hypot(dx,dy)||1;z.x+=dx/d*55*dt;z.y+=dy/d*55*dt}}if(z.tick<=0){z.tick=.3;near(z.x,z.y,z.r,e=>{hurt(e,z.dmg,z.src,0,0,0);if(z.burn&&!e.dead)ignite(e,z.dmg*.35,z.src)})}}
  for(const b of G.bad){if(G.still>0)break;b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(blocked(b.x,b.y)){if(b.out){b.t=0;burst(b.x,b.y,3,'#ff6fa8',90);continue}}else b.out=1;if((b.x-G.x)**2+(b.y-G.y)**2<(b.r+8)**2){b.t=0;strike(b.dmg);if(mode!=='play')return}}
  // pickups
  for(const g of G.gems){const dx=G.x-g.x,dy=G.y-g.y,d=Math.hypot(dx,dy)||1;if(d<G.mag)g.go=true;if(g.go){g.s=Math.min(g.s+900*dt,720);const m=Math.min(g.s*dt,d);g.x+=dx/d*m;g.y+=dy/d*m;if(d<18){g.got=true;G.xp+=g.v*G.learn;G.xpN=(G.xpN||0)+g.v*G.learn;if(has('hands')){G.quick=1;used('hands')}if(has('hatch')&&++G.seeds%40===0){G.hatch=9;used('hatch');sfx('lure')}sfx('gem',.05)}}}
  if(G.xpN>=1&&(G.xpT=(G.xpT||0)-dt)<=0){G.xpT=.6;if(save.set.numbers&&G.nums.length<70)G.nums.push({x:G.x+rnd(16,8)*(Math.random()<.5?-1:1),y:G.y-18,v:Math.round(G.xpN),t:.7,xp:1,vx:0});G.xpN=0}
  dropStep(dt);
  lampStep();if(P.id==='shore'){ventStep(dt);if(mode!=='play')return}
  fxStep(dt);
  G.foes=G.foes.filter(e=>!e.dead);G.gems=G.gems.filter(g=>!g.got);G.drops=G.drops.filter(p=>!p.got);for(const k of['shots','zones','bad'])G[k]=G[k].filter(o=>o.t>0);
  while(G.xp>=need(G.lv)){G.xp-=need(G.lv);G.lv++;if(!G.owed++){G.wait=.45;G.inv=Math.max(G.inv,.6);sfx('level');G.fx.push({k:'rise',t:.55,m:.55});burst(G.x,G.y,14,'#ffdf94',170)}}
  if(mode==='play'){if(G.wait>0)G.wait-=dt;else if(G.chests>0){G.chests--;openChest()}else if(G.owed>0)levelUp()}}
function dropStep(dt){for(const p of G.drops){p.t+=dt;if(p.vx||p.vy){p.x+=p.vx*dt;p.y+=p.vy*dt;if((p.life-=dt)<0){p.got=true;continue}}const dx=G.x-p.x,dy=G.y-p.y,d=Math.hypot(dx,dy)||1;if(p.k==='light'&&G.hp>=G.max-.5)continue;if((p.k==='coin'||p.k==='light'||p.k==='glass')&&d<G.mag){p.x+=dx/d*330*dt;p.y+=dy/d*330*dt}if(d<26)take(p)}}
// Inside a hidden room only you, and what lies on the floor, are awake.
function roomTick(dt){const[mx,my]=readMove();walked(mx,my,G.spd,dt);G.mx=mx;G.my=my;if(Math.abs(mx)>.1)G.face=mx>0?1:-1;if(mx||my)G.walk+=dt;animate(dt);G.lag=G.hp;G.shake=Math.max(0,G.shake-dt);G.inv=Math.max(G.inv,.2);for(let i=G.timers.length;i--;){const q=G.timers[i];if((q.t-=dt)<=0){G.timers.splice(i,1);q.f()}}palStep(dt);roomStep(dt);if(!G.room)return;dropStep(dt);fxStep(dt);G.drops=G.drops.filter(p=>!p.got);if(G.chests>0&&mode==='play'){G.chests--;openChest()}}
function fxStep(dt){for(const a of[G.bits,G.nums,G.fx])for(const p of a)p.t-=dt;for(const p of G.bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;const dr=Math.exp(-(p.g?.8:3.2)*dt);p.vx*=dr;p.vy*=dr;if(p.sw)p.x+=Math.sin(G.t*9+p.sw)*38*dt}for(const k of['bits','nums','fx'])G[k]=G[k].filter(o=>o.t>0)}
function take(p){p.got=true;
  if(p.k==='coin'){G.coins+=G.greed;sfx('coin',.05)}
  if(p.k==='light'){save.st.lights++;tell({t:'light'});mend(G.max*(p.big?.5:.2)*(HEROES[G.hero].heal||1));burst(p.x,p.y,p.big?22:12,'#ffdf94',150);burst(G.x,G.y,8,'#8fe0a0',110);G.fx.push({k:'ring',x:G.x,y:G.y,r:p.big?70:44,t:.35,m:.35,col:'#8fe0a0'});sfx('food')}
  if(p.k==='lure'){for(const g of G.gems)g.go=true;sfx('lure')}
  if(p.k==='bomb'){G.shake=.4;flash(Math.hypot(VW,VH)/2,45*hpScale(G.t));blast(G.x,G.y,120);G.stop=.08;sfx('bomb')}
  if(p.k==='glass'){G.glass++;tell({t:'salvage'});sfx('gem',.05)}
  if(p.k==='relic')takeRelic(p);
  if(p.k==='chest'){G.chests=(G.chests||0)+1;if(p.gold)G.gold++;save.st.chests++}}
// Walking up to a street lamp lights it.
const eachLamp=fn=>eachLand(VW/2+200,VH/2+200,c=>{if(c.lamp)fn(c.lamp)});
function lampStep(){eachLamp(l=>{if(!G.lamps[l.k]&&Math.hypot(l.x-G.x,l.y-G.y)<46){G.lamps[l.k]=1;save.st.lamps++;tell({t:'lamp'});G.lampT[l.k]=G.t;sfx('lamp');drop('glass',l.x-24,l.y+14);burst(l.x,l.y-73,18,'#ffdf94',150,120);flash(170,14*hpScale(G.t));const r=Math.random();if(r<.4)lantern(l.x+26,l.y+12);else if(r<.5)drop('lure',l.x+26,l.y+12);else if(r<.6)drop('bomb',l.x+26,l.y+12);for(let i=0;i<4;i++)drop('coin',l.x+rnd(50,-50),l.y+rnd(45,20))}})}

