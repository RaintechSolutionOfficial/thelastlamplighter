/* ---------- the picture of wonders ---------- */
const PEDDLER=[0,1].map(f=>pix(40,44,.5,40,70,c=>{const b=f*2;El(c,0,14,26,7,'#0c242988');P2(c,`M-30 ${-6+b}Q-36 -40 -8 ${-42+b}Q20 -44 18 -10Q16 8 -8 8Q-28 8 -30 ${-6+b}Z`,'#8a6240',INK,3);P2(c,`M-26 ${-8+b}Q-30 -34 -10 -37`,0,'#c28a5a',4);P2(c,'M-16 -20L4 -16M-14 -28L6 -24',0,'#5f4330',3);P2(c,'M2 14Q0 -16 12 -24Q26 -28 30 -10Q34 6 30 14Z','#6a4a78',INK,3);P2(c,'M26 12Q30 -2 26 -14',0,'#a37cb4',3);El(c,20,-26,11,11,'#6a4a78',INK,3);El(c,23,-24,6,7,'#f0c8a0');El(c,25,-25,1.6,1.8,INK);P2(c,'M8 -34Q20 -48 32 -34Z','#3a3148',INK,3);P2(c,'M34 12V-34',0,INK,5);P2(c,'M34 12V-34',0,'#b98a5c',2);P2(c,'M29 -36H39V-24H29Z','#ffdf94',INK,2)}));
const doorGlow=(x,y,k)=>{for(let i=0;i<7;i++){const u=(clock*.45+i/7)%1;X.globalAlpha=k*Math.sin(u*Math.PI);X.fillStyle=i%2?'#fff2b8':'#ffcf5c';const z=u<.5?4:2;X.fillRect(R(x+Math.sin(i*2.4+clock)*22),R(y-u*56),z,z)}X.globalAlpha=1};
// Under everyone: rings of shrines and the circle.
function wonderGround(){for(const s of G.sites.values()){if(Math.abs(s.x-G.x)>VW/2+240||Math.abs(s.y-G.y)>VH/2+240)continue;const done=G.used[s.key];
    if(s.type==='shrine'){X.globalAlpha=done?.25:.7;oval(s.x,s.y,92,64,0,'#7dffd8',2);if(s.held>0){X.globalAlpha=.4;oval(s.x,s.y,92*Math.min(1,s.held/1.5),64*Math.min(1,s.held/1.5),'#7dffd8')}X.globalAlpha=1}
    if(s.type==='ritual'){const n=Math.min(1,G.glass/RITUAL_GLASS),col=done?'#5a5072':n>=1?'#ff8f6a':'#8f9cbf';X.globalAlpha=.16+.2*n;oval(s.x,s.y,118,80,col);X.globalAlpha=.9;oval(s.x,s.y,118,80,0,col,4);oval(s.x,s.y,88,58,0,col,2);for(let i=0;i<7;i++){const a=i/7*TAU-1.57;sign(i,s.x+Math.cos(a)*103,s.y+Math.sin(a)*69,2,i<n*7&&!done?'#ffdf94':'#6a6f86')}if(s.held>0){X.globalAlpha=.5;oval(s.x,s.y,88*s.held/1.6,58*s.held/1.6,'#ff8f6a')}X.globalAlpha=1}}
  const a=G.arena;if(a){const n=54,k=Math.min(1,a.t*1.5);for(let i=0;i<n*k;i++){const b=i/n*TAU;put(FLAMES[0][(clock*9+i|0)%2],a.x+Math.cos(b)*a.r,a.y+Math.sin(b)*a.r*.8-8)}X.globalAlpha=.5;oval(a.x,a.y,a.r,a.r*.8,0,'#ff7a4d',2);X.globalAlpha=1}}
// Over the dark, so they can be seen from far off.
function wonderSky(){for(const s of G.sites.values())if(s.type==='secret'&&!G.used[s.key]&&Math.abs(s.x-G.x)<VW/2+100&&Math.abs(s.y-G.y)<VH/2+160)doorGlow(s.x,s.y+30,.9);
  const e=G.ev;if(e?.id==='stray'){const y=e.y-8+Math.sin(clock*6)*5;X.globalAlpha=.8;gl(GL.warm,e.x,y,44);X.globalAlpha=1;orb(e.x,y,8,'#ffdf94','#fff')}
  waspDraw()}
