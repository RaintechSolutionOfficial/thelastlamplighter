/* ---------- creatures ---------- */
const HARD={lin:.34,sq:.11,hp:.023,spd:.021,dmg:.075,late:.012,first:2200,second:13500,last:150000,mini:1,endHp:1.2,endDmg:1.1,endBoss:1.22,veryHp:1.15,veryDmg:1.2,verySpd:1.1,minHp:1.07};
const hpScale=t=>1+t/60*HARD.lin+(t/60)**2*HARD.sq+(t/60)**3*HARD.hp;
const harsh=v=>1+(v-1)*Math.min(1,G.t/300); // a place shows its full strength after five minutes
const grim=()=>DIFFICULTY[save.set.difficulty]||DIFFICULTY.normal;
const WINGS={};for(const k in FOES)if(FOES[k].wings)WINGS[k]=1; // these go over and through everything
const BOSS_KINDS=Object.keys(FOES).filter(k=>FOES[k].cls==='boss'); // every boss, for the endless night
function foe(kind,x,y,o={}){const d=FOES[kind],el=o.elite,end=G.endless,tier=end?Math.floor(Math.max(0,G.t-(G.endlessAt||G.t))/60):0,bt=end?(G.endlessBaseT||600)/60:G.t/60,minF=end?1:HARD.minHp**Math.floor(G.t/60),vb=d.boss&&!d.mini&&G.arena?.type==='very'?1:0; // the Very Boss is the one that brings its own ring
  const k=d.boss?(end?HARD.endBoss**tier:(1+Math.max(0,G.t-600)/200))*(vb?HARD.veryHp:1):hpScale(bt*60)*(end?HARD.endHp**tier:1),g=grim();
  const e={kind,x,y,hp:(o.hp||d.hp)*k*harsh(P.hp)*g.hp*(el?14:1)*minF,r:d.r*(el?1.7:1),spd:d.spd*(el?.9:rnd(1.12,.9))*(1+Math.min(15,bt)*HARD.spd)*(end?Math.min(1.3,1+.02*tier):1)*(vb?HARD.verySpd:1),dmg:d.dmg*harsh(P.dmg)*g.dmg*(el?1.6:1)*(1+bt*HARD.dmg+bt*bt*HARD.late)*(end?HARD.endDmg**tier:1)*(vb?HARD.veryDmg:1),xp:el?d.xp*12:d.xp,heavy:el?.15:d.heavy,boss:d.boss||d.mini,mini:d.mini,very:vb,tier,elite:el,
    kx:0,ky:0,fl:0,slow:0,ph:rnd(9),cd:rnd(3,1),shoot:d.shoot,lunge:d.lunge,fuse:d.fuse,lit:0,gs:1,way:0,wx:0,wy:0,steps:0,vx:o.vx,vy:o.vy,flyT:o.vx!==undefined?9+Math.hypot(VW,VH)/2*(1-1/WIDE)/(Math.hypot(o.vx,o.vy)||1):0,wild:!!(vb||P.tier),bag:null,bagPhase:-1,nextMove:null,lastAt:0,lastMove:'',hitAt:0,act:0,id:G.born=(G.born|0)+1,bite:0,atk:0,dg:rnd(1.5),guard:0,rise:o.rise||0,riseM:o.rise||0};
  e.max=e.hp;e.at=G.t;if(el){e.trait=o.trait||pick(Object.keys(TRAITS));if(e.trait==='swift')e.spd*=1.5}G.foes.push(e);return e}
const edge=(a=rnd(TAU))=>{const R=Math.hypot(VW,VH)/2+50;return[G.x+Math.cos(a)*R,G.y+Math.sin(a)*R]};
const oneOf=wave=>{let s=0;for(const k in wave)s+=wave[k];s*=Math.random();for(const k in wave)if((s-=wave[k])<0)return k};
const waveNow=()=>P.waves[Math.min(G.t/60|0,P.waves.length-1)];
function director(dt){
  const m=G.t/60,wave=waveNow(),cap=Math.min(300,(16+m*22)*(G.boss?.55:1)*Math.min(WIDE,1.25)),n=G.foes.length;
  if(G.endless){const tier=Math.floor(Math.max(0,G.t-(G.endlessAt||G.t))/60);if(tier>(G.endlessTier||0)){G.endlessTier=tier;toast(`The night deepens — endless minute ${tier+1}`,true);say('They grow stronger.');sfx('boss')}}
  if(G.t>=585&&P.bosses[2]&&G.bossN===2&&!G.veryWarned){G.veryWarned=1;toast('The Very Boss is coming. A ring of fire will close around you.',true);sfx('boss')}
  G.spawn+=dt*(1.6+m*.85)*(n<cap*.5?2.6:1)*(G.boss?.5:1)*(G.moonlit>0?1.6:1);
  while(G.spawn>=1){G.spawn--;if(G.foes.length>=cap)continue;const k=oneOf(wave);if(k==='singer'&&G.foes.filter(e=>e.kind==='singer').length>3)continue;foe(k,...edge())}
  // a band that walks together and comes apart when it gets near
  if(G.t>G.bandAt&&G.foes.length<cap*1.2){G.bandAt=G.t+rnd(34,24);band(oneOf(wave),7+m*1.1|0)}
  if(G.t>G.elite){G.elite+=55;const e=foe(oneOf(wave),...edge(),{elite:true});toast(`A ${TRAITS[e.trait].name.toLowerCase()} ${FOES[e.kind].name.toLowerCase()} is coming`)}
  if(G.t>G.swarm&&G.foes.length<300){G.swarm+=38;const a=rnd(TAU),[x,y]=edge(a);for(let i=0;i<14+m*2;i++)foe('bat',x+rnd(90,-90),y+rnd(90,-90),{vx:-Math.cos(a)*175,vy:-Math.sin(a)*175})}
  if(G.t>G.ringAt&&G.foes.length<280){G.ringAt+=175;toast('They close in');for(let i=0;i<34;i++){const a=i/34*TAU,R=Math.max(VW,VH)*.5/WIDE;foe(P.ring,G.x+Math.cos(a)*R,G.y+Math.sin(a)*R,WIDE>1?{rise:.8}:{})}}
  if(G.won&&!G.winShown)return; // nobody else arrives between the win and the victory screen
  if(G.t>G.miniAt&&!G.boss&&!G.rite){G.miniAt+=210;const k=MINI_AT[G.map],a=rnd(TAU);summon(k,G.x+Math.cos(a)*190,G.y+Math.sin(a)*150,'mini')}
  const b=P.bosses[G.bossN];
  if(!G.boss&&!G.rite&&(b?G.t>=b[0]:G.t>=720+(G.bossN-3)*120)){const k=b?b[1]:pick(BOSS_KINDS),hp=b&&[HARD.first,HARD.second,HARD.last][G.bossN],very=G.bossN===2;G.bossN++;if(very){G.arena={key:'very',x:G.x,y:G.y+8,r:430,t:0,type:'very'};summon(k,G.x,G.y-120,'boss',hp)}else summon(k,G.x,G.y-170,'boss',hp)}}
