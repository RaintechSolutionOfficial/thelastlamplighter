/* ---------- guild tricks: fifty combinations of tools and charms ---------- */
// A trick works while every tool it needs is at level 3 or more and every charm at level 2 or more.
const TRICKS=[
  // two tools
  ['tip','Sparking tip','ember pole','Every sweep of the pole throws embers','Ines Marrow lit her pipe this way, and once a barn.'],
  ['wings','Spitting fireflies','ember ring','Fireflies spit embers at what they touch','They do not like being told to do it.'],
  ['hotglass','Hot glass','ember glow','Embers burst on creatures inside your glow','Do not hold the lantern by the glass.'],
  ['fuse','Lit fuse','ember flask','Embers that cross a fire grow and hit twice as hard','Written very fast, in shaky letters.'],
  ['match','Struck match','ember storm','Lightning scatters embers where it lands','Two people signed this one. Only one has eyebrows.'],
  ['forge','Forged edge','ember moon','Crescents throw a fan of embers as they turn','The smith charged extra to be told nothing.'],
  ['swarm','Stirred swarm','pole ring','Every sweep flings your fireflies far out and back','Hollis Reed called them by name.'],
  ['fan','Fanned light','pole glow','Swinging the pole pushes a wave of light out of your lantern','Swing it like a gate, not a flag.'],
  ['stoke','Stoked fire','pole flask','Sweeping over a fire makes it flare and burn longer','A pole is only a long poker.'],
  ['rod','Lightning rod','pole storm','Swinging the pole calls lightning onto the strongest creature hit','Let go of the pole first. Underlined twice.'],
  ['reap','Return swing','pole moon','Sweeps bat your returning crescents out again','Marrow against Reed, forty-one rounds, no winner.'],
  ['fat','Fat fireflies','ring glow','Your light feeds the fireflies. They grow and burn hotter','Do not overfeed. They remember.'],
  ['strays','Strays','ring flask','Two fireflies circle every fire your flasks start','They were somebody else’s once.'],
  ['sparks','Living sparks','ring storm','Every tenth touch of a firefly brings down lightning','Counted by Odile, who counts everything.'],
  ['escort','Moon escort','ring moon','Two fireflies ride around every crescent','They think it is the real one.'],
  ['lampoil','Lamp oil','glow flask','While you stand close to your own fire, your glow grows wider and hotter','It is only warm if you do not stop.'],
  ['static','Static','glow storm','Every fourth pulse of your glow strikes something inside it with lightning','My hair has not lain flat since.'],
  ['halo','Halo','glow moon','Crescents circle the edge of your glow before you catch them','It looks holy. It is mostly wrist.'],
  ['flash','Flashover','flask storm','Lightning looks for your fires, and blows them up','Stand further back than you think.'],
  ['torch','Dragged fire','flask moon','Crescents that cross a fire trail it behind them','The causeway still has the scorch marks.'],
  ['conduct','Silver conductor','storm moon','Lightning strikes the first creature each crescent cuts','Silver, she wrote, and then a drawing of a bang.'],
  // a tool and a charm
  ['blown','Blown embers','ember bellows','Every fourth shot throws embers in all directions','Works on birthday cakes as well.'],
  ['glass','Burning glass','ember lens','Embers bend toward creatures','Aim is for people without a good lens.'],
  ['ash','Ash cloak','ember coat','When you are hit, embers burst from your cloak','Mended eleven times. Worn every night.'],
  ['wave','Running swing','pole boots','Sweeps made on the move send a cutting wave ahead','Run at it. It will not expect that.'],
  ['arm','Strong arm','pole heart','Sweeps reach further, and hit harder the healthier you are','Eat first. Then the pole.'],
  ['hot','White-hot tip','pole wick','Creatures you sweep keep burning','Leave the end in the lamp until it sings.'],
  ['slip','Slipstream','ring boots','Fireflies circle faster and burn more often while you move','Keep walking and they keep up.'],
  ['honey','Marsh honey','ring salve','Your fireflies’ touch heals you, a little at a time','It is not honey. Do not ask.'],
  ['hatch','Hatchlings','ring lure','Every forty sparks you gather hatch two more fireflies for a while','Tiny. Furious.'],
  ['prints','Bright footprints','glow boots','You leave burning light where you walk','So that somebody could follow me home.'],
  ['thick','Thick light','glow coat','Your glow puts out shots that come close','Light has weight if you wear enough of it.'],
  ['beat','Heartlight','glow heart','Your lantern beats like a heart and throws creatures back. Faster when you are hurt','When it is quiet you can hear which one is yours.'],
  ['focal','Focal point','glow lens','Your glow throws a burning beam at the nearest creature','Also good for reading small print.'],
  ['wind','Fire wind','flask bellows','Your fires keep growing as they burn','Never downwind. Never.'],
  ['split','Split bottle','flask twin','Every flask breaks into three fires','Bought cheap. Not sorry.'],
  ['bait','Bait','flask lure','Creatures nearby are drawn into your fires','They only ever wanted to be warm.'],
  ['ward','Grounded','storm coat','Lightning charges your coat, and a charged coat stops one hit','Wax inside, wire outside, no metal buttons.'],
  ['twice','Twice in one place','storm wick','When lightning defeats a creature, it strikes the same spot again','They say it never does. They have not tried.'],
  ['hang','Hanging moon','moon lens','Crescents hang spinning at the far end of the throw','Hold your breath and it holds too.'],
  ['blood','Harvest moon','moon heart','A crescent that cuts four or more creatures heals you when it comes home','Count what comes back, not what you throw.'],
  // two charms
  ['sidestep','Sidestep','boots coat','You sometimes slip past a hit, more often while moving','Nobody ever hit old Fenn. He was just elsewhere.'],
  ['breath','Second breath','heart salve','You heal quickly while badly hurt','Sit down. Then do not stay down.'],
  ['hands','Quick hands','lure boots','Gathering sparks makes you faster for a moment','First one to the end of the road buys supper.'],
  ['stubborn','Stubborn','coat heart','Once a night, a hit that should finish you does not','No, wrote Tam. Only that. No.'],
  ['bright','Bright eyes','wick lens','You land heavy hits more often, and they hit harder','Look at the thing. Properly. Then swing.'],
  ['atonce','All at once','bellows twin','Every fifty creatures, all your tools go off together','The whole guild at the door, shouting.'],
  // three of a kind
  ['weather','Bad weather','ember flask storm','Every so often the sky opens: lightning everywhere, and every strike leaves a fire','Three names on this one. No dates after it.'],
  ['sky','The whole night sky','ring glow moon','Every so often a spiral of stars flies out of your lantern','For the night the hundredth lamp was lit.'],
  ['hold','Hold the road','pole coat heart','When you are badly hurt, one enormous swing clears the road','Forty of us stood here. Now you.']
].map(([id,name,need,desc,note])=>({id,name,need:need.split(' '),desc,note}));
const TRICK=Object.fromEntries(TRICKS.map(t=>[t.id,t]));
const enough=(k,l)=>l>=(WEAPONS[k]?3:2),levelOf=k=>WEAPONS[k]?held(k)?.lv||0:G.pas[k]||0;
// Some tricks are part of the way one old tool moves. They end when that tool is joined with another, and are not offered again.
const OWN={forge:'moon',hang:'moon',halo:'moon',torch:'moon',reap:'moon',blood:'moon',escort:'moon',conduct:'moon',arm:'pole',fat:'ring',hatch:'ring',blown:'ember',glass:'ember',fuse:'ember',hotglass:'ember',split:'flask',twice:'storm'};
const outworn=t=>{const k=OWN[t.id];return!!k&&!!held(k)&&held(k).id!==k},lostBy=f=>TRICKS.filter(t=>G.tr[t.id]&&WEAPONS[f].from.includes(OWN[t.id]));
// Which tricks work now. New ones are announced, and remembered in the marsh book.
function retrick(quiet){recombine(quiet);G.S={};for(const t of TRICKS)if(G.tr[t.id]&&outworn(t))delete G.tr[t.id];const l=TRICKS.filter(t=>!G.tr[t.id]&&!outworn(t)&&t.need.every(k=>enough(k,levelOf(k))));let fresh=0;for(const t of l){G.tr[t.id]=1;if(!quiet&&!save.tricks[t.id]){save.tricks[t.id]=1;tell({t:'combo',id:t.id,tier:'trick'});fresh++}}
  if(quiet||!l.length)return;if(fresh)store();if(l.length<3)for(const t of l)badge(t.need[0],t.name,fresh?'New guild trick':'Guild trick',0,t.desc);else badge(l[0].need[0],`${l.length} guild tricks`,fresh?`${fresh} new`:'Now working',0,l.map(t=>t.name).join(', '))}
