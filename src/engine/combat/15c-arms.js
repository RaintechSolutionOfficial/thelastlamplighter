/* ---------- the newer tools, and what two of them become ---------- */
// A shot with `arm` moves by its own rule in ARM and hits whatever it touches. `again`: it may hit the same creature again after that long. `air`: it is still above the ground.
const sling=(k,src,o)=>{const s={arm:1,k,src,c:tierOf(src),vx:0,vy:0,r:8,p:1e9,t:1,pow:80,hit:new Set(),...o};if(G.shots.length<240)G.shots.push(s);return s};
const bite=(s,x,y,r)=>near(x,y,r,e=>{if(s.hit.has(e))return;s.hit.add(e);hurt(e,s.dmg*(s.more?s.more(e):1),s.src,s.vx||e.x-G.x,s.vy||e.y-G.y,s.pow);if(s.on)s.on(e,s);if(--s.p<=0){s.t=0;return false}});
function armStep(s,dt){const m=ARM[s.k];if(m)m(s,dt);else{s.x+=s.vx*dt;s.y+=s.vy*dt}
  if(!s.air&&s.t>0){if(s.again&&(s.hc=(s.hc??s.again)-dt)<=0){s.hc=s.again;s.hit.clear()}bite(s,s.x,s.y,s.r)}
  if(s.t<=0&&!s.over){s.over=1;if(s.end)s.end(s)}}
const lob=(k,src,x,y,t,end,o)=>sling(k,src,{air:1,x:G.x,y:G.y,x0:G.x,y0:G.y,x1:x,y1:y,t,m:t,h:90,a:-1.57,end:()=>end(x,y),...o});
const arc=s=>{const q=1-Math.max(0,s.t)/s.m,x=s.x,y=s.y;s.x=s.x0+(s.x1-s.x0)*q;s.y=s.y0+(s.y1-s.y0)*q-Math.sin(q*Math.PI)*s.h;s.a=Math.atan2(s.y-y,s.x-x)};
const hue=id=>HUE[id][tierOf(id)],far=(e,d)=>(e.x-G.x)**2+(e.y-G.y)**2>d*d,toward=e=>Math.atan2(e.y-G.y,e.x-G.x);
const stun=(e,t)=>{if(e.boss)e.slow=Math.max(e.slow,t);else e.stun=Math.max(e.stun||0,t)},slowed=(e,t)=>{e.slow=Math.max(e.slow,t)};
const POPS={spore:'pop',garden:'pop',wish:'starhit',festival:'firework',coil:'coil'}; // what does not simply go bang
const pop=(x,y,r,dmg,src,pal,pow=90,each)=>{blast(x,y,r,pal);burst(x,y,3,pal[1],170,200);sfx(POPS[src]||'boom',.12,x);near(x,y,r,(e,dx,dy)=>{hurt(e,dmg,src,dx,dy,pow);if(each)each(e)})};
const nearTo=(x,y,R,skip)=>{let b=null,m=1e9;near(x,y,R,(e,dx,dy)=>{const d=dx*dx+dy*dy;if(d<m&&!(skip&&skip.has(e))){m=d;b=e}});return b};
// Everything inside a slice of a circle round you.
const cone=(a,R,half,fn)=>near(G.x,G.y,R,(e,dx,dy)=>{let d=Math.abs(Math.atan2(dy,dx)-a)%TAU;if(d>Math.PI)d=TAU-d;if(d<half||Math.hypot(dx,dy)<e.r+12)fn(e,dx,dy)});
const tow=(x,y,r,k)=>near(x,y,r,(e,dx,dy)=>{if(e.boss||e.flyT>0)return;const l=Math.hypot(dx,dy)||1;if(l>8){const q=Math.min(k*(e.elite?.4:1),l);e.x-=dx/l*q;e.y-=dy/l*q}});
// Turns a shot toward a creature it has not hit yet, up to `k` radians a second. With `fresh` it starts over when nobody is left, a little weaker if it has `tire`.
function seek(s,R,k,dt,fresh){if((s.hm=(s.hm||0)+1)%3===0){let e=nearTo(s.x,s.y,R,s.hit);if(!e&&fresh&&s.hit.size){if(!s.again){s.hit.clear();s.dmg*=s.tire||1}e=nearTo(s.x,s.y,R)}s.to=e?Math.atan2(e.y-s.y,e.x-s.x):null}
  if(s.to!=null){const d=Math.atan2(Math.sin(s.to-s.a),Math.cos(s.to-s.a));s.a+=clamp(d,-k*dt,k*dt)}}
