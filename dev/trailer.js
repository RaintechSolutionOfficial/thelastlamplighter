// The trailer, shot by shot. dev/trailer.ts loads this into the running game, steps the game's clock by hand and films every step.
// Everything on screen is drawn by the game itself; what is staged is who stands where, and where the camera looks.
(()=>{
const W=1920,H=1080,FPS=60,BEAT=.55;
const out=document.createElement('canvas');out.width=W;out.height=H;const O=out.getContext('2d',{alpha:false,willReadFrequently:true});
const big=document.createElement('canvas');big.width=W*2;big.height=H*2;const B=big.getContext('2d',{alpha:false}); // the picture at twice the size, so that a slow zoom stays sharp
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u),mixN=(a,b,u)=>a+(b-a)*u,pics={};

/* ---- the clocks and the dice belong to the film ---- */
let vt=0,tape=null,loud=1;
const nap=setTimeout.bind(window),realNow=performance.now.bind(performance);
function seed(s){Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const note0=note,hiss0=hiss;
function takeOver(){
  requestAnimationFrame=()=>0;performance.now=()=>vt*1000;AC={currentTime:0};save.set.mute=false;
  note=(f,d,o={})=>{tape?.push(['n',vt,f,d,{...o,v:(o.v||.1)*loud}])};hiss=(d,o={})=>{tape?.push(['h',vt,d,{...o,v:(o.v||.1)*loud}])};
  // The camera can leave the hero, and the small bar under the hero can be left out.
  window.CAM={x:0,y:0,bar:0,light:1,glow:1,boss:1,dawn:0};
  const swaps=[['cx=R(G.x-VW/2','cx=R(G.x+CAM.x-VW/2'],['cy=R(G.y-VH/2','cy=R(G.y+CAM.y-VH/2'],['by=R(G.y+30)','by=R(G.y+30+CAM.bar)'],['*dim+(calm','*dim*CAM.light+(calm'],['lampX,lampY,96*dim)','lampX,lampY,96*dim*CAM.glow)'],['Math.abs(e.x-G.x)<VW/2+90','Math.abs(e.x-G.x-CAM.x)<VW/2+90'],['Math.abs(e.y-G.y)<VH/2+200','Math.abs(e.y-G.y-CAM.y)<VH/2+200'],['hole(G.boss.x,G.boss.y,190)','hole(G.boss.x,G.boss.y,190*CAM.boss)'],['X.drawImage(light,cx,cy,','X.globalAlpha=1-CAM.dawn;X.drawImage(light,cx,cy,'],['// light sources','X.globalAlpha=1;// light sources']];
  let src=render.toString();for(const[a,b]of swaps){if(!src.includes(a))throw new Error('the picture code has changed: '+a);src=src.replace(a,b)}render=(0,eval)('('+src+')')}
// How big one art pixel is on the screen: 2 is the game's own view, 4 is a close-up.
function lens(p){const k=Math.sqrt(W*H/640000),was=Math.max(2,Math.round(ZOOM*k));PX=p;cv.width=Math.ceil(W/p);cv.height=Math.ceil(H/p);VW=cv.width*2;VH=cv.height*2;WIDE=was/p;AW=VW/2/WIDE+20;AH=VH/2/WIDE+20;light.width=Math.ceil(cv.width/2);light.height=Math.ceil(cv.height/2)}

/* ---- staging ---- */
const hero0=hero,strike0=strike,lampStep0=lampStep;
function stage(map,who,o={}){closePanel();$('#title').hidden=true;$('#hud').hidden=true;save.map=map;save.mott=o.mott||null;LAND.clear();HORDE=null;newRun(who);mode='play';
  Object.assign(G,{t:o.t??240,elite:1e9,swarm:1e9,ringAt:1e9,miniAt:1e9,bandAt:o.bands?0:1e9,evAt:1e9,trAt:1e9,bossN:99,said:99,spawn:o.crowd?0:-1e9,xp:-1e9,lv:o.lv??16,taskAt:1e9});
  if(o.weps)G.weps=o.weps.map(w=>typeof w==='string'?{id:w,lv:6,evo:true,cd:0,mods:{}}:{lv:6,evo:true,cd:0,mods:{},...w});G.pas=o.pas||{};if(o.at)Object.assign(G,free(...o.at));stats();retrick(true);G.hp=G.max*(o.hp??1);
  hero=o.nobody?()=>{}:hero0;strike=o.hurts?strike0:()=>{};lampStep=o.nolamps?()=>{}:lampStep0;Object.assign(CAM,{x:0,y:0,bar:o.bar?0:9999,light:o.light??1,glow:o.nobody?0:1,boss:1,dawn:0});lens(o.px||2);readMove=()=>[0,0]}
// Plays on without filming, so that a shot opens in the middle of things.
function ahead(secs,each){const t=tape;tape=null;for(let i=0;i<secs*60;i++){clock+=1/60;each?.(i/60);tick(1/60)}tape=t}
function tick(dt){G.stop-=dt;if(G.stop<=0){if(mode!=='play')mode='play';step(dt)}}
const stroll=(sp=.55,k=1,a0=0)=>{let t=0;readMove=()=>{t+=1/60;return[Math.cos(a0+t*sp)*k,Math.sin(a0+t*sp)*k]}};
// Street lamps, exactly where the shot wants them.
const LAMPS=[];
function lamps(list,clear=0){LAMPS.length=0;const lo=-3,hi=3,i0=Math.floor(G.x/CH),j0=Math.floor(G.y/CH);for(let j=lo;j<=hi;j++)for(let i=lo;i<=hi;i++){const c=square(i0+i,j0+j);c.lamp=null;if(clear)c.solid=c.solid.filter(s=>!list.some(([x,y])=>Math.abs(s.x-x)<clear+(s.r||s.w)&&Math.abs(s.y-y)<clear*.8+(s.r||s.h)))}
  list.forEach(([x,y],i)=>{const l={k:'film'+i,x,y};square(Math.floor(x/CH),Math.floor(y/CH)).lamp=l;LAMPS.push(l);G.lamps[l.k]=0;G.lampT[l.k]=-99})}

/* ---- the picture that is filmed ---- */
function shootGame(z=1,x=0,y=0){const w=cv.width,h=cv.height,k=W/w;
  if(z===1&&!x&&!y){O.imageSmoothingEnabled=false;O.drawImage(cv,0,0,w,h,0,0,W,Math.round(h*k));return}
  B.imageSmoothingEnabled=false;B.drawImage(cv,0,0,w,h,0,0,W*2,Math.round(h*k*2));O.imageSmoothingEnabled=true;O.imageSmoothingQuality='high';const vw=W*2/z,vh=H*2/z;O.drawImage(big,clamp((W*2-vw)/2+x*2,0,W*2-vw),clamp((H*2-vh)/2+y*2,0,H*2-vh),vw,vh,0,0,W,H)}
const black=a=>{if(a>0){O.globalAlpha=Math.min(1,a);O.fillStyle='#05070f';O.fillRect(0,0,W,H);O.globalAlpha=1}};
const white=(a,col='#fff2c8')=>{if(a>0){O.globalAlpha=Math.min(1,a);O.fillStyle=col;O.fillRect(0,0,W,H);O.globalAlpha=1}};
// The foot of the picture goes dark, so that words can be read over a busy night.
let shadeG;function shadeFoot(a=1,top=.52){const g=O.createLinearGradient(0,H*top,0,H);g.addColorStop(0,'#05070f00');g.addColorStop(1,'#05070fe0');O.globalAlpha=a;O.fillStyle=g;O.fillRect(0,H*top,W,H*(1-top)+1);O.globalAlpha=1}
// Letters come up one after another, in whole steps, as everything in the game does. `t` is the time since they began, `end` when they go.
function words(s,t,o={}){if(t<0||t>(o.end??99)+.2)return;const size=o.size||92,x=o.x??W/2,y=o.y??H*.84,font=(o.thin?'400 ':'700 ')+size+'px '+(o.thin?'"Jersey 15"':'"Pixelify Sans"'),bye=clamp((t-(o.end??99))/.2,0,1);O.font=font;O.textBaseline='alphabetic';O.textAlign='left';const w=O.measureText(s).width,x0=o.left?x:x-w/2,gap=o.gap??.028;
  for(let i=0;i<s.length;i++){const u=clamp((t-i*gap)/.12,0,1);if(u<=0)break;if(s[i]===' ')continue;const q=Math.ceil(u*3)/3,px=Math.round(x0+O.measureText(s.slice(0,i)).width),py=Math.round(y+(1-q)*size*.2);O.globalAlpha=q*(1-bye);const e=Math.max(4,Math.round(size*.055));
    O.fillStyle='#05070f';for(const[a,b]of[[e,e],[-e/2,0],[e/2,0],[0,-e/2],[0,e/2]])O.fillText(s[i],px+a,py+b);O.fillStyle=o.col||'#f6eeda';O.fillText(s[i],px,py)}O.globalAlpha=1}
// A small picture and a name, low on the left.
function tag(ic,name,t,o={}){if(t<0)return;const u=Math.ceil(clamp(t/.1,0,1)*3)/3,x=96-(1-u)*40,y=H-150;O.globalAlpha=u;let tx=x;if(ic){O.imageSmoothingEnabled=false;O.fillStyle='#05070f';O.fillRect(x-6,y-6,108,108);O.fillStyle='#24405a';O.fillRect(x,y,96,96);const im=typeof ic==='string'?icon(ic,24):ic,k=Math.floor(84/Math.max(im.width,im.height)*2)/2||84/im.width,w=im.width*k,h=im.height*k;O.drawImage(im,Math.round(x+48-w/2),Math.round(y+48-h/2),w,h);tx=x+124}
  O.globalAlpha=1;words(name,t,{left:1,x:tx,y:y+70,size:o.size||68,gap:.012,...o})}

/* ---- the shots ---- */
// A fight already going on: a full crowd that never runs out, and a hero who keeps walking.
const STRONG={twin:1,lens:3,bellows:3,wick:2};
let HORDE=null;
const kindsOf=m=>Object.keys(PLACES[m].waves[Math.min(6,PLACES[m].waves.length-1)]);
function horde(n,kinds,o={}){HORDE={n,kinds};for(let i=0;i<n;i++){const x=rnd(VW*.55,-VW*.55),y=rnd(VH*.6,-VH*.6);if(Math.hypot(x,y)<(o.r0??95)){i--;continue}foe(pick(kinds),G.x+x,G.y+y)}}
function refill(){if(!HORDE)return;for(let n=HORDE.n-G.foes.length,i=0;i<Math.min(n,6);i++){const a=rnd(TAU),r=Math.hypot(VW,VH)/2+20;foe(pick(HORDE.kinds),G.x+Math.cos(a)*r*rnd(1,.86),G.y+Math.sin(a)*r*rnd(.8,.62))}}
// `lead` is how long the tools have been at work when the shot opens; `wait` is how long after that they first go off.
function open(r){for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=landAt(G.x+i*CH,G.y+j*CH);c.solid=c.solid.filter(s=>Math.hypot(s.x-G.x,s.y-G.y)>r+(s.r||s.w))}}
function fight(map,who,weps,o={}){stage(map,who,{bar:1,t:260,weps,pas:STRONG,px:3,...o});open(o.open??90);stroll(o.sp??.6,o.walk??.9,o.a0??0);for(const w of G.weps)w.cd=9e9;horde(o.n??130,o.kinds||kindsOf(map),o);ahead(.5,refill);for(const w of G.weps){w.cd=o.wait||0;w.lit=0}ahead(o.lead??.1,refill)}
const tool=(id,at,map,who,o={})=>({id:'w_'+id,at,len:o.len||2,loud:o.loud??.6,seed:o.seed||at*3+1,set(){fight(map,who,[{id,...o.w}],o)},each:refill,draw(t){render();shootGame();shadeFoot(.85,.62);tag(id+'*',WEAPONS[id].name,t);if(o.say)words(o.say(),t-.05,{thin:1,y:200,size:150,col:'#ffdf94',gap:.02});if(o.flash)white(1-t/.3)}});
const place=(map,at,len,who,o={})=>({id:'p_'+map,at,len,loud:.5,seed:o.seed||at*5+2,set(){fight(map,who,o.weps||[HEROES[who].wep],o);G.ult=1;ultimate();ahead(o.late??.25,refill)},each:refill,draw(t){render();shootGame();shadeFoot(.85,.62);tag(emblem(PLACES[map].em,48),PLACES[map].name,t);if(o.say)words(o.say(),t-.05,{thin:1,y:200,size:150,col:'#ffdf94',gap:.02})}});
const boss=(kind,at,map,who,o={})=>({id:'b_'+kind,at,len:o.len||2,loud:.75,seed:o.seed||at*7+3,set(){fight(map,who,o.weps||[HEROES[who].wep],{n:26,walk:.5,px:4,open:190,...o});HORDE=null;const e=foe(kind,G.x+(o.bx??70),G.y-(o.by??95),{hp:9e5});G.boss=e;e.cd=o.cd??.2;if(o.turn!==undefined)e.turn=o.turn;ahead(o.late??1.2)},draw(t){render();shootGame(1.02+t*.05,30,-30);shadeFoot(.9,.6);tag(null,bossName(kind),t,{size:92})}});
// A level-up with two tools at level six, so that the game offers to join them.
function joinCard(){stage('marsh','wren',{px:3,t:372,bar:1,lv:19});G.weps=['post','beacon','ember','ring'].map((id,i)=>({id,lv:[6,6,5,4][i],cd:9,mods:{}}));G.pas={wick:3,lens:2,bellows:2};G.coins=164;G.kills=1204;G.pts=48210;G.ult=.6;stats();retrick(true);G.hp=G.max*.8;horde(110,kindsOf('marsh'));for(let i=0;i<40;i++){clock+=1/60;tick(1/60)}G.xp=need(G.lv)*.98;document.body.classList.add('out');$('#hud').hidden=false;cv.style.width=W+'px';cv.style.height=H+'px';hudFace();hudSlots();hud();render();for(const s of['#badge','#toast','#say','#shout','#intro','#near'])if($(s))$(s).style.display='none';levelUp()}
const SHOTS=[
  // Three lamps by a road. Somebody is putting them out.
  {id:'out',at:0,len:9,loud:.9,set(){stage('marsh','wren',{nobody:1,nolamps:1,t:30,px:4,light:.001});lamps([[-300,-12],[4,14],[300,-12]],150);for(const i of[0,1,2]){G.lamps[LAMPS[i].k]=1;G.lampT[LAMPS[i].k]=-99}CAM.y=-34},
    each(t){[[2,3.4],[0,5],[1,6.6]].forEach(([i,b])=>{const s=t-b*BEAT,l=LAMPS[i];if(s>-.3&&s<0)G.lampT[l.k]=G.t-(Math.sin(s*70)>0?.2:9);if(s>=0&&G.lamps[l.k]){G.lamps[l.k]=0;SFX.snuff();puff(l.x,l.y-73,7,'#8fa8a4')}})},
    draw(t){render();shootGame(1+t*.012);black(1-t/1.1);words('Somebody is putting out the lamps.',t-1.0*BEAT,{end:4.6*BEAT})}},
  // The one who does it, in front of the moon. Then the last light on the road.
  {id:'moon',at:9,len:11,loud:0,set(){G=null;mode='title';lens(2);save.sel='wren';save.mott=null;clock=20;sceneKey='';renderTitle()},
    draw(t){renderTitle();const k=ease((t-2.5)/1.6),S=scenery,z=mixN(2.05-t*.03,1.02+Math.max(0,t-4.1)*.02,k),fx=(S.M.x-W/4)*2,fy=(S.M.y-H/4)*2;shootGame(z,mixN(fx,200,k),mixN(fy-10,60,k));black(1-t/.9);shadeFoot(1-k,.6);
      words('Every lamp on the road has gone out',t-.4,{end:2.4,y:H*.93});words('but yours.',t-4.0,{x:W*.27,y:H*.5,size:150,col:'#ffdf94',gap:.05})}},
  // Alone, and then not.
  {id:'alone',at:20,len:4,loud:.8,set(){stage('marsh','wren',{px:4,t:60,at:[0,0]});readMove=()=>[.62,.1];ahead(.6)},
    each(t){if(!this.up&&t>.45){this.up=1;for(let i=0;i<15;i++){const a=i/15*TAU+.2;foe(['hollow','mud','hollow','shade'][i%4],G.x+60+Math.cos(a)*rnd(330,240),G.y+Math.sin(a)*rnd(215,165),{rise:.7}).spd*=.5}SFX.hollow(-.4);SFX.hollow(.5)}},
    draw(t){render();shootGame(1+t*.05);shadeFoot(.6,.6);words('Keep moving.',t-.55,{size:120});white((t-2.08)/.12,'#ffffff')}},
  // First light.
  {id:'fight',at:24,len:8,loud:.75,set(){fight('marsh','wren',['ember','ring'],{n:190,r0:80,kinds:['hollow','moth','mud','beetle','bat','toad'],lead:.05});G.ult=1;ultimate()},each:refill,
    draw(t){render();shootGame(1.1-Math.min(.1,t*.05));white(1-t/.25,'#ffffff');shadeFoot(clamp((t-1)/.4,0,1)*.95,.6);words('You walk. Your weapons do the rest.',t-1.1,{y:H*.92})}},
  tool('storm',32,'town','odile',{say:()=>WEAPON_IDS.length+' weapons',lead:0,wait:.12}),
  tool('thorn',34,'ice','alder',{lead:0,wait:.2}),
  tool('beacon',36,'shore','ines',{lead:0,wait:.18}),
  tool('scythe',38,'yard','morrow',{lead:.3}),
  tool('rocket',40,'wood','fenn',{lead:.55}),
  tool('pipe',42,'yard','sable',{lead:.7,seed:9}),
  // Two become one: the card as the game shows it, then what it makes.
  {id:'join',at:44,len:3,loud:.9,frozen:1,ui:{cards:joinCard},set(){this.p=0},
    each(t){if(!this.p){this.p=1;SFX.level()}if(this.p<2&&t>.8){this.p=2;SFX.ui()}if(this.p<3&&t>1.15){this.p=3;SFX.evolve()}},
    draw(t){const im=pics.cards,q=im.width/W,[px,py,pw,ph]=pics.panel,[x,y,w,h]=pics.card,z=(840/ph)*(1+t*.015+ease((t-1.2)/.4)*.3),X0=px+pw/2-W/2/z,Y0=py+ph/2-(H/2-70)/z;O.fillStyle='#05070f';O.fillRect(0,0,W,H);O.imageSmoothingEnabled=true;O.imageSmoothingQuality='high';O.drawImage(im,X0*q,Y0*q,W/z*q,H/z*q,0,0,W,H);
      if(t>.8){const g=6;O.strokeStyle='#ffdf94';O.lineWidth=(t*8|0)%2?14:8;O.strokeRect((x-X0)*z-g,(y-Y0)*z-g,w*z+g*2,h*z+g*2)}shadeFoot(1,.8);words('Join two. Make something new.',t-.1,{y:H*.955,size:92,gap:.018});black(1-t/.12);white((t-1.4)/.25,'#fff2c8')}},
  tool('lighthouse',47,'marsh','wren',{len:3,lead:.35,flash:1}),
  tool('kettle',50,'vault','tock',{lead:1.05}),
  tool('basilisk',52,'wood','posy',{lead:.9}),
  // Everybody who carries a lantern.
  {id:'heroes',at:54,len:8,loud:.8,set(){G=null;mode='title';lens(2);clock=3;this.n=0},each(t){const n=Math.min(HERO_IDS.length,Math.floor(t/(BEAT/2))+1);while(this.n<n){const i=this.n++;run([[0,3,7,10,12,15,19,22,24,27,31,36][i]],.05,.4,{v:.09,rv:.5});hiss(.2,{v:.12,f:500,to:2400,a:.03})}},
    draw(t){O.fillStyle='#070b16';O.fillRect(0,0,W,H);O.imageSmoothingEnabled=false;const k=6,cw1=W/6.4,all=t>HERO_IDS.length*BEAT/2;HERO_IDS.forEach((id,i)=>{const row=i/6|0,x=W/2+(i%6-2.5)*cw1,y=row?970:560,s=t-i*BEAT/2;if(s<0)return;const gx=x,gy=y-120,r=300*Math.min(1,.4+s*3)*(1+.02*Math.sin(clock*7+i));O.globalCompositeOperation='lighter';O.globalAlpha=.55;O.drawImage(GL.warm,gx-r*.55,gy-r*.55,r*1.1,r*1.1);O.globalAlpha=.8;O.drawImage(GL.lamp,gx-r,gy-r,r*2,r*2);O.globalCompositeOperation='source-over';O.globalAlpha=1;
      const an=all?'victory':s<.5?'cast':'idle',A=ANIMS[an],f=Math.floor((all?t-HERO_IDS.length*BEAT/2:s)*A.fps),im=figure(id,'s',an,A.loop?f%A.frames:Math.min(A.frames-1,f));if(s<.07)O.globalAlpha=.6;O.drawImage(im,Math.round(x-HERO_X*k),Math.round(y-HERO_Y*k),HERO_W*k,HERO_H*k);O.globalAlpha=1;words(HEROES[id].name.split(' ')[0],s-.03,{thin:1,x,y:y+58,size:52,col:HEROES[id].col,gap:.01})});
      words(HERO_IDS.length+' lamplighters',t-.1,{thin:1,y:150,size:150,col:'#ffdf94'});black(1-t/.15)}},
  place('marsh',62,1.5,'wren',{say:()=>ROUTE.length+' places',late:.3}),
  place('town',63.5,1.5,'bram'),place('wood',65,1.5,'posy',{late:.5}),place('yard',66.5,1.5,'hollis',{late:.5}),place('ice',68,1.5,'alder',{late:.4}),place('shore',69.5,1.5,'ines',{late:.4}),place('vault',71,1.5,'odile',{late:.5}),
  // The one who puts them out.
  {id:'snuffer',at:72.5,len:8,loud:.95,set(){stage('marsh','wren',{px:4,t:30,at:[0,60],nolamps:1,light:.62});lamps([[-300,-12],[4,-150],[300,-12]],150);G.dir='n';summon('snuffer',0,-70,'boss',9e5);CAM.y=-70;ahead(.63)},
    draw(t){CAM.y=-70-ease(t/3)*30;render();shootGame(1+ease((t-1)/3)*.22,0,-60*ease((t-1)/3));black(1-t/.35);shadeFoot(clamp((t-1.9)/.4,0,1),.6);words('He was a lamplighter once.',t-2.15,{y:H*.93,size:104})}},
  boss('queen',80.5,'town','bram'),boss('king',82.5,'wood','fenn'),boss('cinder',84.5,'shore','alder'),boss('astrarch',86.5,'vault','sable'),
  // The end of the night.
  {id:'last',at:88.5,len:8,loud:.8,set(){fight('marsh','wren',['ember','ring'],{n:60,hp:.17,t:596,lead:.4,walk:.35,a0:3});HORDE={n:60,kinds:kindsOf('marsh')};G.arena={key:'very',x:G.x,y:G.y+8,r:330,t:5,type:'very'};const e=foe('snuffer',G.x+210,G.y+10,{hp:9e5});G.boss=e;e.cd=.3;e.phase=2;ahead(.7);G.hp=G.max*.17;G.t=596;this.d=0},
    each(t){refill();G.hp=G.max*(.17-.02*t);if(!this.d&&t>2.75){this.d=1;G.ult=1;ultimate()}if(this.d<2&&t>3.98){this.d=2;hurt(G.boss,1e12,'ember',0,-1,0)}},speed:t=>t>2.75&&t<3.3?.35:1,
    draw(t){render();shootGame(1.04+t*.03);shadeFoot(.95,.6);words(mmss(596+Math.min(4,t)),9,{y:210,size:190,col:t>=4?'#ffdf94':'#f6eeda',thin:1});words('Keep it burning for ten minutes',t-.25,{y:H*.92});white((t-4)/.4,'#fff2c8')}},
  // Morning: the same three lamps.
  {id:'dawn',at:96.5,len:9.5,loud:1,set(){stage('marsh','wren',{px:4,t:30,at:[-430,34],light:.8});G.spd=188;lamps([[-300,-12],[4,14],[300,-12]],150);let t=0;readMove=()=>[t<9?1:0,0];G.dir='e'},
    each(t){const y=G.x<-150?22:G.x<150?52:22;readMove=()=>[.98,clamp((y-G.y)/40,-.4,.4)]},
    draw(t){CAM.x=-G.x;CAM.y=-34-G.y;CAM.dawn=ease((t-1)/3.4)*.7;render();shootGame(1.06-Math.min(.06,t*.012));const d=ease((t-1)/3.6);const g=O.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff9e8a');g.addColorStop(.55,'#ffc890');g.addColorStop(1,'#7a86b8');O.globalCompositeOperation='soft-light';O.globalAlpha=.8*d;O.fillStyle=g;O.fillRect(0,0,W,H);O.globalCompositeOperation='screen';const q=O.createLinearGradient(0,0,0,H*.85);q.addColorStop(0,'#ff8f86');q.addColorStop(1,'#ff8f8600');O.globalAlpha=.34*d;O.fillStyle=q;O.fillRect(0,0,W,H);O.globalCompositeOperation='source-over';O.globalAlpha=1;white(1-t/.5,'#fff2c8');words('and you will see the morning.',t-.6,{y:H*.9});black((t-lengthOf(this)/FPS+.35)/.35)}},
  {id:'end',at:106,len:13,loud:0,set(){G=null;mode='title';lens(2);save.sel='wren';clock=40;sceneKey='';renderTitle()},
    draw(t){renderTitle();shootGame(1.02+t*.004,60,20);black(1-t/.6);const g=O.createLinearGradient(0,0,W*.62,0);g.addColorStop(0,'#05070fd0');g.addColorStop(1,'#05070f00');O.fillStyle=g;O.fillRect(0,0,W,H);
      const u=Math.ceil(clamp((t-.3)/.2,0,1)*4)/4;O.globalAlpha=u;O.imageSmoothingEnabled=true;O.drawImage(pics.logo,96,170,230,230);O.globalAlpha=1;words('The last',t-.4,{left:1,x:340,y:300,size:128,gap:.02});words('lamplighter',t-.6,{left:1,x:112,y:500,size:138,gap:.02});
      words('Play it free, right in your browser',t-1.7,{thin:1,left:1,x:118,y:640,size:64,gap:.012});words('thelastlamplighter.vercel.app',t-2.4,{thin:1,left:1,x:118,y:730,size:72,col:'#ffdf94',gap:.012});black((t-lengthOf(this)/FPS+1.2)/1)}},
];
const byId=id=>SHOTS.find(s=>s.id===id);

/* ---- filming ---- */
const startOf=s=>Math.round(s.at*BEAT*FPS),lengthOf=s=>Math.round((s.at+s.len)*BEAT*FPS)-startOf(s);
async function roll(s,onFrame){const n=lengthOf(s),f0=startOf(s);seed(s.seed||7+s.at);for(const k in last)delete last[k];combo=0;comboAt=0;loud=s.loud??1;tape=null;vt=f0/FPS;await s.set();tape=[];
  for(let f=0;f<n;f++){const t=f/FPS;vt=(f0+f)/FPS;const dt=(s.speed?.(t)??1)/FPS;clock+=dt;s.each?.(t,dt);if(G&&!s.frozen)tick(dt);O.globalAlpha=1;O.globalCompositeOperation='source-over';s.draw(t,f/n);await onFrame(f,f0+f,n)}
  const got=tape;tape=null;return got}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
/* ---- the music: the game's own instruments, and in the loud parts the game's own tune, written out to the cuts ---- */
const TOTAL=()=>Math.max(...SHOTS.map(s=>s.at+s.len))*BEAT;
function score(at,play){ // at(beat, fn) runs fn when the film reaches that beat
  const A=220,o0=()=>({bus:musBus}),n=(b,s,len,v,o={})=>at(b,()=>play.note(semi(A,s),len*BEAT,{...o0(),v,...o}));
  const pad=(b,ch,len,v=.03,o={})=>{for(const s of ch)for(const d of[-7,7])n(b,s-12,len,v,{type:'sawtooth',lp:380,lpTo:900,a:Math.min(1.2,len*.2),det:d,rv:.4,...o})};
  const boom=(b,v=.5)=>{n(b,-24,3,v,{type:'sine',to:26,rv:.3});at(b,()=>play.hiss(1.1,{...o0(),v:v*.5,f:900,to:60,type:'lowpass',rv:.5}))};
  const crash=(b,v=.16)=>at(b,()=>play.hiss(1.5,{...o0(),v,f:7000,to:2600,type:'highpass',rv:.4}));
  const rise=(b,len,v=.16)=>at(b,()=>play.hiss(len*BEAT,{...o0(),v,f:260,to:7000,q:1.1,a:len*BEAT*.93,rv:.3}));
  const kick=(b,v=.34)=>n(b,-9,.32,v,{type:'sine',to:40}),clap=(b,v=.16)=>at(b,()=>{play.hiss(.15,{...o0(),v,f:1900,q:.6,rv:.18});play.hiss(.05,{...o0(),v:v*.7,f:3800})}),hat=(b,v=.035)=>at(b,()=>play.hiss(.035,{...o0(),v,f:8000,type:'highpass'}));
  const bell=(b,s,len=2,v=.06)=>{n(b,s,len,v,{type:'sine',rv:.7});n(b,s+12,len*.6,v*.35,{type:'sine',rv:.7})};
  // The game's own bars. `from` picks the place in its tune.
  const groove=(b0,beats,from,m,boss=false)=>{for(let i=0;i<beats*4;i++)at(b0+i/4,()=>bar16(from+i,0,m,boss))};
  const drive=(b0,beats,v=1)=>{for(let i=0;i<beats;i++){kick(b0+i,.3*v);if(i%2)clap(b0+i,.13*v);hat(b0+i+.5,.05*v);hat(b0+i+.25,.025*v);hat(b0+i+.75,.03*v)}};
  // Wind, a low string, and a music box that loses a note with every lamp.
  at(0,()=>play.hiss(12,{...o0(),v:.05,f:320,to:520,type:'lowpass',a:2}));n(0,-24,9.5,.16,{type:'sawtooth',lp:150,lpTo:240,a:1.6,rv:.3});
  [[.8,12],[1.3,15],[1.8,19],[2.3,15],[2.8,12],[3.8,12],[4.3,15],[5.4,12]].forEach(([b,s])=>bell(b,s,1.6,.05));for(const b of[3.4,5,6.6])boom(b,.3);bell(7.6,11,3,.035);
  // The one in front of the moon; then the one light left.
  pad(9,[-12,-5,0,3],7,.034);boom(9,.42);n(9,-24,7,.2,{type:'sawtooth',lp:170,lpTo:320,a:.8});bell(10.5,12,2.5,.04);bell(12,11,2.5,.04);bell(13.4,8,3,.04);
  pad(15.8,[-8,-4,0,3,7],5,.036,{lpTo:1500});[-4,0,3,7,12,15,19].forEach((s,i)=>bell(16.1+i*.18,s,2.4,.05));bell(17.9,24,3,.05);
  // Alone: a heart, and something coming.
  for(let i=0;i<4;i++){n(20+i,-15,.35,.4,{type:'sine',to:40});n(20.3+i,-17,.35,.26,{type:'sine',to:36})}n(20,-24,3.6,.18,{type:'sawtooth',lp:160,lpTo:900,a:1.4});rise(21,2.8,.2);for(let i=0;i<8;i++)clap(22+i*.22,.04+i*.014);
  // The fight, five bars.
  boom(24,.6);crash(24,.2);groove(24,20,64,3);drive(24,20);crash(32,.13);boom(32,.3);crash(40,.1);
  // Two become one: everything holds its breath.
  pad(44,[-8,-4,0,3],3.2,.036,{lpTo:2600});rise(44.6,2.3,.2);for(let i=0;i<9;i++)n(44.5+i*.25,[0,3,7,12,15,19,24,27,31][i],.5,.03+i*.004,{type:'square',lp:2200,rv:.4});
  boom(47,.6);crash(47,.2);groove(47,7,96,3);drive(47,7);boom(50,.3);boom(52,.3);
  // Twelve lamplighters, one for every half beat.
  boom(54,.35);crash(54,.1);groove(54,8,0,.6);for(let i=0;i<6;i++){kick(54+i,.24);hat(54.5+i,.04)}rise(59.8,2.1,.16);boom(60,.35);crash(60,.12);for(let i=0;i<6;i++)clap(61+i/6,.05+i*.015);
  // Seven places.
  boom(62,.55);crash(62,.18);groove(62,10.5,64,3);drive(62,10.5);for(const b of[63.5,65,66.5,68,69.5,71])kick(b,.32);
  // He steps out of the ground: no drums at all.
  boom(72.5,.6);n(72.5,-24,8,.22,{type:'sawtooth',lp:140,lpTo:420,a:1});n(72.5,-23,8,.09,{type:'sawtooth',lp:140,lpTo:420,a:2.6});pad(75.5,[-12,-11,-5,1],5,.036);boom(75.5,.6);bell(76.6,12,3,.045);bell(77.6,11,3,.045);bell(78.6,8,3,.05);rise(78.5,2,.18);
  // The large ones, and the last ten seconds of the night.
  boom(80.5,.6);crash(80.5,.18);groove(80.5,13,0,3,true);drive(80.5,13,1.05);for(const b of[82.5,84.5,86.5]){boom(b,.36);crash(b,.1)}boom(88.5,.45);crash(88.5,.12);
  n(93.5,-24,2.4,.26,{type:'sawtooth',lp:130,lpTo:1400,a:1});rise(93.4,2.4,.24);for(let i=0;i<4;i++)n(93.6+i*.55,-15,.4,.34,{type:'sine',to:40});boom(95.8,.7);crash(95.8,.22);
  // Morning: the same three lamps, and the notes come back.
  pad(96.5,[-9,-5,3,7],3.2,.036,{lpTo:1700});pad(99.4,[-4,0,3,8],3.2,.036,{lpTo:1900});pad(102.3,[-2,2,5,10],3.9,.038,{lpTo:2300});
  [[96.9,7],[97.4,10],[97.9,15],[98.4,19],[99.5,12],[100,15],[100.5,20],[101,24],[102.4,14],[102.9,17],[103.4,22],[103.9,26],[104.6,22],[105.2,26]].forEach(([b,s])=>bell(b,s,2.2,.055));rise(103.6,2.6,.1);
  // Home.
  boom(106.3,.5);crash(106.3,.13);pad(106.3,[-9,-5,3,7,15],7,.04,{lpTo:2100});[3,7,10,15,19,22,27].forEach((s,i)=>bell(106.4+i*.16,s,3,.055));
  [[109.2,19],[109.9,22],[110.6,24],[111.3,22],[112.4,19],[113.1,15]].forEach(([b,s])=>bell(b,s,2.6,.05));pad(112.4,[-9,-5,3,10],6,.036,{lpTo:900});bell(114.2,27,4,.04);n(106.3,-21,12,.14,{type:'sine',a:.4})}
// How loud people hear it (ITU-R BS.1770): two filters, then the parts that are not silence.
function loudness(ch,rate){const pass=(x,b0,b1,b2,a1,a2)=>{const y=new Float32Array(x.length);let p=0,q=0,r=0,s=0;for(let i=0;i<x.length;i++){const v=b0*x[i]+b1*p+b2*q-a1*r-a2*s;q=p;p=x[i];s=r;r=v;y[i]=v}return y};
  const k=ch.map(x=>pass(pass(x,1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585),1,-2,1,-1.99004745483398,.99007225036621)),B=rate*.4|0,H4=rate*.1|0,z=[];for(let i=0;i+B<=k[0].length;i+=H4){let e=0;for(const x of k)for(let j=i;j<i+B;j++)e+=x[j]*x[j];z.push(e/B)}
  const L=e=>-.691+10*Math.log10(e+1e-12),mean=a=>a.reduce((p,q)=>p+q,0)/(a.length||1),g1=z.filter(e=>L(e)>-70),g2=g1.filter(e=>L(e)>L(mean(g1))-10);return L(mean(g2))}
// Thousands of notes in one piece take minutes, so eight seconds are played at a time, each with room for its echoes, and laid over one another. The game's own limiter comes last, over all of it.
async function mix(events,want=-14){const secs=TOTAL(),rate=48000,LEN=Math.ceil(secs*rate),PART=8,TAIL=6;note=note0;hiss=hiss0;G=null;Object.assign(save.set,{mute:false,master:100,effects:80,music:100});
  const list=events.map(([k,t,...a])=>[t,()=>k==='n'?note0(...a):hiss0(...a)]);score((b,f)=>list.push([b*BEAT,f]),{note:note0,hiss:hiss0});list.sort((a,b)=>a[0]-b[0]);
  const dry=new AudioBuffer({numberOfChannels:2,length:LEN,sampleRate:rate}),jobs=[];
  for(let p=0;p*PART<secs;p++){const from=p*PART,n=Math.min((PART+TAIL)*rate,LEN-from*rate),ctx=new OfflineAudioContext(2,n,rate);let T=0;seed(11);rig(ctx);Object.defineProperty(ctx,'currentTime',{get:()=>T});master.disconnect();master.connect(ctx.destination);for(const[t,f]of list)if(t>=from&&t<from+PART){T=t-from;f()}jobs.push(ctx.startRendering().then(b=>{for(const c of[0,1]){const x=b.getChannelData(c),y=dry.getChannelData(c);for(let i=0;i<n;i++)y[from*rate+i]+=x[i]}}))}
  await Promise.all(jobs);const last1=new OfflineAudioContext(2,LEN,rate);seed(11);rig(last1);const src=last1.createBufferSource();src.buffer=dry;master.gain.value=1;src.connect(master);src.start();
  const buf=await last1.startRendering(),ch=[0,1].map(c=>buf.getChannelData(c)),n=LEN,said=list.length,fade=rate*1.4|0;for(const x of ch)for(let i=0;i<fade;i++)x[n-1-i]*=(i/fade)**1.3;
  // Brought to the level the video sites play at, with the highest peaks rounded off.
  let gain=10**((want-loudness(ch,rate))/20);for(let round=0;round<3;round++){const y=ch.map(x=>x.map(v=>{const q=v*gain,a=Math.abs(q);return a<.7?q:Math.sign(q)*(.7+.18*Math.tanh((a-.7)/.18))}));const l=loudness(y,rate);if(Math.abs(l-want)<.2||round===2){let peak=0;for(const x of y)for(const v of x)peak=Math.max(peak,Math.abs(v));film.sound=y;const env=[];for(let i=0;i<n;i+=rate*BEAT|0){let e=0,m=Math.min(n,i+(rate*BEAT|0));for(let j=i;j<m;j++)e+=y[0][j]**2+y[1][j]**2;env.push(+(10*Math.log10(e/2/(m-i)+1e-12)).toFixed(1))}return{lufs:l,peak,notes:said,env,secs}}gain*=10**((want-l)/20)}}
async function encodeSound(){const parts=[];let head,desc;const enc=new AudioEncoder({output:(c,m)=>{const u=new Uint8Array(c.byteLength);c.copyTo(u);parts.push(u);desc||=m?.decoderConfig?.description},error:e=>{head=e}});enc.configure({codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000});const[l,r]=film.sound,n=l.length,N=4800;
  for(let i=0;i<n;i+=N){const k=Math.min(N,n-i),d=new Float32Array(k*2);d.set(l.subarray(i,i+k));d.set(r.subarray(i,i+k),k);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:k,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});enc.encode(a);a.close()}await enc.flush();if(head)throw head;
  const all=new Uint8Array(parts.reduce((a,p)=>a+p.length,0));let q=0;for(const p of parts){all.set(p,q);q+=p.length}return{sizes:parts.map(p=>p.length),data:b64(all),desc:b64(new Uint8Array(desc.buffer||desc))}}
// The picture in the colours every player expects (BT.709, limited range), worked out here because the browser would pick its own.
const YUV=new Uint8Array(W*H*1.5);
function tv(time){const d=O.getImageData(0,0,W,H).data,U=W*H,V=U+W*H/4;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){let i=(y*W+x)*4,r=0,g=0,b=0;const k=y*W+x;for(let q=0;q<4;q++){const j=i+(q&1)*4+(q>>1)*W*4,R=d[j],G=d[j+1],B=d[j+2];r+=R;g+=G;b+=B;YUV[k+(q&1)+(q>>1)*W]=16.5+.182586*R+.614231*G+.062007*B}const c=(y>>1)*(W>>1)+(x>>1);YUV[U+c]=128.5+(-.100644*r-.338572*g+.439216*b)/4;YUV[V+c]=128.5+(.439216*r-.398942*g-.040274*b)/4}
  return new VideoFrame(YUV,{format:'I420',codedWidth:W,codedHeight:H,timestamp:time,duration:Math.round(1e6/FPS),colorSpace:{primaries:'bt709',transfer:'bt709',matrix:'bt709',fullRange:false}})}
