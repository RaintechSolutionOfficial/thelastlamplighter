/* ---------- ground ---------- */
// Ponds, ice and brambles are wobbly ovals; the edge, shallows, middle and glints each have a flat colour.
const FLAT={water:['#3f938c','#1d5f68','#14464f','#5fb0b4'],mud:['#6d5540','#54402f','#483526','#7f6650'],tar:['#5c4a72','#2a2036','#1a1424','#8a74a8'],ice:['#e6f7fd','#a4d2e8','#86bedb','#f4fdff'],snow:['#a9c3d3','#dcebf2','#eef6fa','#ffffff'],thorn:['#1a3322','#23402a','#1c3524','#4f7a44'],ember:['#59331c','#2a160d','#170b05','#ffb45c'],shards:['#cfd8e2','#93a5b5','#6f8296','#ffffff']};
const PACE={water:.74,mud:.8,tar:.6,snow:.76,thorn:.6,ember:.62,shards:1.05,road:1.12,path:1.05}; // how the ground changes your speed; creatures slow down the same way
const wob=(a,s)=>1+.09*Math.sin(a*3+s)+.06*Math.sin(a*5+s*2.3)+.035*Math.sin(a*11+s*4);
const blobArt=(k,r,s)=>once('b'+k+r+'_'+s,()=>{const a=r/2,b=a*.68,W=Math.ceil(a*1.2),H=Math.ceil(b*1.2),o=canvas(W*2,H*2),c=o.getContext('2d'),im=c.createImageData(W*2,H*2),C=FLAT[k].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  for(let y=0;y<H*2;y++)for(let x=0;x<W*2;x++){const dx=(x+.5-W)/a,dy=(y+.5-H)/b,d=Math.hypot(dx,dy)/wob(Math.atan2(dy,dx),s);if(d>1)continue;const v=d+(BAYER[(y&3)*4+(x&3)]/16-.5)*.1,p=d>1-3/a?C[0]:hash((x>>2)+s*9,y)<.022&&d<.86?C[3]:v>.76?C[1]:C[2],i=(y*W*2+x)*4;im.data[i]=p[0];im.data[i+1]=p[1];im.data[i+2]=p[2];im.data[i+3]=255}
  c.putImageData(im,0,0);
  if(k==='thorn')for(let i=0;i<a/2.2;i++){let t=hash(i,s)*TAU,q=Math.sqrt(hash(i,s+3))*.8,x=W+Math.cos(t)*q*a,y=H+Math.sin(t)*q*b,h=hash(i,s+7)*TAU;for(let n=0;n<16;n++){h+=(hash(i*31+n,s)-.4)*.9;x+=Math.cos(h);y+=Math.sin(h)*.8;c.fillStyle='#0f2016';c.fillRect(Math.round(x),Math.round(y)+1,2,1);c.fillStyle=n%5===2?'#c9e08a':'#6f9a52';c.fillRect(Math.round(x),Math.round(y),n%5===2?1:2,1);if(n===15&&i%2){c.fillStyle='#ff6f7d';c.fillRect(Math.round(x),Math.round(y)-1,2,2)}}}
  if(k==='ember')for(let i=0;i<a/2.6;i++){let t=hash(i,s)*TAU,q=Math.sqrt(hash(i,s+3))*.82,x=W+Math.cos(t)*q*a,y=H+Math.sin(t)*q*b,h=hash(i,s+7)*TAU;for(let n=0;n<14;n++){h+=(hash(i*31+n,s)-.4)*.9;x+=Math.cos(h);y+=Math.sin(h)*.8;c.fillStyle='#170b05';c.fillRect(Math.round(x),Math.round(y)+1,2,1);c.fillStyle=n%4?'#ff8f4d':'#ffd27a';c.fillRect(Math.round(x),Math.round(y),n%4?2:3,1)}}
  return o});