const glide=(s,dt)=>{s.vx=Math.cos(s.a)*s.v;s.vy=Math.sin(s.a)*s.v;s.x+=s.vx*dt;s.y+=s.vy*dt};
const ARM={
  rocket:arc,anchor:arc,steeple:arc,
  gust(s,dt){s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=34*dt;if(s.calms)for(const b of G.bad)if(b.t>0&&(b.x-s.x)**2+(b.y-s.y)**2<(s.r+8)**2){b.t=0;burst(b.x,b.y,4,'#ff6fa8',130)}},
  twister(s,dt){seek(s,300,2.6,dt,1);s.a+=Math.sin(G.t*4+s.r)*.9*dt;s.x+=Math.cos(s.a)*105*dt;s.y+=Math.sin(s.a)*105*dt;tow(s.x,s.y,s.r*2.2,150*dt);if(s.trail&&(s.ct=(s.ct||0)-dt)<=0){s.ct=.42;const z=fire(s.x,s.y+8,26*G.area,s.dmg*.16,1.5,s.src);if(z)z.burn=z.main=1}},
  puck(s,dt){s.x+=s.vx*dt;s.y+=s.vy*dt;let b=0;if(Math.abs(s.x-G.x)>Math.min(AW-40,430)&&(s.x-G.x)*s.vx>0){s.vx*=-1;b=1}if(Math.abs(s.y-G.y)>Math.min(AH-40,330)&&(s.y-G.y)*s.vy>0){s.vy*=-1;b=1}
    if(b){s.hit.clear();sfx('clack',.08,s.x);burst(s.x,s.y,4,'#dff4fb',120);if(s.hard&&(s.b=(s.b||0)+1)<6)s.dmg*=1.18;if(s.split){s.split=0;const a=Math.atan2(s.vy,s.vx),v=Math.hypot(s.vx,s.vy),go=(q,o)=>{q.vx=Math.cos(a+o)*v;q.vy=Math.sin(a+o)*v;return q};if(G.shots.length<200)G.shots.push(go({...s,hit:new Set()},.4));go(s,-.4)}}
    if(s.cold&&(s.ct=(s.ct||0)-dt)<=0&&G.zones.length<36){s.ct=.4;cloud(s.x,s.y,24*G.area,s.dmg*.12,1.2,s.src,{el:'frost',also:'slow'})}},
  wasp(s,dt){seek(s,s.see||340,7,dt,1);s.a+=Math.sin(G.t*14+s.t*9)*2.6*dt;glide(s,dt)},
  ghost(s,dt){seek(s,330,5,dt,1);glide(s,dt)},
  adder(s,dt){seek(s,440,4.6,dt);s.a+=Math.cos(G.t*8+s.len)*2.4*dt;glide(s,dt);s.tr.unshift([s.x,s.y]);if(s.tr.length>s.len)s.tr.length=s.len;for(let i=7;i<s.tr.length&&s.t>0;i+=7)bite(s,s.tr[i][0],s.tr[i][1],s.r*.85);
    if(s.pool&&(s.ct=(s.ct||0)-dt)<=0){s.ct=s.pool.every;const[x,y]=s.tr[s.tr.length-1];cloud(x,y,s.pool.r,s.dmg*s.pool.k,s.pool.t,s.src,{c:s.c})}},
  rook(s,dt){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.picks&&(s.hm=(s.hm||0)+1)%4===0)for(const g of G.gems)if(!g.go&&(g.x-s.x)**2+(g.y-s.y)**2<900)g.go=true;if(s.back&&s.t<.5){s.back--;s.t=1.9;s.vx*=-1;s.vy*=-1;s.hit.clear()}},
  saw(s,dt){const busy=G.t-(s.bt??-9)<.16;if(s.hunt&&!busy)seek(s,320,5,dt,1);const v=s.v*(busy?.18:1)*dt;s.x+=Math.cos(s.a)*v;s.y+=Math.sin(s.a)*v},
  haul(s,dt){const dx=G.x-s.x,dy=G.y-s.y,d=Math.hypot(dx,dy)||1;s.v=Math.min(480,s.v+540*dt);s.vx=dx/d*s.v;s.vy=dy/d*s.v;s.x+=s.vx*dt;s.y+=s.vy*dt;if(d<26)s.t=0},
  swirl(s,dt){s.a+=2.5*dt;s.q+=88*dt;s.x=G.x+Math.cos(s.a)*s.q;s.y=G.y+Math.sin(s.a)*s.q},
  thresher(s){const a=G.ang*2.5+s.i*TAU,R=(92+58*Math.sin(G.ang*1.15))*s.far;s.x=G.x+Math.cos(a)*R;s.y=G.y+Math.sin(a)*R}
};

// A spark that goes from one creature to the next. Gives back the creatures it goes through.
function leapOn(x,y,e,n,col,each){const l=[];while(e&&l.length<n){l.push(e);let b=null,m=1e9;near(e.x,e.y,135*G.area,(o,dx,dy)=>{const d=dx*dx+dy*dy;if(d<m&&!l.includes(o)){m=d;b=o}});e=b}
  l.forEach((o,i)=>after(i*.035,()=>{const p=i?l[i-1]:{x,y};G.fx.push({k:'arc',x:p.x,y:p.y,x1:o.x,y1:o.y,col,t:.17,m:.17});if(!o.dead)each(o,i,l.length)}));return l}
const kites=s=>Array.from({length:s.n},(_,i)=>{const a=G.ang*.95*s.spd+i/s.n*TAU,R=(148+26*Math.sin(G.ang*1.3+i))*Math.sqrt(s.area);return[G.x+Math.cos(a)*R,G.y+Math.sin(a)*R*.8,a]});
const hornet=(x,y,a,s,src,o)=>sling('wasp',src,{x,y,a,v:260,r:9*Math.sqrt(s.area),dmg:s.dmg,p:s.pierce,t:3.4,pow:20,tire:.7,...o});
const ghost=(x,y,dmg,src)=>{if(G.shots.length<150)sling('ghost',src,{x,y,a:rnd(TAU),v:175,r:12*G.area,dmg,p:4,t:3.2,pow:40})};
const flock=(e,n,s,src,o)=>{const a=rnd(TAU),c=Math.cos(a),q=Math.sin(a),v=o.v||430;for(let i=0;i<n;i++){const k=(i-(n-1)/2)*24,b=Math.abs(i-(n-1)/2)*18+320;sling('rook',src,{x:e.x-c*b-q*k,y:e.y-q*b+c*k,a,vx:c*v,vy:q*v,r:13*bulk(s),dmg:s.dmg,t:o.back?1.9:1.5,pow:70,...o})}};
function toll(x,y,R,dmg,src,o){const col=hue(src)[0];G.fx.push({k:'ring',x,y,r:R,t:.42,m:.42,col},{k:'ring',x,y,r:R*.66,t:.34,m:.34,col:'#fff'});sfx('toll',.3,x);let n=0;
  near(x,y,R,(e,dx,dy)=>{hurt(e,dmg,src,dx,dy,250);if(o.stun)stun(e,.5);if(o.echo&&e.dead&&n<4){n++;const X=e.x,Y=e.y;after(.16,()=>toll(X,Y,R*.5,dmg*.5,src,{}))}})}
