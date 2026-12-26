/* ---------- creatures ---------- */
const HARD={lin:.34,sq:.11,hp:.023,spd:.021,dmg:.075,late:.012,first:2200,second:13500,last:150000,mini:1,endHp:1.2,endDmg:1.1,endBoss:1.22,veryHp:1.15,veryDmg:1.05,verySpd:1.1,minHp:1.07,miniHp:2,bossHp:[2,4,5],finalHp:20};
const hpScale=t=>1+t/60*HARD.lin+(t/60)**2*HARD.sq+(t/60)**3*HARD.hp;
const harsh=v=>1+(v-1)*Math.min(1,G.t/300); // a place shows its full strength after five minutes
const grim=()=>DIFFICULTY[save.set.difficulty]||DIFFICULTY.normal;
const WINGS={};for(const k in FOES)if(FOES[k].wings)WINGS[k]=1; // these go over and through everything
const BOSS_KINDS=Object.keys(FOES).filter(k=>FOES[k].cls==='boss'&&!FOES[k].final); // every boss, for the endless night. The last one comes only once
function foe(kind,x,y,o={}){const d=FOES[kind],el=o.elite,end=G.endless,tier=end?Math.floor(Math.max(0,G.t-(G.endlessAt||G.t))/60):0,bt=end?(G.endlessBaseT||600)/60:G.t/60,minF=end?1:HARD.minHp**Math.floor(G.t/60),vb=d.boss&&!d.mini&&G.arena?.type==='very'?1:0; // the Very Boss is the one that brings its own ring
  const bm=d.mini?HARD.miniHp:d.final?HARD.finalHp:d.boss?(HARD.bossHp[Math.min(G.bossN,HARD.bossHp.length-1)]??5):1; // miniboss x2, bosses scale up by slot (early x2, mid x4, late x5, and the Unlit King x20)
  const k=d.boss?(end?HARD.endBoss**tier:(1+Math.max(0,G.t-600)/200))*(vb?HARD.veryHp:1):hpScale(bt*60)*(end?HARD.endHp**tier:1),g=grim();
  const lvk=1+Math.max(0,(G.lv||1)-1)*.025,lvD=1+Math.max(0,(G.lv||1)-1)*.01;
  const e={kind,x,y,hp:(o.hp||d.hp)*k*bm*harsh(P.hp)*g.hp*(el?14:1)*minF*lvk,r:d.r*(el?1.7:1),spd:d.spd*(el?.9:rnd(1.12,.9))*(1+Math.min(15,bt)*HARD.spd)*(end?Math.min(1.3,1+.02*tier):1)*(vb?HARD.verySpd:1),dmg:d.dmg*harsh(P.dmg)*g.dmg*(el?1.6:1)*(1+bt*HARD.dmg+bt*bt*HARD.late)*(end?HARD.endDmg**tier:1)*(vb?HARD.veryDmg:1)*lvD,xp:el?d.xp*12:d.xp,heavy:el?.15:d.heavy,boss:d.boss||d.mini,mini:d.mini,very:vb,tier,elite:el,
    kx:0,ky:0,fl:0,slow:0,ph:rnd(9),cd:rnd(3,1),shoot:d.shoot,lunge:d.lunge,fuse:d.fuse,lit:0,gs:1,way:0,wx:0,wy:0,steps:0,vx:o.vx,vy:o.vy,flyT:o.vx!==undefined?9+Math.hypot(VW,VH)/2*(1-1/WIDE)/(Math.hypot(o.vx,o.vy)||1):0,wild:!!(vb||P.tier),bag:null,bagPhase:-1,nextMove:null,lastAt:0,lastMove:'',hitAt:0,act:0,id:G.born=(G.born|0)+1,bite:0,atk:0,atkM:.3,wu:0,wuM:0,then:0,ax:0,ay:0,aimT:0,flee:0,c2:rnd(3,1),wk:rnd(1),up:0,moving:false,dg:rnd(1.5),guard:0,rise:o.rise||0,riseM:o.rise||0};
  e.max=e.hp;e.at=G.t;if(el){e.trait=o.trait||pick(Object.keys(TRAITS));if(e.trait==='swift')e.spd*=1.5}G.foes.push(e);return e}
