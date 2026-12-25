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
// Starts a movement that plays once. While standing still the hero turns to face it.
function act(a,ang){if(G.dead||ANIM_RANK[a]<ANIM_RANK[G.anim])return;G.anim=a;G.animT=0;if(ang!==undefined&&!(G.mx||G.my))G.dir=facing(ang,G.dir)}
const ANIM_RANK={idle:0,walk:0,run:0,attack:1,cast:2,hurt:3,victory:4,death:5};
function animate(dt){const A=ANIMS[G.anim];G.animT+=dt;if(G.cheer>0)G.cheer-=dt;
  if(!A.loop&&G.animT*A.fps>=A.frames)G.anim='idle';
  if(G.mx||G.my)G.dir=facing(Math.atan2(G.my,G.mx),G.dir);
  if(ANIM_RANK[G.anim]>0&&G.anim!=='victory')return;
  const pace=Math.hypot(G.mx,G.my),go=pace>.02,slow=pace<.75||(PACE[G.gr]||1)<.8,to=G.cheer>0&&!go?'victory':!go?'idle':slow||G.walk<.12?'walk':'run';if(to!==G.anim){G.anim=to;G.animT=0}}
const frameNow=()=>{const A=ANIMS[G.anim],f=Math.floor(G.animT*A.fps);return A.loop?f%A.frames:Math.min(A.frames-1,f)};
// Where the lantern hangs, in the world.
function lampPos(){const w=G.dir==='w',d=w?'e':G.dir,[x,y]=lampAt(G.hero,d,G.dead?'death':G.anim,G.dead?Math.min(6,(1.7-Math.max(0,G.dieT))*6|0):frameNow());return[G.x+x*2*HERO_SCALE*(w?-1:1),G.y+FEET+y*2*HERO_SCALE]}
function drawFig(id,dir,a,f,x,y,o={}){const w=dir==='w',im=(o.lit?walkerLit:walker)(id,w?'e':dir,a,f);x=R(x);y=R(y);if(o.alpha)X.globalAlpha=o.alpha;
  if(w){X.save();X.translate(x,y);X.scale(-1,1);X.drawImage(im,-RX*2,-RY*2,RW*2,RH*2);X.restore()}else X.drawImage(im,x-RX*2,y-RY*2,RW*2,RH*2);if(o.alpha)X.globalAlpha=1}
function hero(){const id=G.hero;let x=G.x,y=G.y+FEET;
  if(G.dead){const t=1.7-Math.max(0,G.dieT);drawFig(id,G.dir,'death',Math.min(6,t*6|0),x+(t<.3&&!calm?rnd(3,-3):0),y,{lit:t<.12});return}
  if(G.atk>0){const q=Math.sin(G.atk/.2*Math.PI)*5;x+=Math.cos(G.atkA)*q;y+=Math.sin(G.atkA)*q}
  if(G.aside>0)for(let i=3;i;i--)drawFig(id,G.dir,G.anim,frameNow(),x-(G.vx||0)*.05*i,y-(G.vy||0)*.05*i,{alpha:.14*(4-i)});
  if(G.inv<=0||(G.inv*12|0)%2===0||calm||save.set.flash||G.aside>0)drawFig(id,G.dir,G.anim,frameNow(),x,y,{lit:G.redT>.22,alpha:G.aside>0?.55:0})}