// Tricks a level-up card would complete.
const completes=c=>c.t!=='w'&&c.t!=='p'?[]:TRICKS.filter(t=>!G.tr[t.id]&&!outworn(t)&&t.need.includes(c.id)&&t.need.every(k=>enough(k,levelOf(k)+(k===c.id?1:0))));
const has=id=>G.tr[id],used=id=>{G.tu[id]=(G.tu[id]||0)+1};
const ready=(id,wait)=>{if(!G.tr[id]||G.tc[id]>G.t)return false;G.tc[id]=G.t+wait;used(id);return true};
const st=id=>G.S[id]||=wstat(held(id)); // a tool's numbers, worked out once a tick
const heal=n=>{G.hp=Math.min(G.max,G.hp+n)};
const spark=(x,y,a,dmg,id)=>{if(G.shots.length<170)G.shots.push({k:'ember',x,y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,r:7*G.area,dmg,p:1,t:.9,hit:new Set(),src:'x:'+id,c:tierOf('ember')})};
const fire=(x,y,r,dmg,t,src,evo)=>{const main=src==='flask';let n=0;if(!main)for(const z of G.zones)if(!z.arm&&!z.cloud)n++;if(main||n<44&&G.zones.length<90){const z={x,y,r,r0:r,dmg,t,m:t,b:G.t,tick:0,src,evo,main,c:tierOf('flask')};G.zones.push(z);return z}};
const inFire=(x,y,main,k=1)=>G.zones.find(z=>!z.pale&&!z.arm&&!z.cloud&&!z.well&&z.t>0&&(!main||z.main)&&(z.x-x)**2+(z.y-y)**2<(z.r*k)**2);
const ignite=(e,dmg,src)=>{if(!(e.burn>0)||dmg>=e.bd){e.bd=dmg;e.bs=src}e.burn=3;e.bt??=.5}; // the hotter burn wins
const wave=(r,col)=>G.fx.push({k:'ring',x:G.x,y:G.y,r,t:.4,m:.4,col});