const edge=(a=rnd(TAU))=>{const R=Math.hypot(VW,VH)/2+50;return[G.x+Math.cos(a)*R,G.y+Math.sin(a)*R]};
const oneOf=wave=>{let s=0;for(const k in wave)s+=wave[k];s*=Math.random();for(const k in wave)if((s-=wave[k])<0)return k};
const waveNow=()=>P.waves[Math.min(G.t/60|0,P.waves.length-1)];
function director(dt){if(G.king)return; // the last fight is his alone
  const m=G.t/60,wave=waveNow(),cap=Math.min(300,(16+m*22)*(G.boss?.55:1)*Math.min(WIDE,1.25)),n=G.foes.length;
  if(G.endless){const tier=Math.floor(Math.max(0,G.t-(G.endlessAt||G.t))/60);if(tier>(G.endlessTier||0)){G.endlessTier=tier;toast(`The night deepens — endless minute ${tier+1}`,true);say('They grow stronger.');sfx('boss')}}
  if(G.t>=585&&P.bosses[2]&&G.bossN===2&&!G.veryWarned){G.veryWarned=1;if(lastIsKing()){toast('Everything small is running away. Somebody is standing up from the throne.',true);sfx('kingroar')}else toast('The Very Boss is coming. A ring of fire will close around you.',true);sfx('boss')}
  if(G.t>=593&&G.bossN===2&&!G.boss&&!G.rite&&lastIsKing()){if(G.t>=600){G.bossN++;kingComes();summon('unlit',G.x,Math.max(G.y-210,G.y-VH/2+150),'boss',HARD.last)}return} // seven seconds of quiet, and then he comes, alone
  G.spawn+=dt*(1.6+m*.85)*(n<cap*.5?2.6:1)*(G.boss?.5:1)*(G.moonlit>0?1.6:1);
  while(G.spawn>=1){G.spawn--;if(G.foes.length>=cap)continue;const k=oneOf(wave);if(k==='singer'&&G.foes.filter(e=>e.kind==='singer').length>3)continue;foe(k,...edge())}
  // a band that walks together and comes apart when it gets near
  if(G.t>G.bandAt&&G.foes.length<cap*1.2){G.bandAt=G.t+rnd(34,24);band(oneOf(wave),7+m*1.1|0)}
  if(G.t<120&&G.t>(G.nextEarly||12)&&!G.boss&&!G.rite){G.nextEarly=G.t+rnd(18,13);const pool=EARLY[P.id]||[['candle',1],['toad',1]];const ex=pool.find(p=>FOES[p[0]]?.fuse)?.[0]||'candle',ra=pool.find(p=>FOES[p[0]]?.shoot)?.[0]||'toad';if(G.foes.length<cap){foe(ex,...edge());if(G.foes.length<cap)foe(ra,...edge())}}
  if(G.t>G.elite){G.elite+=55;const e=foe(oneOf(wave),...edge(),{elite:true});toast(`A ${TRAITS[e.trait].name.toLowerCase()} ${FOES[e.kind].name.toLowerCase()} is coming`)}
  if(G.t>G.swarm&&G.foes.length<300){G.swarm+=38;const a=rnd(TAU),[x,y]=edge(a);for(let i=0;i<14+m*2;i++)foe('bat',x+rnd(90,-90),y+rnd(90,-90),{vx:-Math.cos(a)*175,vy:-Math.sin(a)*175})}
  if(G.t>G.ringAt&&G.foes.length<280){G.ringAt+=175;toast('They close in');for(let i=0;i<34;i++){const a=i/34*TAU,R=Math.max(VW,VH)*.5/WIDE;foe(P.ring,G.x+Math.cos(a)*R,G.y+Math.sin(a)*R,WIDE>1?{rise:.8}:{})}}
  if(G.won&&!G.winShown)return; // nobody else arrives between the win and the victory screen
  if(G.t>G.miniAt&&!G.boss&&!G.rite){G.miniAt+=210;const k=MINI_AT[G.map],a=rnd(TAU);summon(k,G.x+Math.cos(a)*190,G.y+Math.sin(a)*150,'mini')}
  const b=P.bosses[G.bossN];
  if(!G.boss&&!G.rite&&(b?G.t>=b[0]:G.t>=720+(G.bossN-3)*120)){const k=b?b[1]:pick(BOSS_KINDS),hp=b&&[HARD.first,HARD.second,HARD.last][G.bossN],very=G.bossN===2;G.bossN++;if(very){G.arena={key:'very',x:G.x,y:G.y+8,r:430,t:0,type:'very'};summon(k,G.x,G.y-120,'boss',hp)}else summon(k,G.x,G.y-170,'boss',hp)}}