function band(kind,n){if(!kind)return;const a=rnd(TAU),[x,y]=edge(a),lead=foe(kind,x,y);for(let i=1;i<n;i++){const row=Math.ceil((Math.sqrt(8*i+1)-1)/2),k=i-row*(row-1)/2-1-(row-1)/2,b=row*30,c=k*32;foe(kind,x+Math.cos(a)*b-Math.sin(a)*c,y+Math.sin(a)*b+Math.cos(a)*c).lead=lead}}
const spit=(e,a,v,dmg=e.dmg*.8,r=7)=>G.bad.length<260&&G.bad.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,dmg,t:5*WIDE});

/* ---- how each kind moves: every mind sets UX, UY, the step it would like to take (1 is its own pace) ---- */
let UX=0,UY=0;
const go=(x,y,k=1)=>{const l=Math.hypot(x,y)||1;UX=x/l*k;UY=y/l*k};
// Notices a shot that is about to hit, and steps out of its way.
function dodge(e,dt,wait){if((e.dg-=dt)>0||G.shots.length>120)return;e.dg=.12;for(const s of G.shots){const dx=e.x-s.x,dy=e.y-s.y;if(dx*dx+dy*dy>5200||!s.vx)continue;const c=dx*s.vy-dy*s.vx;if(dx*s.vx+dy*s.vy<=0||Math.abs(c)>(e.r+14)*Math.hypot(s.vx,s.vy))continue;const l=Math.hypot(s.vx,s.vy),q=c>0?1:-1;e.kx+=s.vy/l*q*420;e.ky+=-s.vx/l*q*420;e.dg=wait;e.sq=-.16;puff(e.x,e.y+e.r,2,'#8f9cbf');return}}
const MIND={
  moth(e,dt,dx,dy,d){const s=Math.sin(e.ph*3.4)*.85;UX+=-dy/d*s;UY+=dx/d*s;if(d<120&&(e.cd-=dt)<0){e.cd=rnd(3.2,2);e.atk=.3;e.kx+=dx/d*330;e.ky+=dy/d*330}},
  mud(e){const k=.35+1.5*Math.max(0,Math.sin(e.ph*4.2));UX*=k;UY*=k},
  rat(e,dt,dx,dy,d){if(e.hurtT>0){go(-dx,-dy,1.3);return}if(d>85){const s=(e.id&1?1:-1)*Math.min(1.1,.35+(e.id%5)*.18);go(dx-dy*s,dy+dx*s,1.06)}else UX*=1.15,UY*=1.15},
  // Hollows take places in a ring round the player. When the ring is full enough, or they have waited, they close.
  hollow(e,dt,dx,dy,d){if(d>330)return;const wait=(G.t*.33+e.id*.13)%1;if(wait<.55&&d<215){const a=(e.id*2.399)%TAU+G.t*.12,x=G.x+Math.cos(a)*165-e.x,y=G.y+Math.sin(a)*150-e.y;if(Math.hypot(x,y)<16){UX=UY=0}else go(x,y,1.05)}},
  beetle(e,dt,dx,dy,d){if(e.act===1){UX=UY=0;if((e.cd-=dt)<0){e.act=2;e.cd=.65;e.atk=.65;sfx('dash',.2,e.x)}return}if(e.act===2){go(Math.cos(e.aim),Math.sin(e.aim),7.4);if(Math.random()<.4)puff(e.x,e.y+e.r,1);if((e.cd-=dt)<0){e.act=0;e.cd=rnd(5,3)}return}if(d<230&&d>60&&(e.cd-=dt)<0){e.act=1;e.cd=.6;e.aim=Math.atan2(dy,dx);e.sq=-.3}},
  toad(e,dt,dx,dy,d){if(d<FOES.toad.reach){const s=e.id&1?1:-1;if(d<165)go(-dx,-dy,.6);else go(-dy*s,dx*s,.45)}},
  stump(e,dt,dx,dy,d){if(e.act===1){UX=UY=0;if((e.cd-=dt)<0){e.act=0;e.cd=rnd(4,2.6);e.sq=.13}return}if(d<92&&(e.cd-=dt)<0){e.act=1;e.cd=.8;e.sq=-.4;mark(e.x,e.y+e.r*.5,80,.8,e.dmg,{own:e,pal:['#8a5b3c','#c98d52'],s:'land'})}},
  hound(e,dt,dx,dy,d){dodge(e,dt,2.2);if(d<215&&d>90){const s=e.id&1?1:-1;go(-dy*s+dx*.12*(d>170?1:-1),dx*s+dy*.12*(d>170?1:-1),1.12)}},
  candle(e,dt,dx,dy,d){if(d<210){UX*=1.6;UY*=1.6}},
  singer(e,dt,dx,dy,d){if(e.act===1){UX=UY=0;if((e.cd-=dt)<0){e.act=0;e.cd=rnd(8.5,6.5);const k=P.ring==='hollow'?'mud':P.ring;for(let i=0;i<3+(G.t>420?1:0);i++){const a=i/3*TAU+e.ph;if(G.foes.length<300)foe(k,e.x+Math.cos(a)*44,e.y+Math.sin(a)*36,{rise:.8})}sfx('ward',.3,e.x)}return}
    if(d<240)go(-dx,-dy,.95);else if(d<340){const s=e.id&1?1:-1;go(-dy*s,dx*s,.5)}if(d<420&&(e.cd-=dt)<0){e.act=1;e.cd=1.15;e.atk=1.15;G.fx.push({k:'sigil',x:e.x,y:e.y+10,r:54,t:1.9,m:1.9,col:'#e08cff'});sfx('rite',2,e.x)}},
  mourner(e,dt,dx,dy,d){e.guard=d>190?.1:0;const s=Math.sin(e.ph*1.3)*.4;UX+=-dy/d*s;UY+=dx/d*s;if(d<150&&(e.cd-=dt)<0){e.cd=rnd(6,4.5);e.atk=.5;G.fx.push({k:'ring',x:e.x,y:e.y,r:150,t:.5,m:.5,col:'#6fc8f0'});sfx('hollow',.2,e.x);if(!(G.inv>0)){G.hold=1.3;toast('Her wail holds you')}}},
  shade(e,dt,dx,dy,d){dodge(e,dt,1.3);if(d>150&&d<400&&(e.cd-=dt)<0&&!(e.rise>0)){e.cd=rnd(6,4);burst(e.x,e.y,9,'#7a5cb8',150);const a=Math.atan2(G.my||dy,G.mx||dx)+Math.PI+rnd(.7,-.7);e.x=G.x+Math.cos(a)*105;e.y=G.y+Math.sin(a)*95;e.rise=e.riseM=.55;sfx('spit',.2,e.x)}},
  orrery(e,dt,dx,dy,d){const s=e.id&1?1:-1,k=(d-215)/130;go(-dy*s+dx*k,dx*s+dy*k,1)},
  cinderimp(e,dt,dx,dy,d){const s=Math.sin(e.ph*5.2)*1.1;UX+=-dy/d*s;UY+=dx/d*s;if(d<110&&(e.cd-=dt)<0){e.cd=rnd(2.4,1.4);e.atk=.25;e.kx+=dx/d*260;e.ky+=dy/d*260}},
  rimebat(e,dt,dx,dy,d){const s=(e.id&1?1:-1)*(.5+Math.sin(e.ph*3.1)*.5);go(dx-dy*s,dy+dx*s,1.08)},
  duskbat(e,dt,dx,dy,d){const s=(e.id&1?1:-1)*(.45+Math.sin(e.ph*2.8)*.45);go(dx-dy*s,dy+dx*s,1.05)},
  ashfang(e,dt,dx,dy,d){if(e.hurtT>0){go(-dx,-dy,1.35);return}if(d>80){const s=(e.id&1?1:-1)*Math.min(1,.3+(e.id%5)*.16);go(dx-dy*s,dy+dx*s,1.12)}else{UX*=1.25;UY*=1.25}},
  goblin(e,dt,dx,dy,d){if(e.hurtT>0){go(-dx,-dy,1.45);return}const zig=Math.sin(e.ph*7+e.id)*.75;if(d>90)go(dx-dy*zig,dy+dx*zig,1.15);else{go(dx+dy*zig*.6,dy-dx*zig*.6,1.35)}},
  reedling(e){const k=.4+1.2*Math.max(0,Math.sin(e.ph*3.6));UX*=k;UY*=k},
  frostling(e){const k=.3+1.1*Math.max(0,Math.sin(e.ph*3.1));UX*=k;UY*=k},
  zombie(e,dt,dx,dy,d){const k=.35+1.4*Math.max(0,Math.sin(e.ph*2.6));const s=Math.sin(e.ph*1.4+e.id)*.18;go(dx-dy*s,dy+dx*s,k);if(d<70&&(e.cd-=dt)<0){e.cd=rnd(3.2,2.2);e.kx+=dx/d*180;e.ky+=dy/d*180;e.atk=.25}},
  thornling(e,dt,dx,dy,d){const k=.7+.35*Math.max(0,Math.sin(e.ph*1.8));UX*=k;UY*=k;if(d<95&&(e.cd-=dt)<0){e.cd=rnd(4.5,3);e.sq=-.35;mark(e.x,e.y+e.r*.5,74,.75,e.dmg*.8,{own:e,pal:['#6b8a4a','#a8d46a'],s:'land'})}},
  troll(e,dt,dx,dy,d){const k=.75+.25*Math.max(0,Math.sin(e.ph*1.5));UX*=k;UY*=k;if(d<110&&(e.cd-=dt)<0){e.cd=rnd(5,3.6);e.sq=-.45;e.atk=.5;mark(e.x,e.y+e.r*.5,96,.9,e.dmg,{own:e,pal:['#6b7a5a','#b8c89a'],s:'land'})}},
  sparkimp(e,dt,dx,dy,d){const s=Math.sin(e.ph*9+e.id)*.9;go(dx-dy*s,dy+dx*s,1.1)},
  graveimp(e,dt,dx,dy,d){if(d>320)return;const wait=(G.t*.35+e.id*.17)%1;if(wait<.5&&d<200){const a=(e.id*2.399)%TAU+G.t*.14,x=G.x+Math.cos(a)*145-e.x,y=G.y+Math.sin(a)*135-e.y;if(Math.hypot(x,y)<16){UX=UY=0}else go(x,y,1.08)}else{const s=Math.sin(e.ph*2.2)*.2;go(dx-dy*s,dy+dx*s,1)}},
  mirefrog(e,dt,dx,dy,d){if(d<FOES.mirefrog.reach){const s=e.id&1?1:-1;if(d<170)go(-dx,-dy,.65);else go(-dy*s,dx*s,.5)}if(d<260&&(e.cd-=dt)<0){e.cd=rnd(3.8,2.6);e.kx+=-dx/d*120;e.ky+=-dy/d*120}},
  brambletoad(e,dt,dx,dy,d){if(d<FOES.brambletoad.reach){const s=e.id&1?1:-1;if(d<180)go(-dx,-dy,.6);else go(-dy*s,dx*s,.5)}},
  frostspitter(e,dt,dx,dy,d){if(d<FOES.frostspitter.reach){const s=e.id&1?1:-1;if(d<160)go(-dx,-dy,.6);else go(-dy*s,dx*s,.55)}},
  ashspitter(e,dt,dx,dy,d){if(d<FOES.ashspitter.reach){const s=e.id&1?1:-1;if(d<150)go(-dx,-dy,.55);else go(-dy*s,dx*s,.6)}},
  gloomspitter(e,dt,dx,dy,d){dodge(e,dt,1.4);const s=e.id&1?1:-1,k=(d-230)/140;go(-dy*s+dx*k,dx*s+dy*k,1)},
  starspitter(e,dt,dx,dy,d){const s=e.id&1?1:-1,k=(d-250)/140;go(-dy*s+dx*k,dx*s+dy*k,1);if(d<120)go(-dx,-dy,.35)},
  skarcher(e,dt,dx,dy,d){dodge(e,dt,1.8);const s=e.id&1?1:-1;if(d<190)go(-dx+(-dy*s)*.5,-dy+(dx*s)*.5,.85);else if(d<300)go(-dy*s,dx*s,.7);else go(dx-dy*s*.25,dy+dx*s*.25,1)},
  mage(e,dt,dx,dy,d){const s=e.id&1?1:-1;if(d<220)go(-dx-dy*s*.4,-dy+dx*s*.4,.75);else if(d<340)go(-dy*s+dx*.15,dx*s+dy*.15,.6);else go(dx-dy*s*.2,dy+dx*s*.2,1);if(d<360&&(e.cd-=dt)<0&&Math.random()<.02){e.cd=rnd(5,3.5);const b=Math.atan2(dy,dx)+Math.PI+rnd(1.2,-1.2);e.kx+=Math.cos(b)*220;e.ky+=Math.sin(b)*220}},
  wyvern(e,dt,dx,dy,d){const s=Math.sin(e.ph*2.8)*.9;UX+=-dy/d*s;UY+=dx/d*s;if(d<160&&(e.cd-=dt)<0){e.cd=rnd(3.4,2.2);e.atk=.35;e.kx+=dx/d*520;e.ky+=dy/d*520;sfx('leap',.15,e.x)}}
};
// One creature's step towards the player, once it has noticed them.
function heed(e,dt,dx,dy,d){UX=dx/d;UY=dy/d;if(e.stun>0)return;
  if(e.lead){if(e.lead.dead||d<250)e.lead=0;else{const k=.96;UX*=k;UY*=k;return}}
  const D=FOES[e.kind];if(d<=D.see*(e.elite?1.3:1)){const m=MIND[e.kind];if(m)m(e,dt,dx,dy,d);else{const s=Math.sin(e.ph*2.4+e.id*.7)*.32;UX+=-dy/d*s;UY+=dx/d*s}}}

