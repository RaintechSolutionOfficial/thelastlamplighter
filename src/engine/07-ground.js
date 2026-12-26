/* ---------- ground ---------- */
// Ponds, ice and brambles are wobbly ovals; the edge, shallows, middle and glints each have a flat colour.
const FLAT={water:['#3f938c','#1d5f68','#14464f','#5fb0b4'],mud:['#6d5540','#54402f','#483526','#7f6650'],tar:['#5c4a72','#2a2036','#1a1424','#8a74a8'],ice:['#e6f7fd','#a4d2e8','#86bedb','#f4fdff'],snow:['#a9c3d3','#dcebf2','#eef6fa','#ffffff'],thorn:['#1a3322','#23402a','#1c3524','#4f7a44'],ember:['#59331c','#2a160d','#170b05','#ffb45c'],shards:['#cfd8e2','#93a5b5','#6f8296','#ffffff']};
const PACE={water:.74,mud:.8,tar:.6,snow:.76,thorn:.6,ember:.62,shards:1.05,road:1.12}; // how the ground changes your speed; creatures slow down the same way
const wob=(a,s)=>1+.09*Math.sin(a*3+s)+.06*Math.sin(a*5+s*2.3)+.035*Math.sin(a*11+s*4);
const blobArt=(k,r,s)=>once('b'+k+r+'_'+s,()=>{const a=r/2,b=a*.68,W=Math.ceil(a*1.2),H=Math.ceil(b*1.2),o=canvas(W*2,H*2),c=o.getContext('2d'),im=c.createImageData(W*2,H*2),C=FLAT[k].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  for(let y=0;y<H*2;y++)for(let x=0;x<W*2;x++){const dx=(x+.5-W)/a,dy=(y+.5-H)/b,d=Math.hypot(dx,dy)/wob(Math.atan2(dy,dx),s);if(d>1)continue;const v=d+(BAYER[(y&3)*4+(x&3)]/16-.5)*.1,p=d>1-3/a?C[0]:hash((x>>2)+s*9,y)<.022&&d<.86?C[3]:v>.76?C[1]:C[2],i=(y*W*2+x)*4;im.data[i]=p[0];im.data[i+1]=p[1];im.data[i+2]=p[2];im.data[i+3]=255}
  c.putImageData(im,0,0);
  if(k==='thorn')for(let i=0;i<a/2.2;i++){let t=hash(i,s)*TAU,q=Math.sqrt(hash(i,s+3))*.8,x=W+Math.cos(t)*q*a,y=H+Math.sin(t)*q*b,h=hash(i,s+7)*TAU;for(let n=0;n<16;n++){h+=(hash(i*31+n,s)-.4)*.9;x+=Math.cos(h);y+=Math.sin(h)*.8;c.fillStyle='#0f2016';c.fillRect(Math.round(x),Math.round(y)+1,2,1);c.fillStyle=n%5===2?'#c9e08a':'#6f9a52';c.fillRect(Math.round(x),Math.round(y),n%5===2?1:2,1);if(n===15&&i%2){c.fillStyle='#ff6f7d';c.fillRect(Math.round(x),Math.round(y)-1,2,2)}}}
  if(k==='ember')for(let i=0;i<a/2.6;i++){let t=hash(i,s)*TAU,q=Math.sqrt(hash(i,s+3))*.82,x=W+Math.cos(t)*q*a,y=H+Math.sin(t)*q*b,h=hash(i,s+7)*TAU;for(let n=0;n<14;n++){h+=(hash(i*31+n,s)-.4)*.9;x+=Math.cos(h);y+=Math.sin(h)*.8;c.fillStyle='#170b05';c.fillRect(Math.round(x),Math.round(y)+1,2,1);c.fillStyle=n%4?'#ff8f4d':'#ffd27a';c.fillRect(Math.round(x),Math.round(y),n%4?2:3,1)}}
  return o});
// Grass, moss, snow and ash all start from soft blotches with tufts on top.
const meadow=(base,blots,tufts,more)=>pix(256,256,.5,0,0,c=>{const n=512;c.fillStyle=base;c.fillRect(0,0,n,n);
  const wrap=(x,y,r,f)=>{for(const i of[-n,0,n])for(const j of[-n,0,n])if(x+i>-r&&x+i<n+r&&y+j>-r&&y+j<n+r)f(x+i,y+j)};
  for(let i=0;i<46;i++){const w=rnd(95,30),h=w*rnd(.7,.4),k=pick(blots);wrap(rnd(n),rnd(n),100,(x,y)=>El(c,x,y,w,h,k))}
  for(let i=0;i<150;i++){const k=pick(tufts),h=rnd(9,4);wrap(rnd(n),rnd(n),12,(x,y)=>P2(c,`M${x-4} ${y-h*.7}L${x} ${y}L${x} ${y-h}M${x} ${y}L${x+4} ${y-h*.6}`,0,k,2.4))}more?.(c,wrap,n)});
