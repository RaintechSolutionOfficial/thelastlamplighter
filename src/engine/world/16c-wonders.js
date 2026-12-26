/* ---------- what is hidden in a place, and what happens there ---------- */
// Every night has a hiding place, a summoning circle and four shrines. The hiding place never moves, so what you learn stays true.
const DOOR={marsh:'hut',town:'hall',wood:'oak',yard:'crypt',ice:'boat',shore:'abbey',vault:'telescope',cinder:'cabin',glass:'armillary',throne:'chapel'},CIRCLE=170,ROOMX=1000*640+320,ROOMY=320;
function plotSites(){const m=new Map(),fixed=seeded(P.seed*7919+5),r=seeded((G.id%1e9)+P.seed),side=q=>q()<.5?-1:1;
  const put=(type,q,a,b)=>{for(let t=0;t<40;t++){const i=side(q)*(a+(q()*(b-a+1)|0)),j=side(q)*(a+(q()*(b-a+1)|0)),k=gk(i,j),x=i*640+320,y=j*640+320;if(m.has(k)||onRoad(x,y,190)||onRoad(x,y-150,60)||onRoad(x,y+150,60))continue;m.set(k,{type,key:type[0]+i+','+j,x,y,held:0});return}};
  put('secret',fixed,2,3);put('ritual',r,1,3);for(let n=0;n<4;n++)put('shrine',r,1,n<2?2:4);return m}
// Builds the square a site stands in. A site keeps its things clear of its middle.
function layout(s,{c,set,lots,lamp}){lamp(120,520);
  if(s.type==='shrine'){const t=set('shrine',320,300);if(t){t.site=s.key;t.home=1}}
  if(s.type==='ritual')for(let i=0;i<5;i++){const a=i/5*TAU-1.57,t=set('menhir',320+Math.cos(a)*CIRCLE,325+Math.sin(a)*CIRCLE);if(t){t.site=s.key;t.home=1}}
  if(s.type==='secret'){const t=set(DOOR[P.id],320,300);if(t)t.site=s.key}
  const spare=P.kit.filter(k=>!THINGS[k].home&&(THINGS[k].r||THINGS[k].w)<30);if(s.type!=='ritual')lots(spare,3)}
const siteOf=type=>[...G.sites.values()].filter(s=>s.type===type);

/* ---- things that are counted for the three tasks of a night ---- */
const note1=(k,n=1)=>{G.cnt[k]=(G.cnt[k]||0)+n};
function noteDown(e){if(e.t==='kill'){note1('kill:'+e.kind);if(e.elite)note1('elite')}else note1(e.t)}
const FEW={shrine:1,ritual:1,secret:1}; // a night has only so many of these, so earlier ones count for a later task
// How to do each kind of task, in the maps, the pause screen and beside the list during a night.
const HOWTO={lamp:'Walk up to a dark street lamp to light it',shrine:'Stand still beside a shrine until it answers',barrel:'Walk into barrels, crates and jars to break them',salvage:'Pick up the pale blue pieces. Lamps and elite creatures leave them, and some barrels',elite:'They are larger, with a coloured ring at their feet',miniboss:'One comes after about four and a half minutes, and another every three and a half'};
function taskHow(map,t){if(HOWTO[t.count])return HOWTO[t.count];const k=t.count.slice(5),n=PLACES[map].waves.findIndex(w=>w[k]);return(n>0?`They come from minute ${n} on`:'They are out from the start')+(FOES[k].fuse?'. Only the ones you stop before they burst count':'')}
const TASKGIFT=['a big healing light and coins','a chest','a golden chest']; // what each of the three leaves
// The three tasks of a night: what is done, what is wanted now, and what comes after.
const taskList=()=>MAPS[G.map].tasks.map((t,i)=>({t,i,is:i<G.task?'done':i===G.task?'now':'next',n:i<G.task?t.goal:i===G.task?Math.floor(taskDone()):0}));
// What this night can still open: the place, how far along, and how far it has to go.
const HIDDEN=()=>!save.n['secret.'+MAPS[G.map].secret.id];
function gateNow(){for(const k of ROUTE){if(opened(k))continue;for(const g of MAPS[k].open)if(g.stat==='best.'+G.map&&(save.n[g.stat]||0)<g.goal)return{k,goal:g.goal,only:MAPS[k].open.length<2}}return null}
const taskNow=()=>MAPS[G.map].tasks[G.task];
const taskDone=()=>{const t=taskNow();return t?Math.min(t.goal,(G.cnt[t.count]||0)-(G.from||0)):0};
function taskStep(){const t=taskNow();if(!t||G.t<G.taskAt||taskDone()<t.goal)return;tell({t:'objective',id:t.id});G.task++;G.taskAt=G.t+6;const n=taskNow();G.from=n&&!FEW[n.count]?G.cnt[n.count]||0:0;
  badge('lure',t.text,G.task>2?'The last task of the night is done':'Task done');sfx('found');const at=(k,x)=>drop(k,G.x+x,G.y-60);
  if(G.task===1){lantern(G.x-40,G.y-50,true);for(let i=0;i<12;i++)drop('coin',G.x+rnd(80,-80),G.y-40+rnd(30,-30))}else if(G.task===2)at('chest',0);else gold(G.x,G.y-70)}
