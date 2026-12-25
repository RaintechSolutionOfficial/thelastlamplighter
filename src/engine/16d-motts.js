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
function palStep(dt){const m=MOTT.get(save.mott);if(!m)return;const p=G.pal||={x:G.x-30,y:G.y+16,t:m.every,f:1,help:0,mv:0};
  const dx=G.x-(G.face||1)*34-p.x,dy=G.y+18-p.y,d=Math.hypot(dx,dy);if(d>520){p.x=G.x-30;p.y=G.y+16}else if(d>14){const v=Math.min(d*3.2,G.spd*1.7);p.x+=dx/d*v*dt;p.y+=dy/d*v*dt;p.mv+=dt;if(Math.abs(dx)>6)p.f=dx>0?1:-1}else p.mv=0;
  if(p.help>0)p.help-=dt;if(m.every&&(p.t-=dt)<=0){p.t=HELPS[m.help](p)===false?.6:m.every;if(p.t===m.every)p.help=.5}}
function palDraw(){const p=G.pal,m=MOTT.get(save.mott);if(!p||!m||G.room&&!p)return;const f=p.help>0?2:p.mv>0?(p.mv*7|0)%2:(clock*.4+p.x*.01)%1<.05?3:0,hop=calm?0:p.mv>0?Math.abs(Math.sin(p.mv*11))*7:Math.abs(Math.sin(clock*2.4))*2,im=mottPic(m.id,f),fly=m.look.body==='ghost'||m.look.body==='star'||m.look.body==='mask'?8+Math.sin(clock*3)*3:0;X.globalAlpha=.35;oval(p.x,p.y+14,13,5,'#06161a');X.globalAlpha=1;const x=R(p.x),y=R(p.y+16-hop-fly);
  X.save();X.translate(x,y);X.scale(p.f,1);X.drawImage(im,-MOTT_X*2,-MOTT_Y*2,MOTT_W*2,MOTT_H*2);X.restore()}

