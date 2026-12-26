/* ---------- the wasp and the fairy that know the way ---------- */
// While something the task of the moment asks for is close by, a lamp wasp flies ahead of you towards it, and circles over it once you are there. It never bites and nothing can hit it.
const WASP={near:900,wide:2000,there:150};
const WASPS=[0,1].map(f=>pix(24,20,1,11,11,c=>{
  P2(c,'M-8 1L-11 4L-6 4Z','#fff2b8',INK,1);El(c,-3,1,6,4,'#ffc23c',INK,1.6,-.25);P2(c,'M-5 -2L-6 5M-1 -3L-2 5',0,INK,2);
  El(c,4,-1,3.4,3.2,'#6a4a2a',INK,1.4);El(c,8,-1,3,3,'#ffc23c',INK,1.4);El(c,9,-1,1.2,1.5,INK);P2(c,'M8 -4L11 -7M9 -3L12 -5',0,INK,1);
  P2(c,f?'M3 -3Q-7 -4 -8 0Q-3 2 3 -1Z':'M3 -3Q-4 -11 -8 -8Q-7 -3 3 -2Z','#e0f4ff',INK,1)}));
// The closest thing that counts for a task, or nothing. `up` is how far above it the wasp flies, and `ok` says whether it is still worth going to.
function waspFind(count,near=WASP.near){let best=null,m=near**2;
  const see=(o,up,ok)=>{const d=(o.x-G.x)**2+(o.y-G.y)**2;if(d<m&&ok()){m=d;best={o,up,ok}}},land=fn=>eachLand(near,near,fn);
  const foes=f=>{for(const e of G.foes)if(f(e))see(e,e.r+26,()=>!e.dead)},lamps=()=>land(({lamp:l})=>{if(l)see(l,98,()=>!G.lamps[l.k])});
  if(count==='lamp')lamps();
  else if(FEW[count]){m=Infinity;for(const s of siteOf(count))see(s,84,()=>!G.used[s.key]);if(best)best.any=1} // there are only a few, and they stand far apart: from anywhere
  else if(count==='barrel')land(c=>{for(const s of c.solid)if(s.brk)see(s,44,()=>!s.gone)});
  else if(count==='salvage'){for(const p of G.drops)if(p.k==='glass')see(p,30,()=>!p.got);if(!best){lamps();if(best)best.spare=1}} // a lamp leaves glass when it is lit
  else if(count==='elite')foes(e=>e.elite);
  else if(count==='miniboss')foes(e=>e.mini);
  else if(count.startsWith('kill:'))foes(e=>e.kind===count.slice(5));
  return best}
const waspFar=at=>Math.hypot(at.o.x-G.x,at.o.y-G.y);
// What is hidden: the door nobody has found yet, once the tasks are done, a shrine has marked it, or you are close, and then the circle, when you can pay for it.
function fairyFind(){const s=siteOf('secret')[0],r=siteOf('ritual')[0],far=o=>Math.hypot(o.x-G.x,o.y-G.y);
  if(s&&HIDDEN()&&!G.used[s.key]&&(G.task>2||G.known||far(s)<WASP.near))return{o:s,up:70,any:1,ok:()=>!G.used[s.key]};
  if(r&&!G.used[r.key]&&G.glass>=RITUAL_GLASS&&!save.n['ritual.'+MAPS[P.id].ritual])return{o:r,up:60,any:1,ok:()=>!G.used[r.key]&&G.glass>=RITUAL_GLASS};return null}
const GUIDES={
  wasp:{lead:105,turn:0,words:'A lamp wasp. The guild kept them, because they always know where there is work to do. Follow it.'},
  fairy:{lead:150,turn:2.4,words:'A lamp fairy. She remembers what everybody else forgot, and she does not like to be the only one. Follow her.'}
};
function waspStep(dt){const t=G.t>=G.taskAt&&!G.arena?taskNow():null;
  guide('wasp',dt,t?.id,()=>waspFind(t.count)||(FEW[t.count]||t.count.startsWith('kill:')?null:waspFind(t.count,WASP.wide)));guide('fairy',dt,G.arena?undefined:'hidden',fairyFind)}
