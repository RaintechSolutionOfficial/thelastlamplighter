/* ---------- the wasp and the fairy that know the way ---------- */
// While something the task of the moment asks for is close by, a lamp wasp flies ahead of you towards it, and circles over it once you are there. It never bites and nothing can hit it.
const WASP={near:900,wide:2000,there:150};
// Both are no more than a spark: a small round light that floats, amber for the wasp and pink for the fairy. The second picture is the same light a little brighter.
const DISC={7:[3,5,7,7,7,5,3],5:[3,5,5,5,3],3:[1,3,1],1:[1]}; // how wide each row of a small round dot is: at this size a drawn curve turns into a square
const disc=(c,d,col,a=1)=>{c.globalAlpha=a;c.fillStyle=col;DISC[d].forEach((w,i)=>c.fillRect((7-w)/2,(7-d)/2+i,w,1));c.globalAlpha=1};
const SPECK=Object.fromEntries([['wasp','#ffc23c','#c9781f','#fff6d0'],['fairy','#ff8fc0','#b0447a','#fff0f8']].map(([k,col,rim,hot])=>[k,[1,3].map(q=>{const im=canvas(7,7),c=im.getContext('2d');disc(c,7,rim,.6);disc(c,5,col);disc(c,q,hot);return im})]));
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
  wasp:{lead:105,turn:0,words:'A lamp wasp, no bigger than a spark. The guild kept them, because they always know where there is work to do. Follow it.'},
  fairy:{lead:150,turn:2.4,words:'A lamp fairy. She remembers what everybody else forgot, and she does not like to be the only one. Follow her.'}
};
function waspStep(dt){const t=G.t>=G.taskAt&&!G.arena?taskNow():null;
  guide('wasp',dt,t?.id,()=>waspFind(t.count)||(FEW[t.count]||t.count.startsWith('kill:')?null:waspFind(t.count,WASP.wide)));guide('fairy',dt,G.arena?undefined:'hidden',fairyFind)}
function guide(kind,dt,id,find){let w=G[kind];const g=GUIDES[kind],at0=kind+'At';
  if(w&&(w.id!==id||!w.at?.ok()||!w.at.any&&waspFar(w.at)>(w.at.wide?WASP.wide:WASP.near)+250)){if(w.at)G[at0]=0;w.at=null} // and it looks for the next one at once
  if(id&&(G[at0]=(G[at0]||0)-dt)<=0){G[at0]=.5;const at=find();if(at&&waspFar(at)>WASP.near)at.wide=1;
    // It keeps to what it chose, unless something is much closer: among many creatures it would otherwise never make up its mind.
    if(at&&(!w?.at||w.at.o!==at.o&&(w.at.spare&&!at.spare||waspFar(at)<waspFar(w.at)*.6))){const dx=at.o.x-G.x,dy=at.o.y-at.up-G.y,l=Math.hypot(dx,dy)||1,q=Math.min(l,260);
      if(!w){w=G[kind]={kind,x:G.x+dx/l*q,y:G.y+dy/l*q,k:0};sfx(kind,.5,w.x);if(!save.n[kind]){save.n[kind]=1;say(g.words)}}
      w.at=at;w.id=id}}
  if(!w)return;
  if(!w.at){w.k-=dt*2;w.y-=90*dt;if(w.k<=0)G[kind]=null;return} // done here: up and away
  w.k=Math.min(1,w.k+dt*2.5);const o=w.at.o,dx=o.x-G.x,dy=o.y-w.at.up-G.y,l=Math.hypot(dx,dy)||1,c=G.t+g.turn;w.there=waspFar(w.at)<WASP.there;let x,y;
  if(w.there){x=o.x+Math.cos(c*2)*15;y=o.y-w.at.up+Math.sin(c*4)*5}
  else{const q=g.lead+Math.sin(c*1.3)*12;x=G.x+dx/l*q+Math.sin(c*1.9)*6;y=G.y+dy/l*q-10+Math.sin(c*2.7)*7} // it floats, it does not dart
  const k=1-Math.exp(-7*dt);w.x+=(x-w.x)*k;w.y+=(y-w.y)*k;w.a=Math.atan2(o.y-w.at.up-w.y,o.x-w.x)}
// Over the dark, with a few sparks running on towards the place.
function waspDraw(){for(const w of[G.wasp,G.fairy]){if(!w||outside(w.x,w.y,60,60))continue;const fay=w.kind==='fairy',a=clamp(w.k,0,1),beat=.5+.5*Math.sin(clock*4+(fay?2:0));X.globalAlpha=a*(.55+.25*beat);gl(fay?GL.pink:GL.warm,w.x,w.y,15+beat*3);
  if(w.at&&!w.there)for(let i=0;i<3;i++){const u=(clock*.8+i/3)%1,q=12+u*34;X.globalAlpha=a*(1-u*.85);X.fillStyle=fay?'#ffc4e0':'#ffdf94';X.fillRect(R(w.x+Math.cos(w.a)*q),R(w.y+Math.sin(w.a)*q),2,2)}
  X.globalAlpha=a;put(SPECK[w.kind][beat>.6?1:0],w.x,w.y);X.globalAlpha=1}}