const gold=(x,y)=>{drop('chest',x,y);G.drops[G.drops.length-1].gold=1};

/* ---- shrines, the circle, and the way in ---- */
let nearby='';
function siteStep(dt){nearby='';const still=!(G.mx||G.my);if(G.arena)return arenaStep(dt);
  for(const s of G.sites.values()){const dx=G.x-s.x,dy=G.y-s.y,d=Math.hypot(dx,dy);if(d>420){s.held=0;continue}
    if(s.type==='secret'){if(d<360&&!s.said){s.said=1;if(!save.n['secret.'+MAPS[P.id].secret.id])say(MAPS[P.id].secret.hint)}
      if(d<150){s.held=still?s.held+dt:0;nearby=G.used[s.key]?'You have been in here tonight':still?'Somebody has left the door on the latch':'Stand still by the door';if(s.held>1.1&&!G.used[s.key])return enter(s)}else s.held=0}
    else if(s.type==='shrine'){if(G.used[s.key])continue;if(d<92){s.held=still?s.held+dt:Math.max(0,s.held-dt*2);nearby='Stand still to kneel at the shrine';if(s.held>=1.5){G.used[s.key]=1;s.held=0;bless(s)}}else s.held=0}
    else if(d<120){if(G.used[s.key])continue;const n=RITUAL_GLASS,busy=G.boss||G.rite||G.king||nextBoss()-G.t<22,ok=G.glass>=n&&!busy,b=bossName(MAPS[P.id].ritual);s.held=ok&&still?s.held+dt:0;
      nearby=G.glass<n?`The circle is cold. It wants ${n} pieces of lamp glass, and you have ${G.glass}`:busy?'The circle will not light while something else is so near':`Stand still in the circle to call ${b}`;if(s.held>1.6){G.glass-=n;G.used[s.key]=1;call(s)}}
    else s.held=0}}
const nextBoss=()=>P.bosses[G.bossN]?.[0]??1e9;
function bless(s){const k=pick(Object.keys(BLESSINGS)),b=BLESSINGS[k];G.bless={id:k,t:b.secs,m:b.secs};if(k==='moss')mend(G.max*.4);G.vigil=k==='vigil'?3:0;stats();tell({t:'shrine'});sfx('bell');sfx('ready');badge(b.icon,b.name,'The shrine answers');toast(b.text);
  G.fx.push({k:'rise',t:.7,m:.7});burst(s.x,s.y-60,22,'#7dffd8',190);G.known=1;const far=siteOf('secret')[0];if(far&&!save.n['secret.'+MAPS[P.id].secret.id])after(2.6,()=>say(MAPS[P.id].secret.hint+' The shrine has marked it on your map.'));
  const k2=waveNow();for(let i=0;i<7+(G.t/90|0);i++){const a=i/7*TAU+.4;foe(oneOf(k2),s.x+Math.cos(a)*180,s.y+Math.sin(a)*150,{rise:.9})}}