function band(kind,n){if(!kind)return;const a=rnd(TAU),[x,y]=edge(a),lead=foe(kind,x,y);for(let i=1;i<n;i++){const row=Math.ceil((Math.sqrt(8*i+1)-1)/2),k=i-row*(row-1)/2-1-(row-1)/2,b=row*30,c=k*32;foe(kind,x+Math.cos(a)*b-Math.sin(a)*c,y+Math.sin(a)*b+Math.cos(a)*c).lead=lead}}
// What each shooter throws, how fast, and how large it is. Without a name here it is the plain pink ball that the large ones use.
const THROWS={skarcher:['arrow',225,7],mage:['hex',150,10],orrery:['star',150,7],starspitter:['star',190,7],toad:['glob',190,7],mirefrog:['glob',190,7],brambletoad:['glob',190,7],frostspitter:['ice',190,7],ashspitter:['ember',190,7],gloomspitter:['wisp',175,7]};
const spit=(e,a,v,dmg=e.dmg*.8,r=7,k='')=>G.bad.length<260&&G.bad.push({k,x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,dmg,t:5*WIDE});

/* ---- how each kind gets about ---- */
// `len` is how far one round of the walk carries it, so that a foot that is on the ground stays where it is. `hop` is hops in a second and `up` how high they go: it only moves while it is in the air.
// `beat` is wingbeats, or waves of a hem, in a second, and `alt` how far above its shadow it flies. `pulse` is how much of the push comes with the step: none is a glide, 1 stops dead between steps.
const GAIT={moth:{beat:3.4,alt:6,pulse:.35},cinderimp:{beat:4.2,alt:6,pulse:.35},bat:{beat:4.4,alt:8,pulse:.25},rimebat:{beat:4.6,alt:8,pulse:.25},duskbat:{beat:4,alt:8,pulse:.25},wyvern:{beat:1.7,alt:12,pulse:.3},
  hollow:{beat:.9},graveimp:{beat:1},mourner:{beat:.75},shade:{beat:1},gloomspitter:{beat:.9},orrery:{beat:.4,alt:5},starspitter:{beat:.45,alt:5},mage:{beat:.8},singer:{beat:.8},
  mud:{hop:1.15,up:13},reedling:{hop:1.3,up:15},frostling:{hop:1,up:11},toad:{hop:1.1,up:16},mirefrog:{hop:1.2,up:18},brambletoad:{hop:1,up:13},frostspitter:{hop:1.1,up:16},
  rat:{len:46},ashfang:{len:50},goblin:{len:50},hound:{len:52},beetle:{len:19},candle:{len:26},sparkimp:{len:30},ashspitter:{len:24},stump:{len:20,pulse:.35},thornling:{len:20,pulse:.35},skarcher:{len:22},zombie:{len:24,pulse:.6},troll:{len:28,pulse:.4,heavy:1},
  widow:{len:28},crier:{len:20},stag:{len:18},digger:{len:20},bear:{len:20,pulse:.3,heavy:1},abbot:{beat:.7},sentry:{len:16,pulse:.4,heavy:1},queen:{beat:1.8,alt:12,pulse:.2},king:{hop:.95,up:30},warden:{beat:.7},astrarch:{beat:.6,alt:6},snuffer:{beat:.8},chorister:{beat:.7},cinder:{beat:1.1},drowned:{len:20,pulse:.3,heavy:1},harrower:{hop:1.3,up:26},gloam:{beat:.9},unlit:{beat:.85,alt:6,pulse:.2}};
const HOP_UP=.2,HOP_DOWN=.82,sizeOf=e=>e.elite?1.7:BIG[e.kind]||1;
// Moves its feet or wings on, and says how much of its speed this moment of the step has. On average that is 1, so nobody gets there sooner than before.
function gait(e,s,dt){const g=GAIT[e.kind];e.moving=s>5;
  if(g.alt){const to=e.atk>0?g.alt*.1:e.wu>0?g.alt*1.7:g.alt;e.up+=(to-e.up)*Math.min(1,dt*(e.atk>0?16:5))}
  if(g.beat){e.wk=(e.wk+dt*g.beat*(e.wu>0?1.5:1))%1;return g.pulse?1-g.pulse*Math.sin(e.wk*TAU):1}
  if(g.hop){if(!e.moving&&!(e.up>0)){e.wk=0;return 1}const was=e.wk;e.wk=(was+dt*g.hop)%1;const w=e.wk,air=w>HOP_UP&&w<HOP_DOWN;e.up=air?Math.sin((w-HOP_UP)/(HOP_DOWN-HOP_UP)*Math.PI)*g.up*(e.elite?1.5:1):0;if(was<HOP_DOWN&&w>=HOP_DOWN&&inView(e)&&(e.boss||e.elite||Math.random()<.3))puff(e.x,e.y+e.r,e.boss?6:1);return air?1/(HOP_DOWN-HOP_UP):0}
  if(!e.moving)return 1;const back=e.hx*(G.x-e.x)<0&&!(e.flee>0)&&Math.abs(e.hx)>.2,was=e.wk;e.wk=(was+(back?-1:1)*s*dt/(g.len*sizeOf(e))+1)%1;
  if(g.heavy&&(was<.5)!==(e.wk<.5)&&inView(e))puff(e.x,e.y+e.r,e.boss?3:1);return g.pulse?1+g.pulse*Math.sin(e.wk*TAU*2):1}