const paint=(w,h,f)=>{const o=canvas(w,h),c=o.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=f(x,y);if(k){c.fillStyle=k;c.fillRect(x,y,1,1)}}return o};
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
  c=>{for(let i=0;i<6;i++){const x=-15+i*6;P2(c,`M${x} 12Q${x+3} 0 ${x+(i-2)*2} ${-6-i%3*4}`,0,i%2?'#6d6286':'#8d82a6',2)}},
  // 12: lily pads and a flower, 13: tall reeds, 14: sea grass, 15: coral, 16: gear wheels, 17: loose pages, 18: a glowing crack
  c=>{for(const[x,y,r]of[[-10,4,8],[6,8,6],[8,-6,7]]){El(c,x,y+1,r,r*.6,'#0f2f2f');El(c,x,y,r,r*.6,'#4f9a62');P2(c,`M${x} ${y}L${x+r} ${y-r*.5}L${x+r} ${y+r*.1}Z`,'#1d5f68');El(c,x-r*.3,y-r*.15,r*.35,1.6,'#8fd07a')}El(c,-12,1,3.6,2.8,'#ff9fc0');El(c,-12,0,1.8,1.6,'#ffe9f0')},
  c=>{for(let i=0;i<7;i++){const x=-18+i*6,h=16+i*7%14,k=i%3;P2(c,`M${x} 16Q${x+k-1} ${8-h*.4} ${x+k*3-3} ${12-h}`,0,i%2?'#2f6a52':'#5f9a62',2.2);if(k)El(c,x+k*3-3,10-h,2.2,5,'#a8703d')}},
  c=>{for(let i=0;i<6;i++){const x=-16+i*6.4,h=12+i*5%12;P2(c,`M${x} 16Q${x-5} ${10-h*.4} ${x+1} ${8-h*.6}T${x-1} ${10-h*1.3}`,0,i%2?'#2f8a7a':'#5fc4a4',2.6)}},
  c=>{for(const[x,y,k,l]of[[-9,12,'#c94f6a','#ff8fa0'],[8,14,'#c98a4a','#ffcf7a']]){P2(c,`M${x} ${y}V${y-14}M${x} ${y-5}L${x-8} ${y-13}V${y-18}M${x} ${y-8}L${x+7} ${y-15}V${y-21}`,0,k,4);P2(c,`M${x-1} ${y-2}V${y-14}M${x-8} ${y-14}V${y-18}M${x+6} ${y-16}V${y-21}`,0,l,1.6)}},
  c=>{for(const[x,y,r]of[[-8,3,9],[10,7,6]]){for(let i=0;i<8;i++){const a=i*.785;El(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.7,2.4,2,'#8a6a28')}El(c,x,y,r-1,(r-1)*.7,'#c9a24a');El(c,x,y,r*.4,r*.3,'#141c36')}},
  c=>{for(const[x,y,a]of[[-12,4,-.3],[2,-3,.4],[13,7,.1],[-2,10,-.1]]){P2(c,`M${x-6} ${y-3+a*5}L${x+5} ${y-4-a*5}L${x+6} ${y+3-a*5}L${x-5} ${y+4+a*5}Z`,'#e8dfc4');P2(c,`M${x-3} ${y-1+a*2}L${x+3} ${y-1-a*2}M${x-3} ${y+1.6+a*2}L${x+2} ${y+1.6-a*2}`,0,'#8a7f6a',1)}},
  c=>{P2(c,'M-22 6L-12 0L-6 5L2 -4L9 1L20 -6M-6 5L-2 13M9 1L13 11',0,'#170b05',5);P2(c,'M-22 6L-12 0L-6 5L2 -4L9 1L20 -6M-6 5L-2 13M9 1L13 11',0,'#ff7a3c',2.4);P2(c,'M-12 0L-6 5L2 -4L9 1',0,'#ffd27a',1.2)},
  // 19: broken glass, 20: a skull and a rib, 21: nothing much, 22: ferns and a mossy stone, 23: something frozen under the ice, 24: shells and a starfish
  c=>{for(const[x,y,h,k]of[[-12,8,12,'#cfe8ff'],[-2,10,17,'#9fc4e8'],[8,9,10,'#eaf6ff'],[15,12,7,'#9fc4e8']]){P2(c,`M${x-4} ${y+3}L${x-1} ${y-h}L${x+4} ${y+3}Z`,k,'#33496a',1.4);P2(c,`M${x-1} ${y-h+3}L${x-2} ${y+1}`,0,'#ffffff',1.4)}},
  c=>{El(c,-8,3,8,7,'#d8cfe0','#2a2238',1.6);P2(c,'M-12 8H-4V12H-12Z','#d8cfe0','#2a2238',1.4);El(c,-11,3,2,2.2,'#2a2238');El(c,-5,3,2,2.2,'#2a2238');P2(c,'M4 12Q4 -4 12 -8M10 13Q10 0 18 -4',0,'#d8cfe0',3)},
  c=>{El(c,0,4,16,7,'#ffffff18')},
  c=>{P2(c,'M2 12Q0 2 10 0Q20 0 20 12Z','#5a7a78');P2(c,'M3 7Q6 1 12 2Q17 2 18 6Q10 4 3 7Z','#6aa86a');for(let i=0;i<5;i++){const a=-2.6+i*.5;P2(c,`M-8 12Q${-8+Math.cos(a)*9} ${12+Math.sin(a)*12} ${-8+Math.cos(a)*17} ${12+Math.sin(a)*13}`,0,i%2?'#3b8a5a':'#6ab870',2.4)}},
  c=>{P2(c,'M-14 2Q-4 -8 8 0L16 -6V8L8 3Q-4 11 -14 2Z','#6fa8c4');El(c,-8,1,1.6,1.6,'#3f6f98');P2(c,'M-18 10L-6 6L4 12L18 9',0,'#f4fdff',1.4)},
  c=>{P2(c,'M-12 -4L-9 3L-2 3L-7 8L-5 15L-12 11L-18 15L-17 8L-22 3L-15 3Z','#e8876a','#6a3040',1.4);P2(c,'M6 12Q4 2 12 0Q20 2 18 12Z','#e8d8d0','#5c5078',1.4);P2(c,'M12 1V12M9 3L8 11M15 3L16 11',0,'#a99bc4',1.2)}
].map(f=>pix(50,36,.5,25,18,f));