function swept(a,full,R,s,top){ // after every swing of the pole
  if(has('tip')){const d=st('ember').blow*1.2;used('tip');for(let j=full?0:-1;j<(full?5:2);j++)spark(G.x,G.y,full?a+j/5*TAU+rnd(.4):a+j*.25,d,'tip')}
  if(has('swarm')){G.surge=.5;used('swarm')}
  if(ready('fan',.35)){const g=st('glow'),r=135*g.area;wave(r,'#fff2b8');near(G.x,G.y,r,(e,dx,dy)=>hurt(e,g.blow*.35,'x:fan',dx,dy,80))}
  if(has('stoke'))for(const z of G.zones)if(z.main&&(z.stoked||0)<3&&!(z.sAt>G.t)&&Math.hypot(z.x-G.x,z.y-G.y)<R+z.r){z.stoked=(z.stoked||0)+1;z.sAt=G.t+.35;z.t=Math.min(z.t+.7,z.m+1.5);z.r*=1.12;used('stoke');burst(z.x,z.y,8,'#ffb45c',200,300);near(z.x,z.y,z.r,e=>hurt(e,z.dmg*2.3,'x:stoke'))}
  if(top&&ready('rod',.3)){const S=st('storm');after(.08,()=>bolt(top,S.blow*1.9,34*S.area,'x:rod'))}
  if(has('reap'))for(const m of G.shots)if(m.k==='moon'&&m.src==='moon'&&m.back&&!m.re&&!(m.orb>0)&&Math.hypot(m.x-G.x,m.y-G.y)<R+20){m.re=1;m.back=false;m.sp=m.sp0;m.a=Math.atan2(m.y-G.y,m.x-G.x);m.t=3;m.hit.clear();used('reap')}
  if((G.mx||G.my)&&ready('wave',.1)){if(full)a=FACING[G.dir];G.shots.push({k:'wave',x:G.x,y:G.y,a,vx:Math.cos(a)*340,vy:Math.sin(a)*340,r:30*s.area,dmg:s.dmg*.55,p:1e9,t:.75,hit:new Set(),src:'x:wave'})}}