// Draws back first, then strikes: whoever watches it has `t` seconds to step aside.
// The aim is taken now and not when it lets go, or stepping aside would be no use.
function brace(e,t,then){const x=G.x-e.x,y=G.y-e.y,l=Math.hypot(x,y)||1;e.wu=e.wuM=t;e.then=then;e.ax=x/l;e.ay=y/l}
const swing=(e,t)=>{e.atk=e.atkM=t};
const dash1=(e,x,y,k)=>{e.kx+=x*k;e.ky+=y*k};
// Which of its drawings a creature is in.
// These lift an arm only when a ring on the ground says where it will come down.
const STAMPS=new Set(['troll','stump','thornling']);
function frameOf(e,d){const g=GAIT[e.kind],go1=Math.round(e.wk*8)%8,blow=()=>BLOWS+Math.min(2,Math.max(0,(1-e.atk/(e.atkM||.3))*3|0)),turn1=n=>(clock*n|0)&1;if(e.cues)return kingFrame(e);
  if((e.stun>0||e.ice>0)&&!e.boss)return e.fr===undefined?STAND:e.fr;
  if(e.boss){if(e.guard>1.05)return HURT;switch(e.act){case'aim':case'pull':case'dark':return WIND+1;case'spiral':return BLOWS+turn1(5);case'dash':return BLOWS;case'cross':return e.sub>0?WIND+1:BLOWS+1;case'crouch':return e.cd>.45?WIND:WIND+1;case'air':return g.hop?3:BLOWS}if(e.land>0)return BLOWS+2;if(e.atk>0)return blow();if(e.cd<.45)return e.cd<.25?WIND+1:WIND}
  else{if(e.wu>0)return e.wu<e.wuM*.6?WIND+1:WIND;if(e.hurtT>.22&&!(e.heavy<.3)&&!(e.atk>0||e.aimT>0||e.act||e.lit>0))return HURT;
    if(e.act){switch(e.kind){case'beetle':return e.act===1?WIND+1:e.act===2?BLOWS+((e.x+e.y)/14&1):HURT;case'singer':return e.cd>.9?WIND+1:BLOWS+turn1(5);case'stump':return e.cd>.6?WIND:WIND+1}}
    if(e.lit>0)return WIND+turn1(10);if(e.atk>0)return blow();if(e.aimT>0)return e.aimT<.25?WIND+1:WIND;if(!e.shoot&&!e.fuse&&!STAMPS.has(e.kind)&&d<e.r+30&&!(e.bite>.22)&&!(e.rise>0))return WIND}
  return g.beat||e.moving||e.up>0?go1:STAND+((G.t*2.2+e.id*.7|0)&3)}