// Strength of a boss at any minute, following the three that come by themselves.
const bossHp=t=>{const L=[[0,HARD.first*.6],[180,HARD.first],[360,HARD.second],[600,HARD.last]];if(t>=600)return HARD.last;let i=0;while(t>L[i+1][0])i++;const u=(t-L[i][0])/(L[i+1][0]-L[i][0]);return L[i][1]*(L[i+1][1]/L[i][1])**u};
function call(s){const k=MAPS[P.id].ritual;tell({t:'ritual',boss:k});say('You feed the glass to the circle, one piece at a time. It says a name.');G.arena={key:s.key,x:s.x,y:s.y+10,r:430,t:0};summon(k,s.x,s.y-40,'boss',bossHp(G.t)*.85,e=>{if(!e)return;e.called=1})}
// While the called one lives, or the Very Boss, a ring of fire holds you both.
function ringOut(){const a=G.arena;if(!a)return;G.arena=null;for(let i=0;i<24;i++){const b=i/24*TAU;puff(a.x+Math.cos(b)*a.r,a.y+Math.sin(b)*a.r*.8,1)}}
function arenaStep(dt){const a=G.arena;a.t+=dt;if(!G.boss&&!G.rite)return ringOut();
  const dx=G.x-a.x,dy=(G.y-a.y)/.8,d=Math.hypot(dx,dy);if(d>a.r-14){const k=(a.r-14)/d;G.x=a.x+dx*k;G.y=a.y+dy*k*.8}const b=G.boss;if(b){const ex=b.x-a.x,ey=(b.y-a.y)/.8,q=Math.hypot(ex,ey);if(q>a.r){b.x=a.x+ex/q*a.r;b.y=a.y+ey/q*a.r*.8}}}
function relicFrom(how,x,y){const r=RELICS.find(r=>r.map===P.id&&r.how===how);if(r&&!save.relics.includes(r.id)){const o=free(x,y);G.drops.push({k:'relic',id:r.id,x:o.x,y:o.y,t:0})}else gold(x,y)}
function takeRelic(p){const r=RELIC.get(p.id);if(!r)return;if(!save.relics.includes(r.id))save.relics.push(r.id);if(!save.relic)save.relic=r.id;tell({t:'relic',id:r.id});G.arts=RELIC.get(save.relic)?.gift||{};stats();store();sfx('found');sfx('ready');badge('relic',r.name,'Relic found');say(r.lore);G.fx.push({k:'rise',t:.8,m:.8});burst(G.x,G.y,26,'#ffdf94',200)}

/* ---- hidden rooms: the night waits outside while you are in one ---- */
const ROOMS={
  cellar:{style:'planks',col:['#4a3629','#54402f','#3f2e24'],wall:['#2a2028','#3b2d36'],props:[['shelf',-170,-96],['barrel',170,-80],['barrel',206,-64],['crate',188,-20],['barrel',-214,60],['urn',214,70]]},
  clock:{style:'cogs',col:['#5a4630','#654f36','#4f3d2a'],wall:['#4a3a2a','#6a5236'],props:[['crate',-190,-70],['barrel',-206,-24],['stall',160,-60],['crate',214,60],['shelf',-60,-104]]},
  hollowoak:{style:'rings',col:['#8a5f3a','#9a6c42','#7a5232'],wall:['#4a2f22','#5f3d2a'],props:[['shroom',-190,-40],['stub',180,-70],['shroom',206,50],['stub',-170,80]]},
  garden:{style:'grass',col:['#4f8a52','#5a9a5a','#468048'],wall:['#6f7a76','#93a39a'],props:[['willow',-180,-50],['wreath',150,-90],['wreath',190,-60],['oak',200,50],['angel',-60,-90]]},
  wreck:{style:'planks',col:['#5f6a78','#6a7684','#535e6c'],wall:['#3a4a5c','#4f6276'],props:[['stall',0,-66],['barrel',-206,-60],['crate',206,-50],['barrel',-190,70],['crystal',210,60]]},
  belfry:{style:'stone',col:['#655a7e','#6d6286','#5b5172'],wall:['#3b3252','#54496e'],props:[['column',-190,-60],['column',190,-60],['urn',-200,70],['urn',200,70],['column',-80,-90],['column',80,-90]]},
  dome:{style:'stars',col:['#1c2650','#222e5c','#182046'],wall:['#28345c','#3f4f80'],props:[['pillar',-200,-60],['pillar',200,-60],['armillary',-110,-70],['telescope',120,-60],['starjar',-210,60],['starjar',210,60]]},
  kiln:{style:'cogs',col:['#5a2e1c','#6b3a22','#4a2214'],wall:['#3a1c14','#5a2e1c'],props:[['barrel',-190,-70],['urn',170,-80],['crate',-210,50],['boulder',200,-30],['urn',-60,-100],['barrel',210,70]]},
  lensbed:{style:'stars',col:['#18263a','#20324c','#122030'],wall:['#243a52','#3a5a78'],props:[['pillar',-200,-60],['pillar',200,-60],['starjar',-140,-70],['armillary',120,-60],['crystal',-210,60],['crystal',210,60],['shelf',0,-100]]},
  vestry:{style:'stone',col:['#2a3a4a','#34485c','#203040'],wall:['#223040','#3a5064'],props:[['column',-190,-60],['column',190,-60],['urn',-200,70],['urn',200,70],['angel',0,-90],['tomb',-120,-40],['tomb',120,-40]]}
};
const ROOMW=270,ROOMH=170; // half sizes
function enter(s){const k=MAPS[P.id].secret,first=!save.n['secret.'+k.id];G.used[s.key]=1;G.room={id:k.id,bx:s.x,by:s.y+120,t:0};LAND.delete(gk(1000,0));G.bad.length=0;G.shots.length=0;
  G.x=ROOMX;G.y=ROOMY+ROOMH-70;G.kick=0;tell({t:'secret',id:k.id});sfx('found');toast(k.name);if(first)badge('lens',k.name,'Hidden place found');say(k.found);
  relicFrom('secret',ROOMX,ROOMY-30);gold(ROOMX-90,ROOMY+10);lantern(ROOMX+90,ROOMY+10,true);for(let i=0;i<14;i++)drop('coin',ROOMX+rnd(170,-170),ROOMY+rnd(90,-30));store()}