function guide(kind,dt,id,find){let w=G[kind];const g=GUIDES[kind],at0=kind+'At';
  if(w&&(w.id!==id||!w.at?.ok()||!w.at.any&&waspFar(w.at)>(w.at.wide?WASP.wide:WASP.near)+250)){if(w.at)G[at0]=0;w.at=null} // and it looks for the next one at once
  if(id&&(G[at0]=(G[at0]||0)-dt)<=0){G[at0]=.5;const at=find();if(at&&waspFar(at)>WASP.near)at.wide=1;
    // It keeps to what it chose, unless something is much closer: among many creatures it would otherwise never make up its mind.
    if(at&&(!w?.at||w.at.o!==at.o&&(w.at.spare&&!at.spare||waspFar(at)<waspFar(w.at)*.6))){const dx=at.o.x-G.x,dy=at.o.y-at.up-G.y,l=Math.hypot(dx,dy)||1,q=Math.min(l,260);
      if(!w){w=G[kind]={kind,x:G.x+dx/l*q,y:G.y+dy/l*q,k:0,f:1};sfx(kind,.5,w.x);if(!save.n[kind]){save.n[kind]=1;say(g.words)}}
      w.at=at;w.id=id}}
  if(!w)return;
  if(!w.at){w.k-=dt*2;w.y-=90*dt;if(w.k<=0)G[kind]=null;return} // done here: up and away
  w.k=Math.min(1,w.k+dt*2.5);const o=w.at.o,dx=o.x-G.x,dy=o.y-w.at.up-G.y,l=Math.hypot(dx,dy)||1,c=G.t+g.turn;w.there=waspFar(w.at)<WASP.there;let x,y;
  if(w.there){x=o.x+(calm?0:Math.cos(c*3.2)*24);y=o.y-w.at.up+(calm?0:Math.sin(c*6.4)*6)}
  else{const q=g.lead+(calm?0:Math.sin(c*2.6)*22);x=G.x+dx/l*q;y=G.y+dy/l*q-10+(calm?0:Math.sin(c*(kind==='wasp'?9:4))*4)}
  const k=1-Math.exp(-7*dt);w.x+=(x-w.x)*k;w.y+=(y-w.y)*k;w.a=Math.atan2(o.y-w.at.up-w.y,o.x-w.x);
  const side=w.there?calm?0:-Math.sin(c*3.2):dx/l;if(Math.abs(side)>.2)w.f=side>0?1:-1}
// Over the dark, with sparks running on towards the place.
const FAIRIES=[0,1].map(f=>pix(24,28,1,12,15,c=>{
  for(const k of[-1,1]){P2(c,f?`M${k} -3Q${k*8} -13 ${k*10} -6Q${k*9} -1 ${k} 0Z`:`M${k} -3Q${k*5} -13 ${k*7} -9Q${k*7} -2 ${k} 0Z`,'#cfe8ff',INK,1);P2(c,f?`M${k} 0Q${k*8} 2 ${k*6} 6Q${k*3} 6 ${k} 2Z`:`M${k} 0Q${k*5} 3 ${k*4} 7Q${k*2} 6 ${k} 2Z`,'#c3a0ff',INK,1)}
  P2(c,'M0 -4L5 5Q2 7 0 6Q-2 7 -5 5Z','#ff8fc0',INK,1.2);P2(c,'M-1.500 6V10M1.500 6V10',0,'#f0c8a0',1.4);El(c,0,-7,4,3.8,'#f0c8a0',INK,1.2);P2(c,'M-4 -7Q-4 -12 0 -12Q4 -12 4 -7Q1 -10 -4 -7Z','#ffdf94',INK,1);El(c,-1.4,-6.4,.7,1,INK);El(c,1.6,-6.4,.7,1,INK)}));
function waspDraw(){for(const w of[G.wasp,G.fairy]){if(!w||outside(w.x,w.y,60,60))continue;const fay=w.kind==='fairy',a=clamp(w.k,0,1);X.globalAlpha=a*.85;gl(fay?GL.pink:GL.warm,w.x,w.y,fay?34:40);
  if(w.at&&!w.there)for(let i=0;i<4;i++){const u=calm?i/4:(clock*.9+i/4)%1,q=26+u*56;X.globalAlpha=a*(1-u*.8);X.fillStyle=fay?i%2?'#ffe0f0':'#c3a0ff':i%2?'#fff2b8':'#ffcf5c';X.fillRect(R(w.x+Math.cos(w.a)*q)-2,R(w.y+Math.sin(w.a)*q)-2,4,4)}
  X.globalAlpha=a;const im=(fay?FAIRIES:WASPS)[calm?0:(clock*(fay?11:22)|0)%2];put(w.f<0?mirrored(im):im,w.x,w.y);X.globalAlpha=1}}