const viper=(w,s,src,a,o)=>sling('adder',src,{x:G.x,y:G.y,a,v:215,r:11*bulk(s),dmg:s.dmg,t:s.dur,again:.42,pow:25,tr:[],len:24,...o});
function starfall(w,s,x,y,k){G.fx.push({k:'meteor',x,y,z:k,c:tier(w),t:.42,m:.42});after(.42,()=>{const R=42*s.area*k;pop(x,y,R,s.dmg*k,'wish',hue('wish'));if(w.lv>2&&G.zones.length<44)G.zones.push({x,y,r:R*.75,r0:R*.75,dmg:s.dmg*.14,t:1.6,m:1.6,b:G.t,tick:0,src:'wish',pale:1});
  if(w.lv>4&&k===1&&(w.st=(w.st||0)+1)%5===0)gem(x,y,1);if(w.evo&&k===1)for(const q of[-1,1])after(.12,()=>starfall(w,s,x+q*rnd(70,40),y+rnd(40,-40),.6))})}
function heave(w,s,x,y,x0,y0,more){lob('anchor','anchor',x,y,.6,()=>{const R=60*s.area;pop(x,y,R,s.dmg,'anchor',hue('anchor'),200,e=>stun(e,.5));sfx('land',.1);G.shake=Math.max(G.shake,.12);if(w.lv>2){G.fx.push({k:'ring',x,y,r:R*1.6,t:.4,m:.4,col:'#c9b48a'});near(x,y,R*1.6,e=>slowed(e,1.6))}
  if(more)heave(w,s,x+(G.x-x)*.42,y+(G.y-y)*.42,x,y,more-1);else sling('haul','anchor',{x,y,r:17*bulk(s),dmg:s.dmg*(w.lv>4?.9:.45),t:3,v:120,pow:w.lv>4?320:70})},{x0,y0,x:x0,y:y0,h:110})}
const plant=(x,y,s,src,o)=>{const z={arm:'spore',x,y,r:30,r0:30,t:9,m:9,b:G.t,tick:0,src,c:tierOf(src),dmg:s.dmg,R:58*s.area,...o};G.zones.push(z);return z};
const few=(src,cap)=>{const l=G.shots.filter(s=>s.src===src&&s.arm&&s.t>0);for(let i=0;i<l.length-cap;i++)l[i].t=0}; // large things: the oldest make room, so that the road can still be seen
const thin1=(arm,src,cap)=>{const l=G.zones.filter(z=>z.arm===arm&&z.src===src&&z.t>0);for(let i=0;i<l.length-cap;i++)l[i].t=0;return l.length}; // the oldest make room

