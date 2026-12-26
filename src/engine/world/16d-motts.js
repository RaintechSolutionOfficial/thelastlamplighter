/* ---------- the Mott that comes along ---------- */
const mottPic=(id,f)=>once('mott-'+id+f,()=>pix(MOTT_W,MOTT_H,1,MOTT_X,MOTT_Y,c=>drawMott(c,MOTT.get(id).look,f)));
const mottDark=id=>once('mottdark-'+id,()=>flat(mottPic(id,0),'#1a2c33'));
const mottDmg=k=>k*(11+G.lv*1.5)*G.might*Math.sqrt(hpScale(G.t));
const HELPS={
  gather(p){let n=0;for(const g of G.gems)if((g.x-G.x)**2+(g.y-G.y)**2<78400&&!g.go){g.go=true;n++}if(!n)return false;G.fx.push({k:'ring',x:p.x,y:p.y,r:120,t:.4,m:.4,col:'#9fe8ff'});sfx('lure',.5)},
  mend(){if(G.hp>=G.max-1)return false;mend(3+G.lv*.12);burst(G.x,G.y-10,5,'#8fe0a0',70)},
  spark(p){const e=closest(1)[0];if(!e)return false;const a=Math.atan2(e.y-p.y,e.x-p.x);G.shots.push({k:'ember',x:p.x,y:p.y-12,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:6,dmg:mottDmg(1.3),p:1,t:1.4,hit:new Set(),src:'x:mott',el:'fire',c:0})},
  bolt(){const l=G.foes.filter(e=>!e.dead&&seen(e));if(!l.length)return false;bolt(pick(l),mottDmg(2.2),34,'x:mott')},
  ward(p){if(G.nurse)return false;G.nurse=1;G.fx.push({k:'ring',x:G.x,y:G.y,r:44,t:.4,m:.4,col:'#7dffd8'});sfx('ward',.3)},
  coin(p){drop('coin',p.x,p.y+6);sfx('coin',.1)},
  chill(p){const e=closest(6).find(e=>!(e.ice>0));if(!e)return false;chill(e,2.4);hurt(e,mottDmg(1.6),'x:mott',0,0,0,{el:'frost'});G.fx.push({k:'arc',x:p.x,y:p.y-10,x1:e.x,y1:e.y,col:'#9fe8ff',t:.16,m:.16});sfx('ice',.1,e.x)},
  light(){return false},
  bloom(p){if(!G.foes.length)return false;cloud(p.x,p.y+8,46,mottDmg(.5),4,'x:mott',{c:0})},
  chime(p){let n=0;near(p.x,p.y,96,e=>{e.stun=Math.max(e.stun||0,.9);n++});if(!n)return false;G.fx.push({k:'ring',x:p.x,y:p.y,r:100,t:.4,m:.4,col:'#ffe9a8'});sfx('bell',.2,p.x)}
};
// Trots along behind, hops when it stops, and helps when its time comes.
function palStep(dt){const m=MOTT.get(save.mott);if(!m)return;const p=G.pal||(G.pal={x:G.x-30,y:G.y+16,t:m.every,f:1,help:0,mv:0,vx:0,vy:0,spd:0,lean:0,bob:0});
  if(p.vx===undefined){p.vx=0;p.vy=0;p.spd=0;p.lean=0;p.bob=0}
  const moving=Math.abs(G.mx||0)+Math.abs(G.my||0)>.05;
  const ax=moving?(G.mx||0):(G.face||1),ay=moving?(G.my||0):0,al=Math.hypot(ax,ay)||1;
  const tx=G.x-ax/al*34,ty=G.y+18-ay/al*14;
  const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
  if(d>520){p.x=tx;p.y=ty;p.vx=p.vy=0;p.spd=0}
  else{
    const want=Math.min(d*4.5,G.spd*1.9+(d>90?d*1.2:0));
    const wx=d>1?dx/d*want:0,wy=d>1?dy/d*want:0;
    const k=1-Math.exp(-10*dt); // smooth acceleration/deceleration
    p.vx+=(wx-p.vx)*k; p.vy+=(wy-p.vy)*k;
    // a little sideways sway while moving so it doesn't rail straight
    const spd=Math.hypot(p.vx,p.vy);
    if(spd>8&&d>6){const nx=-p.vy/spd,ny=p.vx/spd,w=Math.sin(G.t*6.5+p.x*.01)*Math.min(18,spd*.08);p.x+=nx*w*dt;p.y+=ny*w*dt}
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    p.spd+=(spd-p.spd)*(1-Math.exp(-8*dt));
    if(Math.abs(p.vx)>6)p.f=p.vx>0?1:-1; else if(moving&&Math.abs(G.mx||0)>.05)p.f=(G.mx||0)>0?1:-1;
    p.mv+=Math.min(3.4,p.spd*.022)*dt; // one for every hop
  }
  const aimLean=clamp(p.vx/220,-1,1); p.lean+=(aimLean-p.lean)*(1-Math.exp(-8*dt));
  if(p.spd<12)p.bob+=(0-p.bob)*(1-Math.exp(-6*dt)); else p.bob=p.mv;
  if(p.help>0)p.help-=dt;if(m.every&&(p.t-=dt)<=0){p.t=HELPS[m.help](p)===false?.6:m.every;if(p.t===m.every)p.help=.5}}
function palDraw(){const p=G.pal,m=MOTT.get(save.mott);if(!p||!m||G.room&&!p)return;const moving=(p.spd||0)>12;
  const f=p.help>0?2:moving?((p.mv|0)%2):(clock*.4+p.x*.01)%1<.05?3:0;
  const up=Math.abs(Math.sin(p.mv*Math.PI)),breath=Math.sin(clock*2.7);
  const flyBody=m.look.body==='ghost'||m.look.body==='star'||m.look.body==='mask';
  const hop=calm?0:moving?up*Math.min(10,4+(p.spd||0)*.04):0;
  const fly=flyBody?8+Math.sin(clock*3)*3:0;
  const squish=calm?1:moving?1.1-up*.17:1-breath*.035; // flat as it lands, long as it leaps, and breathing while it waits
  const im=mottPic(m.id,f);
  X.globalAlpha=.35;oval(p.x,p.y+14,13-Math.min(3,hop*.25),5,'#06161a');X.globalAlpha=1;
  const x=R(p.x),y=R(p.y+16-hop-fly);
  X.save();X.translate(x,y);X.scale(p.f*squish,2-squish);X.transform(1,0,(p.lean||0)*.12*(flyBody?.6:1),1,0,0);X.drawImage(im,-MOTT_X*2,-MOTT_Y*2,MOTT_W*2,MOTT_H*2);X.restore()}