/* ---- the marked ground, beams and slow patches that large ones use ---- */
// A circle that fills up, then goes off. `own` is who made it: if they fall first, nothing happens.
function mark(x,y,r,t,dmg,o={}){G.fx.push({k:'mark',x,y,r,t,m:t,col:o.col});after(t,()=>{if(o.own?.dead)return;blast(x,y,r*.8,o.pal||['#ff7a4d','#ffdf94']);sfx(o.s||'boom',.06,x);crush(x,y,r*.5);o.then?.(x,y);if(Math.hypot(G.x-x,G.y+8-y)<r)strike(dmg)})}
const inLane=(x,y,a,len,w)=>{const dx=G.x-x,dy=G.y-y,t=dx*Math.cos(a)+dy*Math.sin(a);return t>0&&t<len&&Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<w+8};
function lane(x,y,a,len,w,t,dmg,o={}){G.fx.push({k:'lane',x,y,a,len,w,t,m:t,col:o.col||'#ff6258'});if(!o.quiet)after(t,()=>{if(o.own?.dead)return;ray(x,y,a,len,w*2,o.col||'#ff6258',.3);sfx('beam',.08,x);if(inLane(x,y,a,len,w))strike(dmg)})}
const mire=(x,y,r,t)=>G.mires.push({x,y,r,t,m:t});
const kin={queen:['moth',5],king:['toad',2],warden:['hollow',6],astrarch:['orrery',2],snuffer:['hollow',6],chorister:['singer',2],cinder:['candle',3],drowned:['hollow',4],harrower:['bat',6],gloam:['shade',4],widow:['moth',5],crier:['rat',7],stag:['stump',2],digger:['hollow',5],bear:['hound',3],abbot:['candle',3],sentry:['orrery',2]};
// Every move sets how long the boss rests afterwards, or `e.act` when it goes on for a while.
const MOVE={
  ring(e,a,p){e.cd=2.2-p*.25;e.sq=-.25;sfx('spit',.05,e.x);const n=12+p*4;for(let i=0;i<n;i++)spit(e,a+i/n*TAU,138+p*10)},
  fan(e,a,p){e.cd=2.3;for(let j=0;j<2+(p>1);j++)after(j*.34,()=>{if(e.dead)return;e.sq=-.2;sfx('spit',.05,e.x);const b=Math.atan2(G.y-e.y,G.x-e.x),n=5+p;for(let i=0;i<n;i++)spit(e,b+(i-(n-1)/2)*.2,205)})},
  spiral(e){e.act='spiral';e.cd=2.4;e.sub=0},
  brood(e,a,p){e.cd=1.9;e.sq=-.3;const[k,n]=kin[e.kind];if(G.foes.length>260)return;G.fx.push({k:'sigil',x:e.x,y:e.y+e.r*.5,r:e.r*1.9,t:1.3,m:1.3,col:'#ff8f6a'});for(let i=0;i<n+p;i++){const b=i/(n+p)*TAU,far=k==='hollow',x=far?G.x+Math.cos(b)*190:e.x+Math.cos(b)*80,y=far?G.y+Math.sin(b)*170:e.y+Math.sin(b)*64;foe(k,x,y,{rise:.9})}sfx('ward',.1,e.x)},
  charge(e,a){e.act='aim';e.cd=.75;e.aim=a;lane(e.x,e.y,a,430,e.r*.8,.75,0,{quiet:1})},
  leap(e){e.act='crouch';e.cd=.75;e.tx=G.x;e.ty=G.y;G.fx.push({k:'mark',x:e.tx,y:e.ty,r:e.mini?74:95,t:1.35,m:1.35})},
  slam(e,a,p){e.cd=2.4;e.sq=-.4;mark(e.x,e.y+e.r*.4,e.r+82,.85,e.dmg,{own:e,s:'land',then:(x,y)=>{G.shake=.35;for(let i=0;i<14+p*4;i++)spit({x,y,dmg:e.dmg},i/(14+p*4)*TAU,160)}})},
  marks(e,a,p){e.cd=2.6;const n=4+p*2;for(let i=0;i<n;i++)after(i*.16,()=>{if(!e.dead)mark(G.x+(i?rnd(150,-150):0)+G.mx*40,G.y+(i?rnd(120,-120):0)+G.my*40,46,.95,e.dmg,{own:e,pal:MARKS[e.kind]})})},
  lanes(e,a,p){e.cd=2.4;const n=3+p;for(let i=0;i<n;i++)lane(e.x,e.y,a+(i-(n-1)/2)*.36,620,15,.95+i*.07,e.dmg,{own:e,col:e.kind==='warden'?'#7dffd8':'#ffcf5c'})},
  cross(e,a){e.act='cross';e.cd=3;e.sub=.8;e.aim=a+Math.PI/4;e.turnDir=pick([-1,1])},
  web(e){e.cd=2;e.sq=-.25;sfx('spit',.05,e.x);for(let i=0;i<4;i++){const b=rnd(TAU),r=i?rnd(170,60):0;mire(G.x+Math.cos(b)*r,G.y+Math.sin(b)*r,54,7)}},
  burrow(e){e.act='down';e.cd=1.5;e.rise=1.5;e.riseM=0;puff(e.x,e.y+e.r*.6,14,'#6b5a45');burst(e.x,e.y+e.r*.5,16,'#6b5a45',220,500);sfx('crash',.05,e.x)},
  blink(e){e.cd=.8;burst(e.x,e.y,22,'#b48cf0',240);G.fx.push({k:'ring',x:e.x,y:e.y,r:80,t:.35,m:.35,col:'#b48cf0'});const b=rnd(TAU);e.x=G.x+Math.cos(b)*215;e.y=G.y+Math.sin(b)*180;e.rise=e.riseM=.5;sfx('snuff',.3,e.x)},
  pull(e){e.act='pull';e.cd=1.9;G.fx.push({k:'mark',x:e.x,y:e.y,r:165,t:1.9,m:1.9,col:'#b48cf0'});sfx('snuff',.3,e.x)},
  toll(e,a,p){e.cd=3;for(let j=0;j<2+(p>1);j++)after(j*.75,()=>{if(e.dead)return;sfx('bell',.1,e.x);e.sq=-.2;const n=30,hole=rnd(TAU);for(let i=0;i<n;i++){const b=i/n*TAU;if(Math.abs(((b-hole+Math.PI*3)%TAU)-Math.PI)>.52)spit(e,b,122)}})},
  graves(e,a,p){e.cd=2.8;for(let i=0;i<9;i++){const b=i/9*TAU;mark(G.x+Math.cos(b)*128,G.y+Math.sin(b)*112,44,.75+i*.05,e.dmg,{own:e,pal:['#8f9c9c','#7dffd8'],s:'land'})}after(.7,()=>{if(!e.dead)mark(G.x,G.y,52,.85,e.dmg,{own:e,pal:['#8f9c9c','#7dffd8'],s:'land'})})},
  dark(e){e.act='dark';e.cd=.9;G.snuff=5;toast('Your light gutters');sfx('snuff')},
  swarm(e,a,p){e.cd=2.4;e.sq=-.25;sfx('spit',.05,e.x);for(let i=0;i<5+p*2;i++){if(G.foes.length>280)break;const b=a+(i/(5+p*2)-.5)*1.1;foe('moth',e.x+Math.cos(b)*50,e.y+Math.sin(b)*40,{vx:Math.cos(b)*190,vy:Math.sin(b)*190})}},
  tongue(e,a,p){e.cd=2.6;e.sq=-.3;lane(e.x,e.y,a,390,e.r*.75,.6,e.dmg,{own:e,col:'#ff6258'});after(.62,()=>{if(e.dead)return;for(let j=0;j<2+(p>1);j++)after(j*.3,()=>{if(e.dead)return;const b=Math.atan2(G.y-e.y,G.x-e.x);for(let i=0;i<3+p;i++)spit(e,b+(i-(2+p)/2)*.18,205)})})},
  stones(e,a,p){e.cd=2.8;const n=5+p;for(let i=0;i<n;i++){const b=i/n*TAU;mark(G.x+Math.cos(b)*120,G.y+Math.sin(b)*100,50,.95+i*.06,e.dmg,{own:e,pal:['#8f9c9c','#7dffd8'],s:'land'})}after(.8,()=>{if(!e.dead)mark(G.x,G.y,54,1,e.dmg,{own:e,pal:['#8f9c9c','#7dffd8'],s:'land'})})},
  orbit(e,a,p){e.cd=3;const n=8;for(let i=0;i<n;i++){const b=i/n*TAU;mark(G.x+Math.cos(b)*150,G.y+Math.sin(b)*125,52,1.05,e.dmg,{own:e,pal:MARKS.astrarch})}},
  vortex(e,a,p){e.act='pull';e.cd=2.1;G.fx.push({k:'mark',x:e.x,y:e.y,r:165,t:2.1,m:2.1,col:'#b48cf0'});sfx('snuff',.3,e.x);e.spin=(e.spin||0)+1;for(let j=0;j<3;j++)after(.4+j*.45,()=>{if(e.dead)return;e.spin+=.5;for(let i=0;i<3;i++)spit(e,e.spin+i/3*TAU,165)})},
  dust(e,a,p){e.cd=2.6;e.sq=-.25;sfx('spit',.05,e.x);const n=8+p*3;for(let j=0;j<2+(p>1);j++)after(j*.34,()=>{if(e.dead)return;const b=a+j*.7+e.id*.3;for(let i=0;i<n;i++)spit(e,b+i/n*TAU,92,e.dmg*.55,13)})},
  croak(e,a,p){e.cd=2.7;e.sq=-.4;sfx('boss',.3,e.x);G.shake=.3;G.fx.push({k:'ring',x:e.x,y:e.y,r:e.r+66,t:.45,m:.45,col:'#8fc46a'});const d=Math.hypot(G.x-e.x,G.y-e.y)||1;if(d<220)G.kick=[(G.x-e.x)/d*520,(G.y-e.y)/d*520];after(.42,()=>{if(e.dead)return;const n=9+p*3;for(let i=0;i<n;i++)spit(e,a+i/n*TAU,150+p*12,e.dmg*.7)})},
  nova(e,a,p){e.cd=2.8;const n=10+p*3;for(let j=0;j<2+(p>1);j++)after(j*.4,()=>{if(e.dead)return;e.sq=-.3;sfx('spit',.08,e.x);for(let i=0;i<n;i++)spit(e,j*.27+i/n*TAU,140+j*20,e.dmg*.7)})},
  chorus(e,a,p){e.cd=3.3;e.sq=-.3;sfx('ward',.1,e.x);G.fx.push({k:'sigil',x:e.x,y:e.y+e.r*.5,r:e.r*1.9,t:1.3,m:1.3,col:'#7df0de'});for(let i=0;i<2+p;i++)if(G.foes.length<260){const b=i/(2+p)*TAU;foe('singer',e.x+Math.cos(b)*90,e.y+Math.sin(b)*70,{rise:.9})}},
  blaze(e,a,p){e.cd=3;e.sq=-.25;const n=2+p;for(let j=0;j<n;j++)after(j*.24,()=>{if(e.dead)return;const b=rnd(TAU),d=j?rnd(155,55):0,x=G.x+Math.cos(b)*d,y=G.y+Math.sin(b)*d*.8;mark(x,y,52,.8,e.dmg*.8,{own:e,pal:['#ff7a4d','#ffdf94'],then:()=>{if(!e.dead)fire(x,y,46*G.area,e.dmg*.12,2.2,'cinder')}})})},
  tide(e,a,p){e.cd=3;e.sq=-.25;const n=2+p;for(let i=0;i<n;i++)after(i*.2,()=>{if(e.dead)return;const b=rnd(TAU),R=300,x=G.x+Math.cos(b)*R,y=G.y+Math.sin(b)*R*.8;lane(x,y,b+Math.PI,540,15,1,e.dmg*.8,{own:e,col:'#6fc8f0'})})},
  muster(e,a,p){e.cd=2.5;e.sq=-.25;sfx('spit',.05,e.x);for(let i=0;i<4+p*2;i++){if(G.foes.length>280)break;const b=a+(i/(4+p*2)-.5)*1.5,v=170+p*24;foe('bat',e.x+Math.cos(b)*58,e.y+Math.sin(b)*48,{vx:Math.cos(b)*v,vy:Math.sin(b)*v})}},
  bog(e,a,p){e.cd=2.8;e.sq=-.3;sfx('snuff',.2,e.x);const n=3+p*2;for(let i=0;i<n;i++){const b=i/n*TAU+(e.id%7)*.5,d=i?rnd(175,70):15;mire(G.x+Math.cos(b)*d,G.y+Math.sin(b)*d*.8,58,5)}const q=8+p*3;for(let i=0;i<q;i++)spit(e,i/q*TAU+rnd(.5),118,e.dmg*.6)},
  barrage(e,a,p){e.cd=2.9-p*.2;e.sq=-.3;sfx('ward',.2,e.x);const px=G.x+(G.vx||0)*.55,py=G.y+(G.vy||0)*.55;for(let i=0;i<5+p*2;i++){const b=i/(5+p*2)*TAU+rnd(.6,-.6),q=i?rnd(190,60):0,x=px+Math.cos(b)*q,y=py+Math.sin(b)*q*.8;after(i*.16,()=>{if(e.dead)return;mark(x,y,50,1.15,e.dmg*.9,{own:e,pal:MARKS[e.kind]||['#ffcf5c','#ffffff'],s:'boom'})})}},
};
const MARKS={stag:['#6fae5a','#d8ffae'],abbot:['#4f8cff','#e0f4ff'],astrarch:['#ffcf5c','#ffffff'],king:['#8fc46a','#e8ffd0'],snuffer:['#7a5cb8','#ffffff'],queen:['#ffdf94','#ffe3ee'],chorister:['#bfe8f0','#ffffff'],cinder:['#ff7a4d','#ffe27a'],drowned:['#6fc8f0','#e0f8ff'],harrower:['#a86fc4','#ffdf94'],gloam:['#7a5cb8','#b8e0ff']};
// No rotation to memorise: the phase's moves are dealt from a shuffled bag, every one once a cycle and never the same twice. A wild boss (the Very Boss, or any boss of a legendary place) slips one or two strangers' moves into the bag in its later phases, and sometimes chains the next blow in quickly.
function pickMove(e,l,p){if(e.nextMove){const m=e.nextMove;e.nextMove=null;return m}
  if(!e.bag?.length||e.bagPhase!==p){e.bag=[...l];if(e.wild&&!e.mini&&p>0){const pool=Object.keys(MOVE).filter(m=>!l.includes(m));for(let i=0;i<(p>1?2:1);i++){const m=pool[rnd(pool.length)|0];if(!e.bag.includes(m))e.bag.push(m)}}for(let i=e.bag.length-1;i>0;i--){const j=rnd(i+1)|0;[e.bag[i],e.bag[j]]=[e.bag[j],e.bag[i]]}e.bagPhase=p}
  let m=e.bag.pop();if(m===e.lastMove&&e.bag.length){e.bag.unshift(m);m=e.bag.pop()}return e.lastMove=m}