// One shot, filmed and packed.
async function shoot(id,rate){const s=byId(id),parts=[],keys=[],times=[];let desc,space,bad;const enc=new VideoEncoder({output:(c,m)=>{const u=new Uint8Array(c.byteLength);c.copyTo(u);if(c.type==='key')keys.push(parts.length);times.push(c.timestamp);parts.push(u);if(m?.decoderConfig?.description){desc||=m.decoderConfig.description;space||=m.decoderConfig.colorSpace}},error:e=>{bad=e}});
  enc.configure({codec:'avc1.64002a',width:W,height:H,framerate:FPS,bitrate:rate,bitrateMode:'variable',latencyMode:'quality',avc:{format:'avc'}});
  const events=await roll(s,async(f,F)=>{if(bad)throw bad;const v=tv(Math.round(F/FPS*1e6));enc.encode(v,{keyFrame:f%120===0});v.close();while(enc.encodeQueueSize>6)await new Promise(r=>nap(r,2))});await enc.flush();enc.close();if(bad)throw bad;if(times.some((t,i)=>i&&t<=times[i-1]))throw new Error(id+': pictures out of order');
  const all=new Uint8Array(parts.reduce((a,p)=>a+p.length,0));let q=0;for(const p of parts){all.set(p,q);q+=p.length}return{id,first:startOf(s),sizes:parts.map(p=>p.length),keys,data:b64(all),desc:b64(new Uint8Array(desc.buffer||desc)),space:space?.toJSON?.()||space,events:events.map(e=>[e[0],e[1],...e.slice(2).map(v=>typeof v==='object'?(({bus,...r})=>r)(v):v)])}}