const specks=(cols,m,w,h)=>(c,wrap,n)=>{for(let i=0;i<m;i++){const k=pick(cols);wrap(rnd(n),rnd(n),12,(x,y)=>El(c,x,y,w,h,k,0,0,rnd(3)))}};
const paint=(w,h,f)=>{const o=canvas(w,h),c=o.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=f(x,y);if(k){c.fillStyle=k;c.fillRect(x,y,1,1)}}return o};
const cobbles=()=>paint(256,256,(x,y)=>{const r=y>>3,u=(x+(r&1)*5)&255,j=u>>3,h=hash(j&31,r),v=y&7,w=u&7;return w===0||v===0?'#2b363f':(w===1||w===7)&&(v===1||v===7)?'#2b363f':v===1?['#73828c','#6a7984','#7d8b92'][h*3|0]:v===7?'#3d4a54':['#55646f','#5d6c76','#4e5c67','#647079'][h*4|0]});
const logs=n=>paint(8,42,(x,y)=>{const a=n===5?6:hash(n,1)*3|0,b=n===4?30:41-(hash(n,2)*3|0);return y<a||y>b||x===7?0:y===a||y===b?'#b98a5c':x===0?'#3b2a22':x===1?['#9a7349','#8b6540'][n&1]:x===6?'#54392a':hash(x>>1,(y>>2)+n*9)<.12?'#5f4330':['#7d5a3c','#745236','#86623f'][n%3]});
const dirt=n=>paint(38,8,(x,y)=>{const a=2+hash(y+n*8,1)*3|0,b=35-(hash(y+n*8,2)*3|0);return x<a||x>b?0:x===a||x===b?'#2f3a28':hash(x+n*40,y)<.07?'#8a7450':hash(x>>1,(y>>1)+n*5)<.3?'#54492f':'#4a412b'});
const flags=n=>paint(16,44,(x,y)=>{const m=[14,29,43][n%3===1?1:0],v=y%15,g=(y/15|0)+n;return x===15||v===14||y>43?'#2a2238':hash(g,n)<.1?0:x===0||v===0?'#8d82a6':hash(x>>1,(y>>1)+n*7)<.06?'#4e4466':['#6d6286','#756a90','#655a7e'][(g*7+n)%3]});

const DECO=[c=>{for(const s of[-1,1])for(let i=0;i<4;i++)P2(c,`M0 14Q${s*(6+i*5)} ${-14+i*6} ${s*(12+i*6)} ${-8+i*7}Q${s*(8+i*4)} ${i*5} 0 14Z`,i%2?'#3b8671':'#2d6d62')},
  c=>{P2(c,'M-20 12Q-20 -6 -6 -9Q10 -14 18 2L20 12Z','#6d8d8b');P2(c,'M-20 12Q-20 -6 -6 -9Q-12 2 -8 12Z','#4a6c6d')},
  c=>{for(const[x,y,s]of[[-7,4,1],[6,0,1.4],[14,8,.8]]){P2(c,`M${x-2*s} ${y+9}V${y}H${x+2*s}V${y+9}Z`,'#e9dcc4');P2(c,`M${x-8*s} ${y+1}Q${x} ${y-13*s} ${x+8*s} ${y+1}Z`,'#e06b6b');El(c,x-2*s,y-4*s,1.5*s,1.2*s,'#ffe9dc')}},
  c=>{for(let i=0;i<5;i++){const x=-14+i*7,h=24-Math.abs(i-2)*5;P2(c,`M${x} 14Q${x+2} 0 ${x+3} ${14-h}`,0,'#4f9079',2);El(c,x+3,12-h,2.4,6,'#8a5b45')}},
  c=>{for(const[x,y,k]of[[-14,4,'#ff8f86'],[-2,-4,'#ffdf94'],[10,6,'#f0f7fa'],[18,-2,'#ff8f86']]){P2(c,`M${x} ${y+10}V${y}`,0,'#4f9079',2);El(c,x,y,4,4,k);El(c,x,y,1.4,1.4,'#b8722c')}},
  c=>{for(const[x,y,k,r]of[[-16,2,'#c9702e',.5],[-4,8,'#e9a23b',-.4],[8,0,'#a8442f',.9],[17,8,'#e9a23b',.2],[0,-6,'#c9702e',-1]])El(c,x,y,6,3,k,0,0,r)},
  c=>{P2(c,'M-20 8L18 -4M-4 3L4 -10M6 0L16 10',0,'#4a3428',3.4);P2(c,'M-20 7L18 -5',0,'#7a5538',1.6)},
  c=>{P2(c,'M-24 12Q-20 -4 -4 -5Q10 -10 22 12Q0 17 -24 12Z','#e6f1f6');P2(c,'M-24 12Q-16 4 -6 8Q8 4 22 12Q0 17 -24 12Z','#b4cddb')},
  c=>{for(let i=0;i<4;i++){const x=-18+i*12,y=i%2?6:-3;El(c,x,y,3.4,2.6,'#5d8199');El(c,x+4,y-3,1.6,1.4,'#5d8199')}},
  c=>{P2(c,'M-18 8L10 -4',0,'#d8cfe0',4);El(c,-19,6,3.4,3,'#d8cfe0');El(c,-17,10,3,3,'#d8cfe0');El(c,11,-6,3,3,'#d8cfe0');El(c,12,-2,3,3,'#d8cfe0')},
  c=>{for(const[x,y,h]of[[-10,10,14],[0,12,20],[10,10,10]]){P2(c,`M${x-3} ${y}V${y-h}H${x+3}V${y}Z`,'#d8cfe0');P2(c,`M${x} ${y-h-9}Q${x+4} ${y-h-3} ${x} ${y-h}Q${x-4} ${y-h-3} ${x} ${y-h-9}Z`,'#8fd0ff')}},
  c=>{for(let i=0;i<6;i++){const x=-15+i*6;P2(c,`M${x} 12Q${x+3} 0 ${x+(i-2)*2} ${-6-i%3*4}`,0,i%2?'#6d6286':'#8d82a6',2)}}
].map(f=>pix(50,36,.5,25,18,f));