Object.assign(FIRE,{
  rocket(w,s){const l=[];for(let i=0;i<s.n;i++){const e=crowd(60,540);if(e)l.push(e)}if(!l.length)return false;act('attack',toward(l[0]));
    l.forEach((e,i)=>after(i*.12,()=>{w.sh=(w.sh||0)+1;sfx('rocket',.1);const big=w.lv>4&&w.sh%3===0;lob('rocket','rocket',e.x+rnd(16,-16),e.y+rnd(16,-16),.6,(x,y)=>{const R=54*s.area*(big?1.5:1),d=s.dmg*(big?1.5:1),go=(x,y,k)=>pop(x,y,R*k,d*k,'rocket',hue('rocket'));go(x,y,1);
      if(w.lv>2)for(let j=0;j<6;j++)shard(x,y,j/6*TAU+rnd(.5),d*.3,'rocket','fire',300);if(w.evo)for(const j of[1,2])after(j*.2,()=>go(x+rnd(50,-50),y+rnd(50,-50),.75))},{big})}))},
  pipe(w,s){const t=aimed(1)[0];if(!(w.br>0)){if(!t||far(t,205*s.area)&&save.set.auto)return false;w.br=w.lv>2?8:6;sfx('ignite',.1)}else sfx('flare',.2);if(t)w.a=toward(t);const R=150*s.area,c=tier(w),pal=HUE.pipe[c];act('attack',w.a);
    for(let i=0;i<s.n;i++){const a=w.a+i/s.n*TAU;G.fx.push({k:'breath',a,r:R,pal,c,z:w.br+i,t:.45,m:.45});
      // embers leave the mouth with the stream and rise as they cool: glowing streaks, not dots
      if(!calm&&save.set.particles!=='low'){const n=Math.ceil((s.n>1?2:3)*(save.set.particles==='medium'?.6:1));for(let j=0;j<n&&G.bits.length<300;j++){const u=rnd(1),off=rnd(.34,-.34),sp=rnd(360,220);G.bits.push({x:G.x+Math.cos(a+off)*R*u*.3,y:G.y+Math.sin(a+off)*R*u*.3,vx:Math.cos(a+off)*sp,vy:Math.sin(a+off)*sp-18,g:-70,t:rnd(.44,.22),m:.44,col:pick([pal[0],pal[1],'#ff6a2a','#ffe27a'])})}}
      cone(a,R,.42,(e,dx,dy)=>{hurt(e,s.dmg,'pipe',dx,dy,18);if(w.lv>4)ignite(e,s.dmg*.4,'pipe')});if(w.evo&&w.br===4)fire(G.x+Math.cos(a)*R*.72,G.y+Math.sin(a)*R*.72,30*s.area,s.dmg*.5,1.4,'pipe')}
    return--w.br>0?.28:s.cd},
  coil(w,s){const l=closest(s.n).filter(e=>!far(e,270));if(!l.length)return false;sfx('coil',.1);act('cast');const[x,y]=lampPos(),H=hue('coil');
    for(const q of l){const path=leapOn(x,y,q,s.pierce+1,H[0],(e,i,n)=>{const d=s.dmg*(w.lv>2?1+.12*i:1);hurt(e,d,'coil',e.x-G.x,e.y-G.y,30);if(w.lv>4&&i===n-1)pop(e.x,e.y,46*s.area,d*1.3,'coil',H,60)});
      if(w.evo)after(path.length*.035+.08,()=>{for(let i=path.length;i--;){const e=path[i],p=i?path[i-1]:{x:G.x,y:G.y};G.fx.push({k:'arc',x:e.x,y:e.y,x1:p.x,y1:p.y,col:'#fff',t:.14,m:.14});hurt(e,s.dmg*.8,'coil',0,0,0);stun(e,.5)}})}},
  kite(w,s){let hit=false;const H=hue('kite');for(const[x,y]of kites(s)){const l=[];near(x,y,80*s.area,e=>{l.push(e);return l.length<(w.lv>2?2:1)});
      for(const e of l){hit=true;G.fx.push({k:'arc',x,y:y-64,x1:e.x,y1:e.y,col:H[0],t:.17,m:.17});near(e.x,e.y,24*s.area,(o,dx,dy)=>{hurt(o,s.dmg,'kite',dx,dy,40);if(w.lv>4)stun(o,.45)})}
      if(w.evo)near(x,y,44*s.area,(e,dx,dy)=>{hit=true;hurt(e,s.dmg*.8,'kite',dx,dy,120)})}if(!hit)return false;sfx('zap',.2)},
  vane(w,s){const t=aimed(1)[0];if(!t||far(t,420))return false;const a0=toward(t);sfx('gust',.2);act('cast',a0);
    for(let i=0;i<s.n;i++){const a=a0+[0,Math.PI,Math.PI/2,-Math.PI/2][i%4]+(i>3?.78:0);after(i*.06,()=>sling('gust','vane',{x:G.x,y:G.y,a,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:40*s.area,dmg:s.dmg,t:.85,pow:330,calms:w.lv>2,on:w.lv>4&&(e=>stun(e,.5)),
      end:w.evo&&(q=>sling('twister','vane',{x:q.x,y:q.y,a,r:32*s.area,dmg:s.dmg*.32,t:2.6,again:.32,pow:0}))}))}},
  globe(w,s){if(!closest(1).length)return false;sfx('globe',.1);act('cast');for(let i=0;i<s.n;i++){const a=rnd(TAU),q=i?rnd(120,70):0,z=cloud(G.x+Math.cos(a)*q,G.y+Math.sin(a)*q*.8,74*s.area,s.dmg,s.dur,'globe',{el:'frost',also:w.lv>2?'freeze':'slow',snow:1});if(!z)break;
      if(w.evo&&!i)z.step=(z,dt)=>{z.x=G.x;z.y=G.y;heal(.7*dt)};else if(w.lv>4)z.step=(z,dt)=>{const e=nearTo(z.x,z.y,260);if(e){const a=Math.atan2(e.y-z.y,e.x-z.x);z.x+=Math.cos(a)*42*dt;z.y+=Math.sin(a)*42*dt}}}},
  icicle(w,s){const t=save.set.auto?G.foes.filter(e=>!e.dead&&!(e.rise>0)&&seen(e)).sort((a,b)=>b.hp-a.hp).slice(0,s.n):aimed(1);if(!t.length)return false;sfx('icicle',.1);act('attack',toward(t[0]));
    for(let i=0;i<s.n;i++){const a=toward(t[i%t.length])+(i>=t.length?rnd(.3,-.3):0);sling('icicle','icicle',{x:G.x,y:G.y-4,a,vx:Math.cos(a)*640,vy:Math.sin(a)*640,r:10*bulk(s),dmg:s.dmg,p:w.evo?1e9:s.pierce,t:1.05,pow:130,more:w.lv>4&&(e=>e.slow>0||e.stun>0||e.ice>0?1.5:1),on:w.evo&&(e=>{chill(e,.9);if(!calm)burst(e.x,e.y,6,'#a8dcff',150)}),
      end:w.lv>2&&(q=>{for(let j=-2;j<3;j++)shard(q.x,q.y,a+j*.5,s.dmg*.25,'icicle','frost',340)})})}},
  puck(w,s){const t=aimed(1)[0];if(!t)return false;sfx('stone',.1);const a0=toward(t);act('attack',a0);for(let i=0;i<s.n;i++){const a=a0+(i-(s.n-1)/2)*.5;sling('puck','puck',{x:G.x,y:G.y,vx:Math.cos(a)*350,vy:Math.sin(a)*350,r:14*bulk(s),dmg:s.dmg,t:s.dur,again:.4,pow:150,hard:w.lv>2,cold:w.lv>4,split:w.evo?1:0})}few('puck',s.n*3)},
  wasp(w,s){if(!closest(1).length)return false;sfx('wasps',.1);const on=(e,q)=>{if(w.lv>2)poison(e,s.dmg*.45,'wasp');if(w.lv>4&&e.dead&&(q.gen||0)<2&&G.shots.length<150)hornet(e.x,e.y,rnd(TAU),s,'wasp',{gen:(q.gen||0)+1,on,t:2.4})};for(let i=0;i<s.n;i++)hornet(G.x,G.y-8,i/s.n*TAU,s,'wasp',{on})},
  spore(w,s){if(!G.foes.length)return false;const o={gas:w.lv>2,link:w.lv>4},still=!(G.mx||G.my);sfx('plant',.3);for(let i=0;i<s.n;i++){const a=rnd(TAU),q=i||still?rnd(80,36):0;plant(G.x+Math.cos(a)*q,G.y+14+Math.sin(a)*q,s,'spore',o)}
    if(w.evo&&(w.rg=(w.rg||0)+1)%4===0)for(let i=0;i<8;i++)plant(G.x+Math.cos(i/8*TAU)*105*s.area,G.y+Math.sin(i/8*TAU)*90*s.area,s,'spore',o);thin1('spore','spore',w.evo?30:8+s.n*3)},
  ivy(w,s){const R=175*s.area,l=closest(s.n).filter(e=>!far(e,R+e.r));if(!l.length)return false;sfx('vine',.8);const m=s.cd+.06;for(const e of l){G.fx.push({k:'vine',to:e,x1:e.x,y1:e.y,c:tier(w),t:m,m});hurt(e,s.dmg,'ivy',0,0,0);slowed(e,.5);if(w.evo)stun(e,.42);if(w.lv>4)poison(e,s.dmg*.5,'ivy')}if(w.lv>2)heal(Math.min(.35,l.length*.07))},
  adder(w,s){const t=closest(1)[0];if(!t)return false;sfx('adder',.1);for(let i=0;i<s.n;i++)viper(w,s,'adder',toward(t)+i*1.4,{len:w.evo?48:24,on:w.lv>2&&((e,q)=>{q.dmg=Math.min(q.dmg*1.03,s.dmg*2)}),pool:w.lv>4&&{every:.45,r:26*s.area,k:.2,t:1.8}})},
  wish(w,s){const t=G.foes.filter(e=>!e.dead&&seen(e));if(!t.length)return false;sfx('star',.1);act('cast');for(let i=0;i<s.n;i++){const e=pick(t);after(i*.09,()=>starfall(w,s,e.x+rnd(10,-10),e.y+rnd(10,-10),1))}},
  post(w,s){if(!closest(1).length)return false;sfx('plant',.3);for(let i=0;i<s.n;i++){const a=rnd(TAU),o=free(G.x+Math.cos(a)*(i?100:34),G.y+Math.sin(a)*(i?80:30),12);G.zones.push({arm:'post',x:o.x,y:o.y,r:46,r0:46,t:s.dur,m:s.dur,b:G.t,tick:0,sh:.3,src:'post',c:tier(w),dmg:s.dmg,R:240*s.area,p:s.pierce+1,size:s.area,cold:w.lv>2,burst:w.lv>4,wire:w.evo})}thin1('post','post',s.n*2)},
  beacon(w,s){const t=save.set.auto?crowd(80,500):aimed(1)[0];if(!t)return false;const a0=toward(t),L=440*Math.sqrt(s.area),W=20*s.area,[A]=hue('beacon');sfx('beam',.1);act('cast',a0);
    const go=(a,k)=>{ray(G.x,G.y,a,L,W*1.7,A,.3);along(G.x,G.y,a,L,W,(e,c,q)=>{hurt(e,s.dmg*k,'beacon',c,q,120);if(w.lv>4)e.mk=G.t+2.5})};
    for(let i=0;i<s.n;i++){const a=a0+i/s.n*TAU;if(w.evo)for(let j=0;j<6;j++)after(j*.07,()=>go(a+(j-2.5)*.26,.7));else{go(a,1);if(w.lv>2)after(.28,()=>go(a,.5))}}},
  rook(w,s){const e=crowd(70,480);if(!e)return false;sfx('rook',.1);flock(e,s.n,s,'rook',{on:w.lv>2&&(e=>{e.curse=G.t+3}),picks:w.lv>4,back:w.evo?1:0})},
  grave(w,s){let ok=false;for(let i=0;i<s.n;i++){const e=crowd(60,400);if(!e)break;ok=true;G.zones.push({arm:'grave',x:e.x,y:e.y,r:50*s.area,r0:50*s.area,t:s.dur,m:s.dur,b:G.t,tick:0,src:'grave',c:tier(w),dmg:s.dmg,rise:w.lv>2,top:w.lv>4})}if(!ok)return false;sfx('grave',.2);act('cast')},
  bell(w,s){const R=122*s.area,e=closest(1)[0];if(!e||far(e,R*1.15+e.r))return false;act('cast');for(let i=0;i<s.n;i++)after(i*.3,()=>{w.tl=(w.tl||0)+1;const deep=w.lv>4&&w.tl%4===0;toll(G.x,G.y,R*(1+Math.min(i,4)*.14)*(deep?1.5:1),s.dmg*(deep?2:1),'bell',{stun:w.lv>2,echo:w.evo})})},
  saw(w,s){const t=aimed(1)[0];if(!t)return false;sfx('saw',.1);const a0=toward(t);act('attack',a0);for(let i=0;i<s.n;i++)sling('saw','saw',{x:G.x,y:G.y,a:a0+(i-(s.n-1)/2)*.55,v:290,r:16*bulk(s),dmg:s.dmg,t:s.dur,again:.13,pow:0,hunt:w.evo,
      on:(e,q)=>{q.bt=G.t;sfx('chew',.16,q.x);if(w.lv>2&&Math.random()<.2)shard(q.x,q.y,rnd(TAU),s.dmg*.7,'saw','fire',320,1);if(w.lv>4)q.dmg=Math.min(q.dmg*1.02,s.dmg*1.8)}});few('saw',s.n*3)},
  anchor(w,s){const l=[];for(let i=0;i<s.n;i++){const e=crowd(70,390);if(e)l.push(e)}if(!l.length)return false;sfx('anchor',.1);act('attack',toward(l[0]));l.forEach((e,i)=>after(i*.16,()=>heave(w,s,e.x,e.y,G.x,G.y,w.evo?2:0)))},

  // ---- two tools in one ----
  festival(w,s){const l=[];for(let i=0;i<s.n;i++){const e=crowd(70,580);if(e)l.push(e)}if(!l.length)return false;sfx('rocket',.1);act('attack',toward(l[0]));for(const e of l)lob('rocket','festival',e.x+rnd(26,-26),e.y+rnd(26,-26),.5,(x,y)=>{const big=(w.sh=(w.sh||0)+1)%6===0,d=s.dmg*(big?1.8:1),H=hue('festival');pop(x,y,50*s.area*(big?1.9:1),d,'festival',H);
      for(let j=0,m=big?14:7,a=rnd(TAU);j<m;j++)sling('cinder','festival',{x,y,vx:Math.cos(a+j/m*TAU)*270,vy:Math.sin(a+j/m*TAU)*270,r:7*s.area,dmg:d*.28,p:2,t:.55,pow:40,on:e=>ignite(e,s.dmg*.1,'festival')})})},
  galaxy(w,s){w.g=((w.g||0)+.55)%TAU;w.lit=G.t;sfx('spiral',1.6);const inside=[];near(G.x,G.y,125*s.area,(e,dx,dy)=>{inside.push(e);e.mk=G.t+.7;hurt(e,s.dmg*.4,'galaxy',dx,dy,14)});pulsed(w,s,125*s.area,inside);for(let i=0;i<s.n;i++)sling('swirl','galaxy',{a:w.g+i/s.n*TAU,q:18,x:G.x,y:G.y,r:9*s.area,dmg:s.dmg,t:2.3,again:.5,pow:30});return s.cd/2},
  gale(w,s){if(!closest(1).length)return false;sfx('gust',.2);act('cast');const a0=rnd(TAU);for(let i=0;i<s.n;i++)sling('twister','gale',{x:G.x,y:G.y,a:a0+i/s.n*TAU,r:36*s.area,dmg:s.dmg,t:s.dur,again:.3,pow:0,trail:1,on:e=>ignite(e,s.dmg*.3,'gale')})},
  hail(w,s){const t=aimed(1)[0];if(!t||far(t,560)&&save.set.auto)return false;const a=toward(t);w.mg=(w.mg||0)+1;act('attack',a);sfx('shot',.07);if(w.mg%10===0){ray(G.x,G.y,a,540,20*s.area,'#a8f0ff',.24);sfx('ice',.1);along(G.x,G.y,a,540,14*s.area,(e,c,q)=>{hurt(e,s.dmg*2.6,'hail',c,q,90);chill(e,.9)})}
    for(let i=0;i<s.n;i++){const b=a+(i-(s.n-1)/2)*.12+rnd(.06,-.06);sling('hail','hail',{x:G.x+Math.cos(a)*14,y:G.y-4+Math.sin(a)*14,vx:Math.cos(b)*s.spd,vy:Math.sin(b)*s.spd,r:6*bulk(s),dmg:s.dmg,p:s.pierce,t:.65,pow:50,on:(e,q)=>{if(!q.k1)for(const o of[-.7,.7])shard(q.x,q.y,b+o,s.dmg*.45,'hail','frost',420,1);q.k1=1}})}return s.cd/10},
  curling(w,s){const R=138*s.area,a0=G.ang*1.7;act('attack');sfx('stone',.1);sfx('swing',.05);G.fx.push({k:'sweep',a:0,full:true,r:R,t:.3,m:.3,c:3});parry(0,true,R);let top=null;near(G.x,G.y,R,(e,dx,dy)=>{hurt(e,s.dmg,'curling',dx,dy,260);if(has('hot'))ignite(e,s.dmg*.12,'x:hot');if(!top||e.hp>top.hp)top=e});swept(FACING[G.dir],true,R,s,top);
    for(const q of G.shots)if(q.src==='curling'&&(q.x-G.x)**2+(q.y-G.y)**2<(R+30)**2){const v=Math.min(1.3,640/(Math.hypot(q.vx,q.vy)||1));q.vx*=v;q.vy*=v;q.dmg=Math.min(q.dmg*1.15,s.dmg*2);q.t=Math.min(q.t+.4,s.dur)}
    for(let i=0;i<s.n;i++){const a=a0+i/s.n*TAU;sling('puck','curling',{x:G.x,y:G.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:18*bulk(s),dmg:s.dmg*.8,t:s.dur,again:.42,pow:190,hard:1,on:e=>stun(e,.4)})}few('curling',s.n*4)},
  dynamo(w,s){w.h=(w.h||0)+1;const L=270*s.area,H=hue('dynamo');let n=0;for(let i=0;i<s.n;i++){const a=(w.h/22+i/s.n)*TAU;G.fx.push({k:'arc',x:G.x,y:G.y,x1:G.x+Math.cos(a)*L,y1:G.y+Math.sin(a)*L,col:H[0],t:.15,m:.15});
      along(G.x,G.y,a,L,15,(e,c,q)=>{hurt(e,s.dmg,'dynamo',c,q,40);if(n++<4){let k=0;near(e.x,e.y,115*G.area,o=>{if(o!==e){k++;G.fx.push({k:'arc',x:e.x,y:e.y,x1:o.x,y1:o.y,col:H[1],t:.13,m:.13});hurt(o,s.dmg*.5,'dynamo',0,0,0)}return k<2})}})}
    if(w.h%3===0)sfx('zap',.12);if(w.h%22===0){const R=185*s.area;G.fx.push({k:'ring',x:G.x,y:G.y,r:R,t:.4,m:.4,col:H[0]});sfx('bell',.3);near(G.x,G.y,R,(e,dx,dy)=>{hurt(e,s.dmg*2,'dynamo',dx,dy,160);stun(e,.5)})}return s.cd/22},
  kettle(w,s){if(!closest(1).length)return false;w.a=((w.a||0)+TAU/20)%TAU;w.z=(w.z||0)+1;const R=185*s.area,H=hue('kettle');if(w.z%5===0)sfx('steam',.5);for(let i=0;i<s.n;i++){const a=w.a+i/s.n*TAU;G.fx.push({k:'breath',a,r:R,pal:H,z:w.z+i,t:.22,m:.22});cone(a,R,.3,(e,dx,dy)=>{hurt(e,s.dmg,'kettle',dx,dy,14);slowed(e,.7)});
      if((w.z+i*4)%12===0)cloud(G.x+Math.cos(a)*R*.7,G.y+Math.sin(a)*R*.7,48*s.area,s.dmg*.45,s.dur,'kettle',{el:'frost',also:'freeze',snow:1})}return s.cd/20},
  hive(w,s){const R=98*s.area,l=closest(1).length;near(G.x,G.y,R+20,(e,dx,dy)=>{if(Math.hypot(dx,dy)>R-34){hurt(e,s.dmg*.7,'hive',dx,dy,110);touched(e,e.x,e.y)}});if(!l)return .3;sfx('wasps',.3);const on=e=>{near(e.x,e.y,36*s.area,o=>{if(o!==e)hurt(o,s.dmg*.5,'hive',0,0,0,{el:'light'})});poison(e,s.dmg*.3,'hive');if(e.dead)heal(.12)};
    for(let i=0;i<s.n;i++){const a=G.ang*2.2+i/s.n*TAU;hornet(G.x+Math.cos(a)*R,G.y+Math.sin(a)*R,a+1.2,s,'hive',{on,see:420,v:300,t:2.8,r:11*Math.sqrt(s.area)})}},
  church(w,s){const l=[];for(let i=0;i<s.n;i++){const e=crowd(90,500);if(e)l.push(e)}if(!l.length)return false;sfx('leap',.2);act('cast');l.forEach((e,i)=>after(i*.35,()=>lob('steeple','church',e.x,e.y,.55,(x,y)=>{pop(x,y,78*s.area,s.dmg,'church',hue('church'),220);sfx('land',.1);G.shake=Math.max(G.shake,.2);
      for(const[t,R,k]of[[.14,130,.55],[.6,190,.45]])after(t,()=>toll(x,y,R*s.area,s.dmg*k,'church',{stun:1}))},{h:0,x0:e.x-30,y0:e.y-560,x:e.x-30,y:e.y-560})))},
  hunt(w,s){const e=crowd(90,560);if(!e)return false;sfx('hound',.1);sfx('rook',.1);flock(e,s.n,s,'hunt',{v:480,r:17*bulk(s),back:2,blade:1,on:e=>{e.curse=G.t+3}})},
  oldwood(w,s){const l=closest(s.n).filter(e=>!far(e,320*s.area));if(!l.length)return false;sfx('vine',.15);sfx('thorn',.15);act('cast');for(const e of l){const x0=G.x,y0=G.y+8,x1=e.x,y1=e.y,n=clamp(Math.round(Math.hypot(x1-x0,y1-y0)/42),1,7);G.fx.push({k:'vine',to:e,x1,y1,c:3,t:.4,m:.4});
      for(let i=1;i<=n;i++)after(i*.04,()=>{const last=i===n,x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,r=(last?42:22)*s.area;G.fx.push({k:'spike',x:x+rnd(5,-5),y:y+rnd(5,-5),r,c:3,t:.4,m:.4});near(x,y,r,(o,dx,dy)=>{hurt(o,s.dmg*(last?1:.5),'oldwood',dx,dy,60);slowed(o,.8);if(last)poison(o,s.dmg*.3,'oldwood')})})}heal(Math.min(.8,l.length*.14))},
  basilisk(w,s){const t=closest(1)[0];if(!t)return false;sfx('serpent',.5);for(let i=0;i<s.n;i++)viper(w,s,'basilisk',toward(t)+i/s.n*TAU,{len:72,v:250,again:.38,on:e=>stun(e,.3),pool:{every:.34,r:36*s.area,k:.3,t:2.4}})},
  garden(w,s){const t=G.foes.filter(e=>!e.dead&&seen(e));if(!t.length)return false;for(let i=0;i<s.n;i++){const e=pick(t);plant(e.x+rnd(30,-30),e.y+rnd(30,-30),s,'garden',{b:G.t-.15,gas:1,link:1,t:7,kind1:1})}thin1('spore','garden',36)},
  eye(w,s){const t=G.foes.filter(e=>!e.dead&&seen(e));if(!t.length)return false;w.k=(w.k||0)+1;const H=hue('eye'),hit=e=>{const x=e.x,y=e.y;fall(e,H);near(x,y,48*s.area,(o,dx,dy)=>{hurt(o,s.dmg,'eye',dx,dy,60);stun(o,.35)});struck(x,y)};for(let i=0;i<s.n;i++)hit(pick(t));
    if(w.k%20===0){G.shake=Math.max(G.shake,.2);sfx('bomb');for(let i=0;i<14;i++)after(i*.035,()=>{const l=G.foes.filter(e=>!e.dead&&seen(e));if(l.length)hit(pick(l))})}return s.cd/2},
  lighthouse(w,s){if(!closest(1).length)return false;sfx('land',.3);sfx('beam',.3);for(let i=0;i<s.n;i++){const a=rnd(TAU),o=free(G.x+Math.cos(a)*(i?150:44),G.y+Math.sin(a)*(i?120:36),20);G.zones.push({arm:'tower',x:o.x,y:o.y,r:70,r0:70,t:s.dur,m:s.dur,b:G.t,tick:0,a:rnd(TAU),src:'lighthouse',c:3,dmg:s.dmg,L:410*Math.sqrt(s.area),W:17*s.area})}thin1('tower','lighthouse',s.n+1)},
  threshing(w,s){sfx('whirl',.2);const n=s.n+2;for(let i=0;i<n;i++)sling('thresher','threshing',{i:i/n,far:s.area,x:G.x,y:G.y,r:19*bulk(s),dmg:s.dmg,t:3.03,again:.2*s.cd,pow:26,more:e=>{e.thr=(e.thr||0)+1;return Math.min(2,1+e.thr*.03)}});return 3},
  opengrave(w,s){let ok=false;for(let i=0;i<s.n;i++){const e=crowd(110,470);if(!e)break;ok=true;G.zones.push({arm:'pit',x:e.x,y:e.y,r:96*s.area,r0:96*s.area,t:s.dur,m:s.dur,b:G.t,tick:0,src:'opengrave',c:3,dmg:s.dmg})}if(!ok)return false;sfx('snuff',.3);act('cast')}
});
WHEN.hunt=e=>!e.boss&&!e.elite&&e.hp<e.max*.25;