window.film={shoot,mix,encodeSound,W,H,FPS,BEAT,pics,shots:()=>SHOTS.map(s=>({id:s.id,at:s.at,len:s.len,ui:s.ui?Object.keys(s.ui):[]})),
  async ready(){await Promise.all(['700 90px "Pixelify Sans"','400 60px "Jersey 15"'].map(f=>document.fonts.load(f)));takeOver();const g=$('#title h1 svg').cloneNode(true);g.setAttribute('width',920);g.setAttribute('height',920);g.setAttribute('xmlns','http://www.w3.org/2000/svg');await film.pic('logo','data:image/svg+xml;charset=utf-8,'+encodeURIComponent(g.outerHTML));return 1},
  async pic(k,url){const i=new Image;i.src=url;await i.decode();pics[k]=i;const at=q=>{const r=$(q)?.getBoundingClientRect();return r&&[r.x,r.y,r.width,r.height]};if(k==='cards'){pics.panel=at('#panel');pics.card=at('#panel [data-a]')}return 1},
  setUi(id,k){seed(5);byId(id).ui[k]();return 1},
  // A sheet of small pictures from one shot, to look at it without making the film.
  async sheet(id,n=8,cols=4,w=640){const s=byId(id),h=w*9/16,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(n/cols);const x=c.getContext('2d');x.imageSmoothingQuality='high';let k=0;const total=lengthOf(s),t0=realNow();
    await roll(s,f=>{if(k<n&&f>=Math.floor((k+.5)*total/n)){x.drawImage(out,k%cols*w,(k/cols|0)*h,w,h);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText(id+' '+(f/FPS).toFixed(2)+'s',k%cols*w+6,(k/cols|0)*h+18);k++}});return{url:c.toDataURL('image/jpeg',.88),ms:realNow()-t0,frames:total}},
};
})();
