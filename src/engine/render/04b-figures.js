/* ---------- heroes on their feet ---------- */
// One picture for each hero, side, movement and step, drawn the first time it is needed. West is east, mirrored.
const figure=(id,d,a,f)=>once('f'+id+d+a+f,()=>pix(HERO_W,HERO_H,1,HERO_X,HERO_Y,c=>drawFigure(c,id,d,a,f)));
const FEET=22; // from the middle of the hero to the ground
const HERO_SCALE=.9; // on the road the playable character is slightly smaller than in the menus
// Painted at that size, not shrunk, so every pixel stays whole.
const RW=Math.ceil(HERO_W*HERO_SCALE),RH=Math.ceil(HERO_H*HERO_SCALE),RX=Math.round(HERO_X*HERO_SCALE),RY=Math.round(HERO_Y*HERO_SCALE);
const walker=(id,d,a,f)=>once('r'+id+d+a+f,()=>pix(RW,RH,HERO_SCALE,RX,RY,c=>drawFigure(c,id,d,a,f)));
const walkerLit=(id,d,a,f)=>once('q'+id+d+a+f,()=>flat(walker(id,d,a,f),'#fff'));
// Which way an angle faces. On a diagonal the hero keeps looking the way they already do.
function facing(a,was){const c=Math.cos(a),s=Math.sin(a),ew=c>0?'e':'w',ns=s>0?'s':'n';if(Math.abs(Math.abs(c)-Math.abs(s))<.12&&(was===ew||was===ns))return was;return Math.abs(c)>Math.abs(s)?ew:ns}
const FACING={e:0,s:Math.PI/2,w:Math.PI,n:-Math.PI/2};
// Starts a movement that plays once. Attacks face the nearest close enemy (or the aimed angle) so swings land where the threat is.
function act(a,ang){if(G.dead||ANIM_RANK[a]<ANIM_RANK[G.anim])return;G.anim=a;G.animT=0;
  if(a==='attack'||a==='cast'){let aim=ang;if(aim===undefined){const e=typeof closest==='function'?closest(1)[0]:null;aim=e?Math.atan2(e.y-G.y,e.x-G.x):FACING[G.dir]}G.atkA=aim;G.dir=facing(aim,G.dir)}
  else if(ang!==undefined&&!(G.mx||G.my))G.dir=facing(ang,G.dir)}
const ANIM_RANK={idle:0,walk:0,run:0,attack:1,cast:2,hurt:3,victory:4,death:5};
// The body follows the feet: it leans into a run, and rocks back when it stops. Steps are as quick as the ground goes by.
function lean(dt){const k=Math.min(dt,.05),to=clamp((G.vx||0)/(G.spd||1),-1.2,1.2)*.1;G.lean=G.lean||0;G.leanV=(G.leanV||0)+((to-G.lean)*170-(G.leanV||0)*13)*k;G.lean+=G.leanV*k;
  const go=Math.hypot(G.vx||0,G.vy||0)>30;if(go!==!!G.went){G.went=go;G.puffV=(G.puffV||0)+(go?.9:-1.3)}G.puff=G.puff||0;G.puffV=(G.puffV||0)+(-G.puff*260-(G.puffV||0)*16)*k;G.puff+=G.puffV*k}