function roomLand(c){const r=ROOMS[G?.room?.id];if(!r)return;for(const[a,x,y]of r.props){const t=THINGS[a];c.solid.push({k:'room',a,c,x:ROOMX+x,y:ROOMY+y,r:t.r,w:t.w,h:t.h,tall:t.tall,home:1,on:1,brk:0,f:1,gone:false})}}
function roomStep(dt){const r=G.room;r.t+=dt;G.x=clamp(G.x,ROOMX-ROOMW+18,ROOMX+ROOMW-18);G.y=clamp(G.y,ROOMY-ROOMH+46,ROOMY+ROOMH-26);nearby=r.t>1?'The night waits outside. Take the stairs when you are ready':'';
  if(r.t>1&&Math.hypot(G.x-ROOMX,G.y-(ROOMY+ROOMH-24))<24)leaveRoom()}
function leaveRoom(){const r=G.room;for(const p of G.drops)if(p.x>ROOMX-640&&!p.got){p.x=r.bx+rnd(40,-40);p.y=r.by+rnd(40,0)}G.room=null;Object.assign(G,free(r.bx,r.by));G.inv=2;sfx('fall');wayAt=-9}

/* ---- some nights, things happen by themselves ---- */
const HAPPEN={
  moon(e){G.moonlit=e.t;sfx('ready')},
  lanterns(){const a=rnd(TAU),c=Math.cos(a),s=Math.sin(a);for(let i=0;i<12;i++){const b=i-5.5;G.drops.push({k:i%3?'coin':'light',x:G.x-c*340-s*b*46+rnd(20,-20),y:G.y-s*300+c*b*46+rnd(20,-20),t:0,vx:c*62,vy:s*62,life:13})}sfx('lamp')},
  flight(){const a=rnd(TAU),c=Math.cos(a),s=Math.sin(a),R=Math.hypot(VW,VH)/2+40;for(let i=0;i<44;i++){const b=rnd(420,-420),q=R+i*13;foe('moth',G.x-c*q-s*b,G.y-s*q+c*b,{vx:c*190,vy:s*190})}},
  peddler(e){const a=rnd(TAU),p=free(G.x+Math.cos(a)*190,G.y+Math.sin(a)*150);e.x=p.x;e.y=p.y;puff(p.x,p.y,6);sfx('bell')},
  stray(e){const a=rnd(TAU),p=free(G.x+Math.cos(a)*230,G.y+Math.sin(a)*180);e.x=p.x;e.y=p.y;e.a=a;sfx('gem')},
  hush(e){G.hush=e.t;sfx('snuff')}
};
function happenStep(dt){if(G.moonlit>0)G.moonlit-=dt;if(G.hush>0)G.hush-=dt;const e=G.ev;
  if(!e){if(G.t>G.evAt&&!G.boss&&!G.rite&&!G.arena&&nextBoss()-G.t>20){const l=Object.keys(EVENTS).filter(k=>k!==G.lastEv),k=pick(l),v=EVENTS[k];G.lastEv=k;G.ev={id:k,t:v.secs,m:v.secs};HAPPEN[k](G.ev);toast(v.name,true);after(1.4,()=>say(v.text))}return}
  e.t-=dt;
  if(e.id==='peddler'){const d=Math.hypot(G.x-e.x,G.y-e.y);if(d<70){nearby=G.coins>=30?'Stand still to buy from the sack, 30 coins':'The peddler wants 30 coins. You have '+Math.floor(G.coins);e.held=G.coins>=30&&!(G.mx||G.my)?(e.held||0)+dt:0;if(e.held>1){G.coins-=30;const c=modCard(['rare','rare','epic','legendary'][Math.random()*4|0]);grant(c);sfx('buy');badge(c.ic,c.name,`From the peddler, ${c.tag.toLowerCase()}`);toast(c.desc);e.t=0}}}
  if(e.id==='stray'){const dx=e.x-G.x,dy=e.y-G.y,d=Math.hypot(dx,dy)||1;e.a+=rnd(5,-5)*dt+(calm?0:Math.sin(e.t*3)*dt*2);const run=d<190?1:.35,v=G.spd*.93*run;if(d<190)e.a=Math.atan2(dy,dx)+Math.sin(e.t*4)*.7;e.x+=Math.cos(e.a)*v*dt;e.y+=Math.sin(e.a)*v*dt;Object.assign(e,free(e.x,e.y,8));if(Math.random()<.4&&G.bits.length<240)G.bits.push({x:e.x,y:e.y,vx:0,vy:-20,g:0,t:.5,col:pick(['#ffdf94','#fff','#9fe8ff'])});if(d<30){e.t=0;G.xp+=need(G.lv);burst(e.x,e.y,26,'#ffdf94',240);sfx('found');toast('Caught it. It is warm')}}
  if(e.t<=0){G.ev=null;if(e.x!==undefined)puff(e.x,e.y,5);G.evAt=G.t+rnd(115,75)}}