/* ---- how each kind moves: every mind sets UX, UY, the step it would like to take (1 is its own pace) ---- */
let UX=0,UY=0;
const go=(x,y,k=1)=>{const l=Math.hypot(x,y)||1;UX=x/l*k;UY=y/l*k};
// Notices a shot that is about to hit, and steps out of its way.
function dodge(e,dt,wait){if((e.dg-=dt)>0||G.shots.length>120)return;e.dg=.12;for(const s of G.shots){const dx=e.x-s.x,dy=e.y-s.y;if(dx*dx+dy*dy>5200||!s.vx)continue;const c=dx*s.vy-dy*s.vx;if(dx*s.vx+dy*s.vy<=0||Math.abs(c)>(e.r+14)*Math.hypot(s.vx,s.vy))continue;const l=Math.hypot(s.vx,s.vy),q=c>0?1:-1;e.kx+=s.vy/l*q*420;e.ky+=-s.vx/l*q*420;e.dg=wait;e.sq=-.16;puff(e.x,e.y+e.r,2,'#8f9cbf');return}}
const side=e=>e.id&1?1:-1; // half of a crowd goes round one way, half the other
const across=(dx,dy,d,s)=>{UX+=-dy/d*s;UY+=dx/d*s};
// Shooters keep the player between two distances: they back off, step sideways, or come closer.
function keep(e,dx,dy,d,near1,far1,k,out=.6){const s=side(e);if(d<near1)go(-dx-dy*s*.35,-dy+dx*s*.35,out);else if(d<far1)go(-dy*s,dx*s,k)}
// Small quick ones run in bursts and stop to sniff.
const scurry=e=>(G.t*.75+e.id*.37)%1<.8?1.2:.12;
const pounce=(e,t,k,at,s='leap')=>brace(e,t,(x,y)=>{swing(e,at);dash1(e,x,y,k);if(inView(e))puff(e.x,e.y+e.r,2,'#8f9cbf');sfx(s,.12,e.x)});
const MIND={
  // up and down and sideways at once, then down on its prey
  moth(e,dt,dx,dy,d){across(dx,dy,d,Math.sin(e.ph*3.1)*.7+Math.sin(e.ph*7.3+e.id)*.35);if(d<120&&(e.cd-=dt)<0){e.cd=rnd(3.2,2);pounce(e,.22,340,.34)}},
  mud(e,dt,dx,dy,d){go(dx,dy,.84);if(d<62&&(e.c2-=dt)<0){e.c2=rnd(3.4,2.2);pounce(e,.3,230,.34)}},
  rat(e,dt,dx,dy,d){if(e.hurtT>0)e.flee=.3;if(e.flee>0){go(-dx,-dy,1.3);return}if(d>85){const s=side(e)*Math.min(1,.35+(e.id%5)*.16)*Math.min(1,240/d);go(dx-dy*s,dy+dx*s,1.06*scurry(e))}else{UX*=1.15;UY*=1.15;if(d<75&&(e.c2-=dt)<0){e.c2=rnd(2.6,1.6);pounce(e,.16,250,.3)}}},
  // Hollows take places in a ring round the player. When the ring is full enough, or they have waited, they close.
  hollow(e,dt,dx,dy,d){if(d>330)return;const wait=(G.t*.33+e.id*.13)%1;if(wait<.55&&d<215){const a=(e.id*2.399)%TAU+G.t*.12,x=G.x+Math.cos(a)*165-e.x,y=G.y+Math.sin(a)*150-e.y;if(Math.hypot(x,y)<16){UX=UY=0}else go(x,y,1.05)}else if(d<70&&(e.c2-=dt)<0){e.c2=rnd(3.4,2.2);pounce(e,.32,260,.36,'hollow')}},
  // lowers its head and scrapes the ground, runs, and needs a moment to stop
  beetle(e,dt,dx,dy,d){if(e.act===1){UX=UY=0;if((e.cd-=dt)<0){e.act=2;e.cd=.65;sfx('dash',.2,e.x)}return}if(e.act===2){go(Math.cos(e.aim),Math.sin(e.aim),7.4);if(Math.random()<.4)puff(e.x,e.y+e.r,1);if((e.cd-=dt)<0){e.act=3;e.cd=.4}return}if(e.act===3){UX=UY=0;if((e.cd-=dt)<0){e.act=0;e.cd=rnd(4.6,2.6)}return}if(d<230&&d>60&&(e.cd-=dt)<0){e.act=1;e.cd=.6;e.aim=Math.atan2(dy,dx);e.sq=-.3;puff(e.x,e.y+e.r,2)}},
  toad(e,dt,dx,dy,d){keep(e,dx,dy,d,165,FOES.toad.reach,.45)},
  stump(e,dt,dx,dy,d){if(e.act===1){UX=UY=0;if((e.cd-=dt)<0){e.act=0;e.cd=rnd(4,2.6);swing(e,.4)}return}if(d<92&&(e.cd-=dt)<0){e.act=1;e.cd=.8;mark(e.x,e.y+e.r*.5,80,.8,e.dmg,{own:e,pal:['#8a5b3c','#c98d52'],s:'land'})}},
  hound(e,dt,dx,dy,d){dodge(e,dt,2.2);if(d<215&&d>90){const s=side(e);go(-dy*s+dx*.12*(d>170?1:-1),dx*s+dy*.12*(d>170?1:-1),1.12)}},
  candle(e,dt,dx,dy,d){if(d<210){UX*=1.6;UY*=1.6}},
  singer(e,dt,dx,dy,d){if(e.act===1){UX=UY=0;if((e.cd-=dt)<0){e.act=0;e.cd=rnd(8.5,6.5);const k=P.ring==='hollow'?'mud':P.ring;for(let i=0;i<3+(G.t>420?1:0);i++){const a=i/3*TAU+e.ph;if(G.foes.length<300)foe(k,e.x+Math.cos(a)*44,e.y+Math.sin(a)*36,{rise:.8})}sfx('ward',.3,e.x)}return}
    keep(e,dx,dy,d,240,340,.5,.95);if(d<420&&(e.cd-=dt)<0){e.act=1;e.cd=1.15;G.fx.push({k:'sigil',x:e.x,y:e.y+10,r:54,t:1.9,m:1.9,col:'#e08cff'});sfx('rite',2,e.x)}},
  mourner(e,dt,dx,dy,d){e.guard=d>190?.1:0;across(dx,dy,d,Math.sin(e.ph*1.3)*.4);if(d<150&&(e.cd-=dt)<0){e.cd=rnd(6,4.5);brace(e,.35,()=>{swing(e,.6);G.fx.push({k:'ring',x:e.x,y:e.y,r:150,t:.5,m:.5,col:'#6fc8f0'});sfx('hollow',.2,e.x);if(!(G.inv>0)&&Math.hypot(G.x-e.x,G.y-e.y)<158){G.hold=1.3;toast('Her wail holds you')}})}},
  // steps out of the dark behind you with its claws already up
  shade(e,dt,dx,dy,d){dodge(e,dt,1.3);if(d>150&&d<400&&(e.cd-=dt)<0&&!(e.rise>0)){e.cd=rnd(6,4);burst(e.x,e.y,9,'#7a5cb8',150);const a=Math.atan2(G.my||dy,G.mx||dx)+Math.PI+rnd(.7,-.7);e.x=G.x+Math.cos(a)*105;e.y=G.y+Math.sin(a)*95;e.rise=e.riseM=.55;e.c2=Math.min(e.c2,.1);sfx('spit',.2,e.x)}else if(d<115&&(e.c2-=dt)<0){e.c2=rnd(3.4,2.2);pounce(e,.28,300,.34,'spit')}},
  orrery(e,dt,dx,dy,d){const s=side(e),k=(d-215)/130;go(-dy*s+dx*k,dx*s+dy*k,1)},
  cinderimp(e,dt,dx,dy,d){across(dx,dy,d,Math.sin(e.ph*5.2)*.8+Math.sin(e.ph*11+e.id)*.4);if(d<110&&(e.cd-=dt)<0){e.cd=rnd(2.4,1.4);pounce(e,.18,280,.3)}},
  // bats come in long curves
  bat(e,dt,dx,dy,d){const s=side(e)*(.3+Math.sin(e.ph*2.6)*.5)*Math.min(1,d/160);go(dx-dy*s,dy+dx*s,1.04)},
  rimebat(e,dt,dx,dy,d){const s=side(e)*(.5+Math.sin(e.ph*3.1)*.5);go(dx-dy*s,dy+dx*s,1.08)},
  duskbat(e,dt,dx,dy,d){const s=side(e)*(.45+Math.sin(e.ph*2.8)*.45);go(dx-dy*s,dy+dx*s,1.05)},
  ashfang(e,dt,dx,dy,d){if(e.hurtT>0)e.flee=.3;if(e.flee>0){go(-dx,-dy,1.35);return}if(d>80){const s=side(e)*Math.min(1,.3+(e.id%5)*.16);go(dx-dy*s,dy+dx*s,1.12*scurry(e))}else{UX*=1.25;UY*=1.25;if((e.c2-=dt)<0){e.c2=rnd(2.4,1.4);pounce(e,.15,290,.3)}}},
  // darts from side to side, stabs, and is off again before you turn round
  goblin(e,dt,dx,dy,d){if(e.hurtT>0)e.flee=Math.max(e.flee,.35);if(e.flee>0){const s=side(e)*.4;go(-dx-dy*s,-dy+dx*s,1.35);return}const zig=((e.ph*1.3+e.id*.4)%2<1?1:-1)*.7;if(d>90)go(dx-dy*zig,dy+dx*zig,1.17);else{UX*=1.3;UY*=1.3;if(d<80&&(e.c2-=dt)<0){e.c2=rnd(1.8,1);brace(e,.18,(x,y)=>{swing(e,.32);dash1(e,x,y,330);sfx('leap',.12,e.x);e.fled=.4})}}},
  reedling(e,dt,dx,dy,d){go(dx,dy,.8);if(d<66&&(e.c2-=dt)<0){e.c2=rnd(3,2);pounce(e,.28,250,.34)}},
  frostling(e,dt,dx,dy,d){go(dx,dy,.66);if(d<60&&(e.c2-=dt)<0){e.c2=rnd(3.6,2.4);pounce(e,.34,230,.34)}},
  // one leg pushes and the other is dragged; close by, it raises both arms and falls on you
  zombie(e,dt,dx,dy,d){const s=Math.sin(e.ph*1.4+e.id)*.18;go(dx-dy*s,dy+dx*s,.8);if(d<74&&(e.cd-=dt)<0){e.cd=rnd(3.2,2.2);pounce(e,.42,240,.42,'hollow')}},
  thornling(e,dt,dx,dy,d){UX*=.82;UY*=.82;if(d<95&&(e.cd-=dt)<0){e.cd=rnd(4.5,3);mark(e.x,e.y+e.r*.5,74,.75,e.dmg*.8,{own:e,pal:['#6b8a4a','#a8d46a'],s:'land'});brace(e,.75,()=>swing(e,.4))}},
  // the club goes up over its head, and comes down where the ring was drawn
  troll(e,dt,dx,dy,d){UX*=.83;UY*=.83;if(d<110&&(e.cd-=dt)<0){e.cd=rnd(5,3.6);mark(e.x+dx/d*18,e.y+e.r*.5+dy/d*12,96,.9,e.dmg,{own:e,pal:['#6b7a5a','#b8c89a'],s:'land'});brace(e,.9,()=>{swing(e,.5);if(inView(e)){puff(e.x+dx/d*22,e.y+e.r,8);G.shake=Math.max(G.shake,.2)}})}},
  sparkimp(e,dt,dx,dy,d){const s=((e.ph*1.7+e.id*.4)%2<1?1:-1)*.75;go(dx-dy*s,dy+dx*s,1.12)},
  graveimp(e,dt,dx,dy,d){if(d>320)return;const wait=(G.t*.35+e.id*.17)%1;if(wait<.5&&d<200){const a=(e.id*2.399)%TAU+G.t*.14,x=G.x+Math.cos(a)*145-e.x,y=G.y+Math.sin(a)*135-e.y;if(Math.hypot(x,y)<16){UX=UY=0}else go(x,y,1.08)}else{const s=Math.sin(e.ph*2.2)*.2;go(dx-dy*s,dy+dx*s,1);if(d<75&&(e.c2-=dt)<0){e.c2=rnd(3,2);pounce(e,.26,280,.34,'hollow')}}},
  mirefrog(e,dt,dx,dy,d){keep(e,dx,dy,d,170,FOES.mirefrog.reach,.5,.65);if(d<150&&(e.c2-=dt)<0){e.c2=rnd(3.8,2.6);dash1(e,-dx/d,-dy/d,240);puff(e.x,e.y+e.r,2)}},
  brambletoad(e,dt,dx,dy,d){keep(e,dx,dy,d,180,FOES.brambletoad.reach,.5)},
  frostspitter(e,dt,dx,dy,d){keep(e,dx,dy,d,160,FOES.frostspitter.reach,.55)},
  ashspitter(e,dt,dx,dy,d){keep(e,dx,dy,d,150,FOES.ashspitter.reach,.6,.55)},
  gloomspitter(e,dt,dx,dy,d){dodge(e,dt,1.4);const s=side(e),k=(d-230)/140;go(-dy*s+dx*k,dx*s+dy*k,1)},
  starspitter(e,dt,dx,dy,d){const s=side(e),k=(d-250)/140;go(-dy*s+dx*k,dx*s+dy*k,1);if(d<120)go(-dx,-dy,.35)},
  // walks round you with the bow half up, stands still to draw it, and jumps back when you come close
  skarcher(e,dt,dx,dy,d){dodge(e,dt,1.8);if(d>300)go(dx-dy*side(e)*.25,dy+dx*side(e)*.25,1);else keep(e,dx,dy,d,190,301,.7,.85);if(d<105&&!(e.aimT>0)&&(e.c2-=dt)<0){e.c2=rnd(3.2,2.2);dash1(e,-dx/d,-dy/d,380);e.sq=-.16;puff(e.x,e.y+e.r,3);sfx('leap',.2,e.x)}},
  // drifts, and slides away sideways like something on a string
  mage(e,dt,dx,dy,d){if(d>=340)go(dx-dy*side(e)*.2,dy+dx*side(e)*.2,1);else keep(e,dx,dy,d,220,341,.6,.75);if(d<200&&!(e.aimT>0)&&(e.c2-=dt)<0){e.c2=rnd(4.5,3);const b=Math.atan2(dy,dx)+Math.PI+side(e)*rnd(1.2,.6);burst(e.x,e.y+e.r*.5,7,'#7df0de',120);dash1(e,Math.cos(b),Math.sin(b),430);sfx('snuff',.3,e.x)}},
  // circles, climbs, folds its wings and comes down; then it needs room to climb again
  wyvern(e,dt,dx,dy,d){if(e.flee>0){const s=side(e);go(-dx*.7-dy*s,-dy*.7+dx*s,1.15);return}if(d<230&&d>110){const s=side(e);go(dx*.55-dy*s*.8,dy*.55+dx*s*.8,1.05)}else across(dx,dy,d,Math.sin(e.ph*1.9)*.6);if(d<190&&(e.cd-=dt)<0){e.cd=rnd(3.6,2.4);brace(e,.42,(x,y)=>{swing(e,.55);dash1(e,x,y,d>120?860:620);sfx('leap',.15,e.x);e.fled=.9})}}
};
// One creature's step towards the player, once it has noticed them.
function heed(e,dt,dx,dy,d){UX=dx/d;UY=dy/d;if(e.stun>0){e.wu=0;return}
  if(e.wu>0){UX*=-.12;UY*=-.12;if((e.wu-=dt)<=0){const f=e.then;e.then=0;if(f)f(e.ax,e.ay);UX=UY=0}return}
  if(e.fled>0&&!(e.atk>0)){e.flee=e.fled;e.fled=0}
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
const MARKS={stag:['#6fae5a','#d8ffae'],abbot:['#4f8cff','#e0f4ff'],astrarch:['#ffcf5c','#ffffff'],king:['#8fc46a','#e8ffd0'],snuffer:['#7a5cb8','#ffffff'],queen:['#ffdf94','#ffe3ee'],chorister:['#bfe8f0','#ffffff'],cinder:['#ff7a4d','#ffe27a'],drowned:['#6fc8f0','#e0f8ff'],harrower:['#a86fc4','#ffdf94'],gloam:['#7a5cb8','#b8e0ff'],unlit:['#b8232f','#ffd9a8']};
// No rotation to memorise: the phase's moves are dealt from a shuffled bag, every one once a cycle and never the same twice. A wild boss (the Very Boss, or any boss of a legendary place) slips one or two strangers' moves into the bag in its later phases, and sometimes chains the next blow in quickly.
function pickMove(e,l,p){if(e.nextMove){const m=e.nextMove;e.nextMove=null;return m}
  if(!e.bag?.length||e.bagPhase!==p){e.bag=[...l];if(e.wild&&!e.mini&&p>0){const pool=Object.keys(MOVE).filter(m=>!l.includes(m));for(let i=0;i<(p>1?2:1);i++){const m=pool[rnd(pool.length)|0];if(!e.bag.includes(m))e.bag.push(m)}}for(let i=e.bag.length-1;i>0;i--){const j=rnd(i+1)|0;[e.bag[i],e.bag[j]]=[e.bag[j],e.bag[i]]}e.bagPhase=p}
  let m=e.bag.pop();if(m===e.lastMove&&e.bag.length){e.bag.unshift(m);m=e.bag.pop()}return e.lastMove=m}
const phaseOf=e=>e.mini?0:e.hp>e.max*.66?0:e.hp>e.max*.33?1:2;
function bossAct(e,dt,dx,dy,d){if(e.kind==='unlit')return kingAct(e,dt,dx,dy,d); // returns a speed factor
  const a=Math.atan2(dy,dx),p=phaseOf(e);
  if(p>(e.phase||0)){e.phase=p;e.act=0;e.air=0;e.cd=1.5;e.guard=1.5;e.turn=-1;e.sq=-.5;G.bad.length=0;G.shake=.45;sfx('boss');G.fx.push({k:'ring',x:e.x,y:e.y,r:240,t:.7,m:.7,col:'#ff6258'});burst(e.x,e.y,40,'#ff8f6a',360);toast(`${bossName(e.kind)}: ${p>1?'the last of it':'something changes'}`,true);say(RAGE[e.kind][p-1]);if(Math.hypot(dx,dy)<130){G.kick=[dx/d*520,dy/d*520]}e.lastAt=G.t;MOVE.brood(e,a,p);e.cd=1.5}
  if(e.guard>0)e.guard-=dt;e.cd-=dt;const angry=e.mini&&e.hp<e.max*.5?1.35:1;
  if(e.wild&&p===2&&!e.act&&e.cd>0&&G.t-(e.lastAt||0)>20){e.lastAt=G.t;MOVE.marks(e,a,p)}
  switch(e.act){
    case'spiral':e.sub-=dt;if(e.sub<0){e.sub=p>1?.09:.13;e.spin=(e.spin||0)+.42;sfx('spit',.13,e.x);for(let i=0;i<3;i++)spit(e,e.spin+i/3*TAU,165)}if(e.cd<0){e.act=0;e.cd=1.1}return .25;
    case'aim':if(e.cd<0){if(e.wild&&Math.random()<.35){MOVE.blink(e,a,p);e.cd=1.2;return 0}e.act='dash';e.cd=.75;swing(e,.75);sfx('dash',.05,e.x)}return 0;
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
    swing(e,.45)}
  return (e.guard>0?.2:e.kind==='king'?.8:1)*(p===2?1.15:1)}