const phaseOf=e=>e.mini?0:e.hp>e.max*.66?0:e.hp>e.max*.33?1:2;
function bossAct(e,dt,dx,dy,d){ // returns a speed factor
  const a=Math.atan2(dy,dx),p=phaseOf(e);
  if(p>(e.phase||0)){e.phase=p;e.act=0;e.air=0;e.cd=1.5;e.guard=1.5;e.turn=-1;e.sq=-.5;G.bad.length=0;G.shake=.45;sfx('boss');G.fx.push({k:'ring',x:e.x,y:e.y,r:240,t:.7,m:.7,col:'#ff6258'});burst(e.x,e.y,40,'#ff8f6a',360);toast(`${bossName(e.kind)}: ${p>1?'the last of it':'something changes'}`,true);say(RAGE[e.kind][p-1]);if(Math.hypot(dx,dy)<130){G.kick=[dx/d*520,dy/d*520]}e.lastAt=G.t;MOVE.brood(e,a,p);e.cd=1.5}
  if(e.guard>0)e.guard-=dt;e.cd-=dt;const angry=e.mini&&e.hp<e.max*.5?1.35:1;
  if(e.wild&&p===2&&!e.act&&e.cd>0&&G.t-(e.lastAt||0)>20){e.lastAt=G.t;MOVE.marks(e,a,p)}
  switch(e.act){
    case'spiral':e.sub-=dt;if(e.sub<0){e.sub=p>1?.09:.13;e.spin=(e.spin||0)+.42;sfx('spit',.13,e.x);for(let i=0;i<3;i++)spit(e,e.spin+i/3*TAU,165)}if(e.cd<0){e.act=0;e.cd=1.1}return .25;
    case'aim':if(e.cd<0){if(e.wild&&Math.random()<.35){MOVE.blink(e,a,p);e.cd=1.2;return 0}e.act='dash';e.cd=.75;e.atk=.75;sfx('dash',.05,e.x)}return 0;
    case'dash':e.x+=Math.cos(e.aim)*570*dt;e.y+=Math.sin(e.aim)*570*dt;crush(e.x,e.y+e.r*.5,e.r*.7);if(G.fx.length<150&&Math.random()<.35)G.fx.push({k:'ghost',kind:e.kind,x:e.x,y:e.y,flip:e.x>G.x,t:.4,m:.4});if(e.cd<0){e.act=0;e.cd=1.2;if(p||e.kind==='snuffer')for(let i=0;i<12;i++)spit(e,i/12*TAU,150)}return 0;
    case'crouch':if(e.cd<0){if(e.wild&&Math.random()<.25){e.act=0;e.cd=.9;puff(e.x,e.y+e.r,6,'#8f9cbf');sfx('dash',.2,e.x);return 0}e.act='air';e.cd=.6;e.sx=e.x;e.sy=e.y;sfx('leap',.05,e.x);puff(e.x,e.y+e.r,8)}return 0;
    case'air':{const q=clamp(1-e.cd/.6,0,1);e.x=e.sx+(e.tx-e.sx)*q;e.y=e.sy+(e.ty-e.sy)*q;e.air=Math.sin(q*Math.PI)*130;
      if(e.cd<=0){const R=e.mini?74:95;e.act=0;e.air=0;e.land=.28;e.cd=p>1?.9:p?1.4:2.2;G.shake=.5;crush(e.x,e.y+e.r*.5,R);sfx('land',.05,e.x);puff(e.x,e.y+e.r*.7,14);burst(e.x,e.y+e.r*.6,14,'#28625a',260,500);G.fx.push({k:'ring',x:e.x,y:e.y,r:R+15,t:.4,m:.4});if(Math.hypot(G.x-e.x,G.y-e.y)<R)strike(e.dmg);const n=e.mini?8:14+p*3;for(let i=0;i<n;i++)spit(e,i/n*TAU,170)}return 0}
    case'cross':e.sub-=dt;if(e.sub>0){if(!e.warned){e.warned=1;for(let i=0;i<4;i++)lane(e.x,e.y,e.aim+i*Math.PI/2,540,9,.8,0,{quiet:1,col:'#ffcf5c'})}return 0}e.warned=0;e.aim+=e.turnDir*(e.mini?.55:.75)*dt;if((e.tickT=(e.tickT||0)-dt)<=0){e.tickT=.05;for(let i=0;i<4;i++)ray(e.x,e.y,e.aim+i*Math.PI/2,540,12,'#ffcf5c',.09);sfx('beam',.35,e.x)}for(let i=0;i<4;i++)if(inLane(e.x,e.y,e.aim+i*Math.PI/2,540,7)){strike(e.dmg*.8);break}if(e.cd<0){e.act=0;e.cd=1.4}return 0;
    case'down':e.rise=Math.max(e.rise,.5);e.x+=dx/d*Math.min(d,330*dt);e.y+=dy/d*Math.min(d,330*dt);if(Math.random()<.5)puff(e.x,e.y+e.r*.6,1,'#6b5a45');if(e.cd<0){e.act='up';e.cd=1.15;G.fx.push({k:'mark',x:e.x,y:e.y,r:74,t:1.15,m:1.15})}return 0;
    case'up':e.rise=Math.max(e.rise,.05);if(e.cd<0){e.act=0;e.rise=0;e.land=.28;e.cd=1.7;blast(e.x,e.y,74,['#6b5a45','#c9b795']);sfx('land',.05,e.x);G.shake=.35;for(let i=0;i<10;i++)spit(e,i/10*TAU,150);if(d<76)strike(e.dmg)}return 0;
    case'pull':if(d>30){const k=Math.min(150,60+9000/d)*dt;G.kick=[-dx/d*k/dt,-dy/d*k/dt]}if(Math.random()<.6){const b=rnd(TAU);G.bits.push({x:e.x+Math.cos(b)*160,y:e.y+Math.sin(b)*160,vx:-Math.cos(b)*300,vy:-Math.sin(b)*300,g:0,t:.5,col:'#b48cf0'})}if(e.cd<0){e.act=0;e.cd=1.6;G.kick=0;blast(e.x,e.y,165,['#b48cf0','#ffffff']);sfx('bomb');G.shake=.5;if(d<165)strike(e.dmg*1.15)}return 0;
    case'dark':if(e.cd<0){e.act=0;e.cd=1.5;for(let i=0;i<6;i++){const b=i/6*TAU;foe('hollow',G.x+Math.cos(b)*260,G.y+Math.sin(b)*260,{rise:.5})}}return .4}
  if(e.cd<0){const l=e.mini?MINI_MOVES[e.kind]:MOVES[e.kind][p],m=pickMove(e,l,p);
    let aim=a;if(e.wild&&(m==='charge'||m==='lanes'||m==='cross'||m==='barrage'))aim=Math.atan2((G.y+(G.vy||0)*.45)-e.y,(G.x+(G.vx||0)*.45)-e.x); // lead the walk, do not chase the shadow
    MOVE[m](e,aim,p);e.cd/=angry;if(!e.act)e.cd/=1+.12*p; // shorter rests when hurt, but a warning always runs its full time
    if(e.wild&&p>0&&!e.act&&Math.random()<.25){e.nextMove=pickMove(e,l,p);e.cd=Math.min(e.cd,.7)} // chained: the next blow follows quickly
    e.atk=Math.max(e.atk||0,.4)}
  return (e.guard>0?.2:e.kind==='king'?.8:1)*(p===2?1.15:1)}