/* ---- and every place has a trouble of its own ---- */
const hurtAll=(r,k=1)=>(x,y)=>near(x,y,r,(e,dx,dy)=>hurt(e,30*k*hpScale(G.t),'x:trouble',dx,dy,200));
const TROUBLE={
  wisps(d){let at=null,m=640;eachLand(500,500,c=>{for(const f of c.flat){const q=Math.hypot(f.x-G.x,f.y-G.y);if(f.k==='water'&&q>120&&q<m){m=q;at=f}}});const a0=at?0:rnd(TAU);for(let i=0;i<4+(G.t/200|0);i++)G.bad.push({x:(at?at.x:G.x+Math.cos(a0)*420)+rnd(60,-60),y:(at?at.y:G.y+Math.sin(a0)*360)+rnd(40,-40),vx:0,vy:-20,r:8,dmg:d*.8,t:7,wisp:88});sfx('spit',.3)},
  cart(d){const a=rnd(TAU),L=1500,x=G.x+G.mx*90-Math.cos(a)*L/2,y=G.y+G.my*90-Math.sin(a)*L/2;lane(x,y,a,L,30,1.5,d*1.5,{quiet:1,col:DANGER()});sfx('smash');after(1.5,()=>{G.fx.push({k:'cart',x,y,a,len:L,t:.9,m:.9,hit:new Set(),dmg:d*1.5});sfx('dash')})},
  boughs(d){for(let i=0;i<5+(G.t/180|0);i++){const a=rnd(TAU),q=i?rnd(230,40):0;after(i*.16,()=>mark(G.x+Math.cos(a)*q,G.y+Math.sin(a)*q*.8,52,1.35,d,{pal:['#6b4a34','#8fc46a'],s:'crash',then:hurtAll(52)}))}},
  hands(d){for(let i=0;i<3;i++){const a=rnd(TAU),q=i?rnd(170,80):20;const x=G.x+G.mx*60+Math.cos(a)*q,y=G.y+G.my*60+Math.sin(a)*q*.8;mire(x,y,62,5);after(.7,()=>mark(x,y,56,1.5,d*.9,{pal:['#5f6654','#cfe0d4'],s:'mud',then:hurtAll(56,.7)}))}},
  cracks(d){const a=rnd(TAU),c=Math.cos(a),s=Math.sin(a),x=G.x,y=G.y;for(let i=-4;i<5;i++)after((i+4)*.09,()=>mark(x+c*i*78+rnd(14,-14),y+s*i*66+rnd(14,-14),44,1.1,d*.9,{pal:['#a4d2e8','#ffffff'],s:'crash',then:hurtAll(44)}))},
  stars(d){for(let i=0;i<6+(G.t/180|0);i++){const a=rnd(TAU),q=i?rnd(280,60):0;after(i*.22,()=>{const x=G.x+Math.cos(a)*q,y=G.y+Math.sin(a)*q*.8;G.fx.push({k:'star',x,y,t:1.3,m:1.3});mark(x,y,50,1.3,d*1.1,{pal:['#ffcf5c','#ffffff'],s:'boom',then:(x,y)=>{hurtAll(50)(x,y);gem(x,y,2+(G.t/120|0))}})})}},
  gas(d){for(let i=0;i<4;i++){const a=rnd(TAU),q=i?rnd(200,70):0;after(i*.3,()=>mark(G.x+Math.cos(a)*q,G.y+Math.sin(a)*q*.8,58,1.4,d,{pal:['#4f7a44','#b4ff9a'],s:'gas',then:hurtAll(58)}))}},
  ashfall(d){for(let i=0;i<6+(G.t/180|0);i++){const a=rnd(TAU),q=i?rnd(260,50):0;after(i*.12,()=>{const x=G.x+Math.cos(a)*q,y=G.y+Math.sin(a)*q*.8;mark(x,y,54,1.05,d,{pal:['#59331c','#ffb45c'],s:'gas',then:(mx,my)=>{hurtAll(54)(mx,my);if(G.zones.length<90)fire(mx,my,42*G.area,d*.14,2.6,'x:trouble');for(let j=0;j<6;j++)spit({x:mx,y:my,dmg:d*.5},j/6*TAU+rnd(.4),120)}})})}},
  shatter(d){for(let i=0;i<4+(G.t/210|0);i++){const a=rnd(TAU),q=i?rnd(250,40):0;after(i*.18,()=>{const x=G.x+Math.cos(a)*q,y=G.y+Math.sin(a)*q*.8,b=rnd(TAU);lane(x-Math.cos(b)*360,y-Math.sin(b)*300,b,720,14,1.1,d*.9,{own:null,col:'#cfe8ff'});lane(x-Math.cos(b+Math.PI/2)*280,y-Math.sin(b+Math.PI/2)*240,b+Math.PI/2,560,12,1.25,d*.8,{own:null,col:'#9fd8ff'});mark(x,y,40,1.2,d*.7,{pal:['#cfe8ff','#ffffff'],s:'crash',then:(mx,my)=>{for(let j=0;j<10;j++)spit({x:mx,y:my,dmg:d*.45},j/10*TAU,160)}})})}},
  tide(d){const b=rnd(TAU),c=Math.cos(b),s=Math.sin(b),x0=G.x+G.mx*70-c*520,y0=G.y+G.my*70-s*420;for(let i=0;i<5+(G.t>300?2:0);i++){const off=(i-3)*74,x=x0-s*off,y=y0+c*off*.8;lane(x,y,b,1100,24,1.2,d*1.1,{own:null,col:'#5fb0e8'});after(.45+i*.1,()=>{mire(x+c*260,y+s*220,62,4.5);for(const k of['mud','toad'])if(G.foes.length<260&&Math.random()<.35)foe(k,x+c*rnd(500,120),y+s*rnd(420,100),{rise:.6})})}}
};
function troubleStep(dt){for(const b of G.bad)if(b.wisp){const dx=G.x-b.x,dy=G.y-b.y,l=Math.hypot(dx,dy)||1,k=Math.min(1,dt*1.6);b.vx+=(dx/l*b.wisp-b.vx)*k;b.vy+=(dy/l*b.wisp-b.vy)*k}
  for(const f of G.fx)if(f.k==='cart'){const q=(1-f.t/f.m)*f.len,x=f.x+Math.cos(f.a)*q,y=f.y+Math.sin(f.a)*q;near(x,y,34,(e,dx,dy)=>{if(f.hit.has(e))return;f.hit.add(e);hurt(e,60*hpScale(G.t),'x:trouble',Math.cos(f.a),Math.sin(f.a),600)});if(!f.hit.has(G)&&Math.hypot(G.x-x,G.y-y)<38){f.hit.add(G);strike(f.dmg)}}
  if(G.arena||G.king||G.t<G.trAt)return;const T=MAPS[P.id].trouble;if(!G.trSaid){G.trSaid=1;toast(T.text)}G.trAt=G.t+rnd(19,13)-Math.min(5,G.t/120);TROUBLE[T.id](13*harsh(P.dmg)*grim().dmg*(1+G.t/60*HARD.dmg+(G.t/60)**2*HARD.late))}
function wonderStep(dt){const b=G.bless;if(b&&(b.t-=dt)<=0){G.bless=null;G.vigil=0;stats()}siteStep(dt);if(mode!=='play'||G.room)return;happenStep(dt);troubleStep(dt);taskStep();waspStep(dt)}