// What the newer tools leave standing in the road.
const bloom=z=>{z.t=0;pop(z.x,z.y,z.R,z.dmg,z.src,hue(z.src));if(z.gas)cloud(z.x,z.y,z.R*.8,z.dmg*.14,1.8,z.src,{c:z.c});if(z.link)for(const o of G.zones)if(o.arm==='spore'&&o.t>0&&o.fuse===undefined&&(o.x-z.x)**2+(o.y-z.y)**2<130*130)o.fuse=.12;if(z.kind1&&!far(z,140))heal(.35)};
const GROUND={
  spore(z,dt){if(z.fuse!==undefined){if((z.fuse-=dt)<=0)bloom(z);return}if(G.t-z.b>.4)near(z.x,z.y,z.r,()=>{z.fuse=.05;return false})},
  post(z,dt){if(z.tick<=0){z.tick=.3;if(z.cold)near(z.x,z.y,92*z.size,e=>slowed(e,.5));
      if(z.wire){const l=G.zones.filter(o=>o.arm==='post'&&o.t>0),o=l[l.indexOf(z)+1];if(o){const a=Math.atan2(o.y-z.y,o.x-z.x),L=Math.hypot(o.x-z.x,o.y-z.y);if(L<620){ray(z.x,z.y-44,a,L,9,hue('post')[0],.32);along(z.x,z.y,a,L,16,e=>hurt(e,z.dmg*.9,z.src,0,0,20))}}}}
    if((z.sh-=dt)<=0){const e=nearTo(z.x,z.y,z.R);z.sh=e?.36:.12;if(e){const y=z.y-50,a=Math.atan2(e.y-y,e.x-z.x);sfx('mote',.09,z.x);sling('mote',z.src,{x:z.x,y,vx:Math.cos(a)*480,vy:Math.sin(a)*480,r:8*Math.sqrt(z.size),dmg:z.dmg,p:z.p,t:.75,pow:50})}}
    if(z.t<=0&&z.burst)pop(z.x,z.y,70*z.size,z.dmg*3,z.src,hue(z.src),160)},
  grave(z){if(z.tick>0)return;z.tick=.3;const l=[];let b=null;near(z.x,z.y,z.r,e=>{if(G.t-(e.gv??-9)<.28)return;e.gv=G.t;l.push(e);if(!b||e.hp>b.hp)b=e});for(const e of l){stun(e,.38);hurt(e,z.dmg*(z.top&&e===b?3:1),z.src,0,0,0);if(z.rise&&e.dead)ghost(e.x,e.y,z.dmg*1.6,z.src)}},
  tower(z,dt){z.a+=1.35*dt;if(z.tick>0)return;z.tick=.12;for(const o of[0,Math.PI]){ray(z.x,z.y-78,z.a+o,z.L,z.W*1.5,hue(z.src)[0],.15);along(z.x,z.y,z.a+o,z.L,z.W,(e,c,q)=>{e.mk=G.t+2;hurt(e,z.dmg,z.src,c,q,30)})}near(z.x,z.y,74,(e,dx,dy)=>{if(e.boss)return;const l=Math.hypot(dx,dy)||1;e.kx+=dx/l*70*(e.heavy??1);e.ky+=dy/l*70*(e.heavy??1)})},
  pit(z,dt){tow(z.x,z.y,z.r*2.1,240*dt);if(z.tick<=0){z.tick=.25;near(z.x,z.y,z.r,e=>{stun(e,.3);hurt(e,z.dmg,z.src,0,0,0);if(e.dead)ghost(e.x,e.y,z.dmg*2,z.src)})}if(z.t<=0)pop(z.x,z.y,z.r*1.15,z.dmg*4.5,z.src,hue(z.src),240)}
};