FX.cart=(f,k)=>{const q=(1-k)*f.len;put(look('cart'),f.x+Math.cos(f.a)*q,f.y+Math.sin(f.a)*q-14+(calm?0:Math.sin(clock*50)*3));if(!calm&&Math.random()<.8)puff(f.x+Math.cos(f.a)*q,f.y+Math.sin(f.a)*q+12,1)};
FX.star=(f,k)=>{const h=k*k*420,x=R(f.x+h*.35),y=R(f.y-h);if(k<.75)for(let i=0;i<9;i++){X.globalAlpha=1-i/9;X.fillStyle=i<3?'#fff':'#ffcf5c';const z=i<3?6:4;X.fillRect(R(x+i*4),R(y-i*12),z,z)}X.globalAlpha=1};
// A hidden room is drawn instead of the land.
const floorArt=id=>once('floor-'+id,()=>{const q=ROOMS[id],[a,b,d]=q.col,st=q.style,W=ROOMW,H=ROOMH;return paint(W,H,(x,y)=>{const h=hash(x>>1,y>>1),cx=x-W/2,cy=(y-H/2)*1.25,r=Math.hypot(cx,cy);
  if(st==='planks'){const j=y/14|0,k=(x+j*37)%62;return y%14===0||k===0?INK:y%14===1?b:h<.08?d:[a,d][hash(j,(x+j*37)/62|0)*2|0]}
  if(st==='rings'){const w=r+3*Math.sin(Math.atan2(cy,cx)*5);return w%11<1.4?d:w%11<2.6?b:h<.06?d:a}
  if(st==='grass')return h<.05?'#ffdf94':h<.08?'#ff8f86':h<.2?b:h<.35?d:a;
  if(st==='cogs'){for(const[u,v,z]of[[-60,-10,34],[46,24,26],[4,-44,17]]){const g=Math.hypot(cx-u,cy-v),t=Math.atan2(cy-v,cx-u),e=z+(Math.sin(t*12)>0?4:0);if(g<e&&g>e-3)return INK;if(g<e&&g>z*.62)return'#a87f3a';if(g<z*.2)return'#a87f3a'}const j=y/16|0;return y%16===0?INK:h<.07?d:j%2?a:b}
  if(st==='stars'){return h<.012?'#fff':h<.03?'#ffcf5c':Math.abs(r-70)<.8||Math.abs(r-44)<.7?'#a88838':h<.4?b:h<.6?d:a}
  const u=x%24,v=y%24;return u===0||v===0?INK:u===1||v===1?b:h<.08?d:hash(x/24|0,y/24|0)<.5?a:d})});
function roomDraw(cx,cy){const r=G.room,q=ROOMS[r.id],x0=ROOMX-ROOMW,y0=ROOMY-ROOMH,W=ROOMW*2,H=ROOMH*2;X.fillStyle='#07050b';X.fillRect(cx,cy,VW+4,VH+4);X.fillStyle=INK;X.fillRect(x0-14,y0-74,W+28,H+90);X.fillStyle=q.wall[0];X.fillRect(x0-8,y0-68,W+16,H+78);X.fillStyle=q.wall[1];X.fillRect(x0,y0-60,W,66);X.fillStyle=INK;X.fillRect(x0,y0+4,W,4);
  for(let i=0;i<13;i++){const x=x0+20+i*42;X.fillStyle=q.wall[0];X.fillRect(R(x),y0-60,4,62);if(i%3===1){X.fillStyle='#120b16';X.fillRect(R(x+12),y0-46,18,30);X.fillStyle='#ffdf94';X.fillRect(R(x+18),y0-36,6,8)}}
  X.drawImage(floorArt(r.id),x0,y0+8,W,H-8);const sx=ROOMX,sy=ROOMY+ROOMH-20;for(let i=0;i<4;i++){X.fillStyle=['#c9bfa8','#a89c86','#857a68','#5f5648'][i];X.fillRect(sx-26+i*2,sy-14+i*7,52-i*4,7)}X.fillStyle=INK;X.fillRect(sx-28,sy-16,56,2);doorGlow(sx,sy-6,.6)}