function struck(x,y){ // after every bolt from the storm jar
  if(ready('match',.18)){const d=st('ember').blow*1.2,a=rnd(TAU);for(let i=0;i<4;i++)spark(x,y,a+i/4*TAU,d,'match')}
  if(has('flash')){const z=inFire(x,y,1);if(z&&!(z.fAt>G.t)){z.fAt=G.t+.7;used('flash');boom(z.x,z.y,z.r*1.3,z.dmg*3,'x:flash')}}
  if(has('ward')&&++G.bolts>=18&&!G.ward&&!(G.tc.ward>G.t)){G.bolts=0;G.ward=1;sfx('ward');burst(G.x,G.y,14,'#9fe8ff',160)}}
function touched(e,x,y){ // a firefly burned something
  if(ready('wings',.4))spark(x,y,Math.atan2(y-G.y,x-G.x),st('ember').blow*1.6,'wings');
  if(has('sparks')&&++G.buzz%10===0){const S=st('storm');used('sparks');bolt(e,S.blow*1.9,34*S.area,'x:sparks')}
  if(has('honey')&&++G.dew>=15&&ready('honey',1)){G.dew=0;heal(1);burst(G.x,G.y,3,'#8fc46a',90)}}
function pulsed(w,s,R,inside){ // every pulse of the lantern glow
  w.beats=(w.beats||0)+1;
  if(has('static')&&w.beats%4===0&&inside.length){const S=st('storm');used('static');bolt(pick(inside),S.blow*1.9,34*S.area,'x:static')}
  if(has('thick')){const r=(R*1.3)**2;let n=0;for(const b of G.bad)if(b.t>0&&n<2&&(b.x-G.x)**2+(b.y-G.y)**2<r){b.t=0;n++;used('thick');burst(b.x,b.y,5,'#ff6fa8',110)}}
  if(has('focal')){const e=closest(1)[0];if(e&&Math.hypot(e.x-G.x,e.y-G.y)<290){used('focal');G.fx.push({k:'beam',x:e.x,y:e.y,t:.16,m:.16});hurt(e,s.dmg*4,'x:focal',e.x-G.x,e.y-G.y,30)}}}
function moonStep(s,dt){
  if(s.orb>0){const r=78*st('glow').area;s.orb-=dt;s.oa+=6.5*dt;s.x=G.x+Math.cos(s.oa)*r;s.y=G.y+Math.sin(s.oa)*r;if((s.hc-=dt)<=0){s.hc=.32;s.hit.clear()}s.t=s.orb>0?1:0}
  else if(s.hov>0){s.hov-=dt;if((s.hc-=dt)<=0){s.hc=.3;s.hit.clear()}}
  else{s.sp-=900*dt;
    if(s.sp<0){if(!s.back){s.back=true;s.hit.clear();if(s.deep){s.deep=0;s.dmg*=1.5}if(s.src==='moon'){
          if(has('forge')&&!s.forged){s.forged=1;used('forge');for(let j=-2;j<3;j++)spark(s.x,s.y,s.a+j*.3,st('ember').blow*.85,'forge')}
          if(has('hang')&&!s.hung){s.hung=1;s.hov=.65;s.hc=.3;s.t+=.65;used('hang');return}}}
      const dx=G.x-s.x,dy=G.y-s.y,d=Math.hypot(dx,dy)||1,v=Math.min(620,-s.sp+120);s.x+=dx/d*v*dt;s.y+=dy/d*v*dt;
      if(d<22){s.t=0;if(s.src==='moon'){if(s.cut4?.size>=4&&ready('blood',.5)){heal(1);burst(G.x,G.y,4,'#ff6258',90)}
          if(has('halo')&&!s.orbed){s.orbed=1;s.orb=1.4;s.oa=Math.atan2(s.y-G.y,s.x-G.x);s.hc=0;s.dmg*=.45;s.t=1;used('halo')}}}}
    else{s.x+=Math.cos(s.a)*s.sp*dt;s.y+=Math.sin(s.a)*s.sp*dt}}
  if(s.src!=='moon')return;
  if(has('torch')){if(s.lit===undefined&&inFire(s.x,s.y,1,1.35)){s.lit=.6;s.lt=0;used('torch')}if(s.lit>0){s.lit-=dt;if((s.lt-=dt)<=0){s.lt=.2;const F=st('flask');fire(s.x,s.y,30*F.area,F.blow*.34,1.4,'x:torch')}}}
  if(has('escort')){const d=st('ring').blow*.15;for(const[x,y]of escorts(s))near(x,y,11,e=>{if(G.t-(e.eAt||0)>.35){e.eAt=G.t;used('escort');hurt(e,d,'x:escort',s.vx,s.vy,40)}})}}