function animate(dt){const A=ANIMS[G.anim];lean(dt);G.animT+=dt*(G.anim==='walk'||G.anim==='run'?clamp(Math.hypot(G.vx||0,G.vy||0)/(G.spd||1),.55,1.35):1);if(G.cheer>0)G.cheer-=dt;
  if(!A.loop&&G.animT*A.fps>=A.frames)G.anim='idle';
  const fighting=ANIM_RANK[G.anim]>0&&G.anim!=='victory';
  if(G.mx||G.my){if(!fighting)G.dir=facing(Math.atan2(G.my,G.mx),G.dir)}
  else if(!fighting&&!((G.turnT=(G.turnT||0)-dt)>0)){G.turnT=.3;const e=typeof closest==='function'?closest(1)[0]:null;if(e&&Math.hypot(e.x-G.x,e.y-G.y)<220)G.dir=facing(Math.atan2(e.y-G.y,e.x-G.x),G.dir)}
  turning(dt);if(fighting)return;
  const pace=Math.hypot(G.mx,G.my),go=pace>.02,slow=pace<.75||(PACE[G.gr]||1)<.8,to=G.cheer>0&&!go?'victory':!go?'idle':slow||G.walk<.12?'walk':'run';if(to!==G.anim){const on=(G.anim==='walk'||G.anim==='run')&&(to==='walk'||to==='run');G.animT=on?G.animT*ANIMS[G.anim].fps/ANIMS[to].fps:0;G.anim=to}}
const frameNow=()=>{const A=ANIMS[G.anim],f=Math.floor(G.animT*A.fps);return A.loop?f%A.frames:Math.min(A.frames-1,f)};
const dying=t=>Math.min(ANIMS.death.frames-1,t*ANIMS.death.fps|0);
// From east to west, or back, a hero turns through the front for a moment instead of flipping over.
function turning(dt){if(G.turned!==G.dir){if('ew'.includes(G.turned||'-')&&'ew'.includes(G.dir))G.pivot=.09;G.turned=G.dir}if(G.pivot>0)G.pivot-=dt}
const faceNow=()=>G.pivot>0&&!G.dead&&ANIM_RANK[G.anim]<1?'s':G.dir;
// Where the lantern hangs, in the world.
function lampPos(){const dir=faceNow(),w=dir==='w',d=w?'e':dir,[x,y]=lampAt(G.hero,d,G.dead?'death':G.anim,G.dead?dying(1.7-Math.max(0,G.dieT)):frameNow());return[G.x+x*2*HERO_SCALE*(w?-1:1)-(G.dead?0:(G.lean||0)*y*2*HERO_SCALE),G.y+FEET+y*2*HERO_SCALE]}
function drawFig(id,dir,a,f,x,y,o={}){const w=dir==='w',im=(o.lit?walkerLit:walker)(id,w?'e':dir,a,f);x=R(x);y=R(y);if(o.alpha)X.globalAlpha=o.alpha;
  const l=o.lean||0,p=o.puff||0;if(Math.abs(l)>.012||Math.abs(p)>.012){X.save();X.translate(x,y);X.transform(1,0,-l,1,0,0);X.scale((w?-1:1)*(1-p),1+p);X.drawImage(im,-RX*2,-RY*2,RW*2,RH*2);X.restore()}else if(w){X.save();X.translate(x,y);X.scale(-1,1);X.drawImage(im,-RX*2,-RY*2,RW*2,RH*2);X.restore()}else X.drawImage(im,x-RX*2,y-RY*2,RW*2,RH*2);if(o.alpha)X.globalAlpha=1}
function hero(){const id=G.hero;let x=G.x,y=G.y+FEET;
  if(G.dead){const t=1.7-Math.max(0,G.dieT);drawFig(id,G.dir,'death',dying(t),x+(t<.3&&!calm?rnd(3,-3):0),y,{lit:t<.12});return}
  if(G.atk>0){const q=Math.sin(G.atk/.2*Math.PI)*5;x+=Math.cos(G.atkA)*q;y+=Math.sin(G.atkA)*q}
  if(G.aside>0)for(let i=3;i;i--)drawFig(id,faceNow(),G.anim,frameNow(),x-(G.vx||0)*.05*i,y-(G.vy||0)*.05*i,{alpha:.14*(4-i),lean:G.lean});
  if(G.inv<=0||(G.inv*12|0)%2===0||calm||save.set.flash||G.aside>0)drawFig(id,faceNow(),G.anim,frameNow(),x,y,{lit:G.redT>.22,alpha:G.aside>0?.55:0,lean:G.lean,puff:G.puff})}