// Two tools at level six become one. What was hammered into them stays, and one place on the belt is free again.
function joinCard(f){const d=WEAPONS[f];return{t:'f',id:f,ic:f+'*',name:d.name,desc:d.desc,tag:'Joined',g:GRADE[6],evo:1,wt:2.5,ends:lostBy(f),mix:joinText(f)}}
function joinText(f){const d=WEAPONS[f],[a,b]=d.from,now=id=>G?G.weps.find(w=>w.id===id)?.lv||0:0,part=id=>`<img src="${ICS[id]}" alt=""><span class="${now(id)>5?'ok':''}">${WEAPONS[id].name} at level six${now(id)>5?' (done)':now(id)?` (now ${now(id)})`:''}</span>`;return`<small class="mix">${part(a)}<i>+</i>${part(b)}<i>=</i><b>${d.name}</b></small>`}
function fuse(f){const two=WEAPONS[f].from.map(id=>G.weps.find(w=>w.id===id));if(two.some(w=>!w))return;const plus=Math.min(MORE-1,two.filter(w=>w.evo).length+Math.floor(((two[0].plus||0)+(two[1].plus||0))/2));
  G.weps=G.weps.filter(w=>!two.includes(w));G.weps.push({id:f,lv:6,evo:true,plus,cd:.3,mods:settle(f,addMods(two[0].mods||{},two[1].mods||{}))});G.S={};tell({t:'join',id:f});sfx('evolve');shout(WEAPONS[f].name);G.fx.push({k:'rise',t:.55,m:.55});burst(G.x,G.y,26,'#ffdf94',230)}