const pairAt=(x,y,r,a)=>[0,Math.PI].map(o=>[x+Math.cos(a+o)*r,y+Math.sin(a+o)*r]);
const escorts=s=>pairAt(s.x,s.y,s.r+16,G.t*9),strays=z=>pairAt(z.x,z.y,z.r*1.12,G.t*3.4+z.m);
function trickStep(dt,moving){
  for(const k of['surge','oil','hatch','quick'])G[k]=Math.max(0,G[k]-dt);
  if(moving&&has('slip')){G.slip+=dt*2;used('slip')}
  if(has('lampoil')&&inFire(G.x,G.y,0,1.6)){G.oil=.3;used('lampoil')}
  if(moving&&ready('prints',.28)&&G.zones.length<44)G.zones.push({x:G.x,y:G.y+14,r:26*G.area,r0:26,dmg:st('glow').blow*.3,t:2,m:2,tick:.15,src:'x:prints',pale:1});
  if(has('beat')&&ready('beat',G.hp<G.max/2?2.2:4)){const g=st('glow'),r=165*g.area;wave(r,'#ff8a80');sfx('heart',.3);near(G.x,G.y,r,(e,dx,dy)=>hurt(e,g.blow*1.05,'x:beat',dx,dy,330))}
  if(has('breath')&&G.hp<G.max*.35){heal(2*dt);used('breath')}
  if(has('weather')&&G.foes.length&&ready('weather',14)){const S=st('storm'),F=st('flask'),t=G.foes.filter(e=>!e.dead&&seen(e));sfx('bomb');
    for(let i=0;i<9;i++)after(i*.09,()=>{const e=t.length&&Math.random()<.8?pick(t):{x:G.x+rnd(AW*.8,-AW*.8),y:G.y+rnd(AH*.8,-AH*.8),r:14},x=e.x,y=e.y;bolt(e,S.blow*2.9,46*S.area,'x:weather');fire(x,y,34*F.area,F.blow*.4,2,'x:weather')})}
  if(has('sky')&&G.foes.length&&ready('sky',11)){const d=st('ring').blow*.45;sfx('lure');wave(120,'#9fe8ff');for(let i=0;i<16;i++)after(i*.04,()=>{const a=i/16*TAU*2;G.shots.push({k:'star',x:G.x,y:G.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,w:1.5,r:10*G.area,dmg:d,p:5,t:1.8,hit:new Set(),src:'x:sky'})})}
  if(has('hold')&&G.hp<G.max*.4&&ready('hold',30)){const P=st('pole');G.fx.push({k:'sweep',a:0,full:true,r:270,t:.4,m:.4});G.inv=Math.max(G.inv,1.2);G.shake=.4;sfx('swing');sfx('land');say('Hold the road.');near(G.x,G.y,270,(e,dx,dy)=>hurt(e,P.blow*1.7,'x:hold',dx,dy,800))}}
// Hits that a trick turns aside.
function dodged(){if(Math.random()<(HEROES[G.hero].dodge||0)){G.inv=.45;puff(G.x,G.y+10,7);sfx('toss');return true}
  if(has('sidestep')&&Math.random()<(G.mx||G.my?.18:.08)){used('sidestep');G.inv=.45;puff(G.x,G.y+10,7);sfx('toss');return true}
  if(G.ward){G.ward=0;G.tc.ward=G.t+12;G.inv=.6;used('ward');sfx('zap');wave(90,'#9fe8ff');burst(G.x,G.y,18,'#9fe8ff',220);return true}
  return false}

