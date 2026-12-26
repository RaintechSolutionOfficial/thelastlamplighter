/* ---------- picture: effects in whole pixels ---------- */
// Fire, smoke, clouds and impacts are worked out pixel by pixel, once for each size, colour and stage, and kept as pictures. Nothing here has a soft edge
// or a smooth slanted line: every effect is made of the same pixels as the creatures. When `full` is reached the store starts afresh.
const PLATES={full:6e6,area:0,by:new Map},INKS={};
const hex6=c=>c.length>6?c:'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];
const ink4=(c,a=1)=>INKS[c+a]??=(Math.round(a*255)<<24|parseInt(hex6(c).slice(5,7),16)<<16|parseInt(hex6(c).slice(3,5),16)<<8|parseInt(hex6(c).slice(1,3),16))>>>0;
const BLENDS={},blend=(a,b,t)=>BLENDS[a+b+t]??=(()=>{a=hex6(a);b=hex6(b);return'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')})();
function plate(key,w,h,fn){let im=PLATES.by.get(key);if(im)return im;if((PLATES.area+=w*h)>PLATES.full){PLATES.by.clear();PLATES.area=w*h}im=canvas(w,h);const c=im.getContext('2d'),d=c.createImageData(w,h);fn(new Uint32Array(d.data.buffer),w,h);c.putImageData(d,0,0);PLATES.by.set(key,im);return im}
// The same uneven numbers every time: one for a whole place, and a smooth one in between.
const hash2=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177))|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const lump=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hash2(i,j,s)*(1-a)+hash2(i+1,j,s)*a)*(1-b)+(hash2(i,j+1,s)*(1-a)+hash2(i+1,j+1,s)*a)*b};
const sized=(r,step=3)=>Math.max(5,Math.round(r/2/step)*step); // a few sizes only, so that the pictures come back

// An explosion in eight stages: a flash, a ball of fire, the ball tearing open from the middle, and smoke drifting up. Each stage: how wide, how open, how hot.
const BALL=[[.55,0,1.5],[.8,0,1.12],[1,.12,.9],[1.08,.42,.74],[1.13,.63,.6],[1.16,.78,.47],[1.17,.88,.35],[1.14,.94,.24]];
const bright=c=>{c=hex6(c);return(parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11)/255};
function fireball(n,i,A,B,v=0){const N=Math.ceil(n*1.35)+2;return plate(`b${n}.${i}${A}${B}${v}`,N*2,N*2,(p,w)=>{
  const[wide,gap1,hot]=BALL[i],open=n>28&&i>1?Math.min(.95,gap1+.2):gap1,W=ink4('#fffbe8'),b=ink4(bright(B)>.86?blend(A,B,.55):B),a=ink4(A),d1=ink4(blend(A,'#2a1c30',.42)),s1=ink4(blend(A,'#3a3446',.8)),s2=ink4(blend(A,'#2a2636',.88)),f=Math.max(2.4,n/3.6),rise=i>3?(i-3)*n*.05:0;
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const X1=x+.5-N,Y1=y+.5-N+rise,d=Math.hypot(X1,Y1)/n;if(d>1.36)continue;
    if(!i){const g=Math.atan2(Y1,X1)*4+v,e=.5+.6*Math.pow(Math.abs(Math.cos(g)),16);if(d<e)p[y*w+x]=d<e*.72?W:b;continue}
    const q=lump(X1/f+40,Y1/f+i*.3+40,v),big=lump(X1/f/1.8+9,Y1/f/1.8+i*.16+9,v+5),e=wide*(.74+.46*big);if(d>e)continue;
    if(open&&d<open*wide*(.52+.72*q))continue;
    const h=hot*(1-(d/e)**2*.7)+(q-.5)*.62+(BAYER[(y&3)*4+(x&3)]/16-.5)*.09;
    if(i>5&&h<.02)continue;p[y*w+x]=h>1.02?W:h>.64?b:h>.4?a:h>.22?d1:h>.08?s1:s2}})}
const stageOf=(k,n)=>Math.min(n-1,(1-k)*n|0);

// A straight line of whole pixels at any angle. With `gaps`, from 0 to 1, it breaks up: that is how a line goes out, instead of fading.
function rod(x0,y0,x1,y1,w,col,gaps=0){const dx=x1-x0,dy=y1-y0;if(outside((x0+x1)/2,(y0+y1)/2,Math.abs(dx)/2+w,Math.abs(dy)/2+w))return;
  const q=w>13?4:2,flat=Math.abs(dx)>=Math.abs(dy),n=Math.max(1,Math.round((flat?Math.abs(dx):Math.abs(dy))/q)),m=flat?dy/(dx||1):dx/(dy||1),h=Math.max(2,R(w*Math.hypot(1,m)*.94)),up=R(h/2-.1),fwd=flat?dx>=0:dy>=0,s0=R(flat?fwd?x0:x1:fwd?y0:y1),o0=flat?fwd?y0:y1:fwd?x0:x1;
  let at=null,from=0;X.fillStyle=col;const out=to=>{if(at===null||to===from)return;if(flat)X.fillRect(s0+from*q,at-up,(to-from)*q,h);else X.fillRect(at-up,s0+from*q,h,(to-from)*q)};
  for(let i=0;i<n;i++){const v=gaps&&hash2(i*q>>3,3,7)<gaps?null:R(o0+m*i*q);if(v!==at){out(i);at=v;from=i}}out(n)}

// A shock wave: whole pixels in a ring, with a paler edge in front, that comes apart as it runs out.
function shock(x,y,r,k,col){if(r<8||outside(x,y,r+8,r+8))return;const w=k>.6?8:k>.3?6:4,n=Math.min(150,Math.ceil(r*TAU/w)),gone=k<.55?(.55-k)*1.7:0,pale=blend(col,'#ffffff',.6);
  for(let i=0;i<n;i++){if(gone&&hash2(i>>1,n&7,5)<gone)continue;const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),z=w-(hash2(i,1,2)<.3?2:0);X.fillStyle=col;X.fillRect(R(x+c*(r-4))-z/2,R(y+s*(r-4))-z/2,z,z);if(k>.35&&!(i&1)){X.fillStyle=pale;X.fillRect(R(x+c*r)-2,R(y+s*r)-2,4,4)}}}

// What a hit looks like tells what it was made of: a cut, a lick of flame, a spark, splinters of ice, a splash, a star or a claw. Five stages each.
function hitArt(el,i,big){const N=big?15:10;return plate(`h${el}${i}${big}`,N*2,N*2,(p,w)=>{const col=ink4(shed(el)),pale=ink4(blend(shed(el),'#ffffff',.72)),W=ink4('#ffffff'),z=N/10,
    dab=(x,y,c,q=1)=>{x=Math.floor(x+N);y=Math.floor(y+N);for(let j=0;j<q;j++)for(let k=0;k<q;k++)if(x+k>=0&&y+j>=0&&x+k<w&&y+j<w)p[(y+j)*w+x+k]=c},
    line=(a,r0,r1,c,q=1)=>{for(let r=r0*z;r<r1*z;r+=.5)dab(Math.cos(a)*r,Math.sin(a)*r,c,q)};
  if(el==='fire'||el==='venom'){const l=[[3,0],[6,0],[8,2],[9,5],[9,7]][i];if(i<3)for(let y=-6*z;y<6*z;y++)for(let x=-6*z;x<6*z;x++){const d=Math.hypot(x,y)/z,e=l[0]*.62*(.7+.6*lump(x/2.4+9,y/2.4+i+9,3));if(d<e&&d>=l[1]*.5)dab(x,y,d<e*.45?W:d<e*.75?pale:col)}for(let j=0;j<7;j++){const a=j*.9+.3,r=(l[0]+hash2(j,2,4)*2)*z,up=el==='fire'?i*1.4*z:-i*i*.35*z;if(i)dab(Math.cos(a)*r,Math.sin(a)*r*.8-up,i<3?pale:col,i<4&&j%2?2:1)}}
  else if(el==='storm'){const r0=[0,0,3,6,8][i],r1=[5,9,10,10,10][i];for(let j=0;j<5;j++){let a=j*TAU/5+i*.5+.2;for(let r=r0;r<r1;r+=3){const b=a+(hash2(j,r|0,i)-.5)*.9;for(let t=0;t<3;t+=.5)dab(Math.cos(b)*(r+t)*z,Math.sin(b)*(r+t)*z,i<2?W:i<4?pale:col,i<2&&r<4?2:1);a=b}}}
  else if(el==='frost'){const r0=[0,1,4,6,8][i],r1=[4,8,10,10,10][i];for(let j=0;j<6;j++){const a=j*TAU/6+.26;line(a,r0,r1,i<2?W:j%2?pale:col,i<3?2:1);if(i===1||i===2)for(const o of[-.45,.45])line(a+o,r1-3,r1-1,col)}if(i<2)dab(-1,-1,W,3)}
  else if(el==='light'){const r=[4,10,9,6,3][i],q=[3,3,2,1,1][i];for(let j=0;j<4;j++){line(j*TAU/4,0,r,col,q);line(j*TAU/4,0,r*.75,W,Math.max(1,q-1));line(j*TAU/4+.785,0,r*.5,pale)}}
  else if(el==='shadow'){const l=[4,8,10,8,5][i],g=[-9,-9,-4,1,5][i];for(let j=-1;j<2;j++)for(let t=Math.max(-l,g);t<l;t+=.5)dab((t*.75+j*3.6)*z,(-t+t*t*.04+j*1.6)*z,Math.abs(t)<l*.5&&i<3?W:col,i<3?2:1)}
  else{const l=[5,10,11,10,9][i],g=[0,0,4,7,8][i],q=[2,3,2,1,1][i];for(let s=0;s<(big?2:1);s++)for(let t=-l;t<l;t+=.5){if(Math.abs(t)<g)continue;dab(t*z,(s?1:-1)*t*.62*z,Math.abs(t)<l*.6?W:pale,q)}}
  // a dark line round it, so that it shows on pale ground and on pale creatures
  const edge=ink4('#14202c',.6);for(let y=0;y<w;y++)for(let x=0;x<w;x++)if(!p[y*w+x]&&((x&&p[y*w+x-1]>>>24===255)||(x<w-1&&p[y*w+x+1]>>>24===255)||(y&&p[(y-1)*w+x]>>>24===255)||(y<w-1&&p[(y+1)*w+x]>>>24===255)))p[y*w+x]=edge})}

// A block of ice round whoever is frozen: straight sides, a pale rim and two glints, and the creature still to be seen inside.
const iceArt=n=>plate('ice'+n,n*2,n*2,(p,w)=>{const m=n-1,skin=ink4('#a8dcff',.42),low1=ink4('#5f9fd8',.5),rim=ink4('#e6f8ff',.95),glint=ink4('#ffffff',.85);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const X1=x+.5-n,Y1=y+.5-n,d=Math.max(Math.abs(X1),Math.abs(Y1),(Math.abs(X1)+Math.abs(Y1))*.72+(hash2(x>>2,y>>2,4)-.5)*1.6);if(d>m)continue;const g=X1+Y1;p[y*w+x]=d>m-1.3?rim:(g>-m*.75&&g<-m*.55||g>-m*.4&&g<-m*.32)&&d<m-2?glint:Y1>m*.45?low1:skin}});

// Ground that burns, steams or freezes: ragged at the rim, uneven and see-through inside, so that the road and whoever stands on it can still be seen.
function groundArt(n,i,A,B,v,soft){const w=n*2+4,h=Math.round(n*1.46)+4;return plate(`g${n}.${i}${A}${B}${v}${soft}`,w,h,p=>{const rim=ink4(A,.85),rim2=ink4(B,.8),deep=ink4(A,.17*soft),mid=ink4(A,.36*soft),hot=ink4(B,.4*soft);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X1=x+.5-w/2,Y1=(y+.5-h/2)/.72,d=Math.hypot(X1,Y1)/n;if(d>1.02)continue;const e=.82+.2*lump(X1/6+50,Y1/6+50,v);if(d>e)continue;const q=lump(X1/6.5+i*.34+50,Y1/6.5+i*.5+50,v+3);
    p[y*w+x]=d>e-2.4/n&&q>.3?q>.62?rim2:rim:q>.7?hot:q>.52?mid:deep}})}
const FIDGET=[0,1,2,3,2,1];
function ground1(z,r,ry,A,B,a,rate){const n=sized(r,r>90?6:3),im=groundArt(n,calm?0:FIDGET[(clock*rate+z.b*7|0)%6],A,B,(z.b*60|0)&1,G.zones.length>9?.62:1);X.globalAlpha=a;put(im,z.x,z.y);X.globalAlpha=1}
const settled=z=>z.r*(G.t-z.b<.05?.5:G.t-z.b<.11?.8:1); // it spreads in three steps

// Flames in four drawings: they lean, split and let go of their tips.
const FLARES={},flameArt=(c,i)=>once('flame1'+c+i,()=>pix(10,16,1,5,15,x=>{const[A,B]=HUE.flask[c],D=blend(A,'#2a1c30',.3);P2(x,['M0 -13Q1 -9 4 -5Q5 -1 2 0H-2Q-5 -1 -4 -5Q-1 -8 0 -13Z','M2 -12Q1 -9 3 -6Q5 -2 2 0H-2Q-5 -2 -3 -6Q0 -8 2 -12Z','M-1 -14Q2 -9 3 -5Q4 -1 2 0H-2Q-4 -1 -4 -4Q-3 -8 -1 -14Z','M-2 -11Q0 -8 3 -5Q5 -2 2 0H-2Q-5 -1 -4 -6Q-3 -8 -2 -11Z'][i],A,D,1);P2(x,['M0 -8Q2 -4 1 0H-1Q-3 -3 0 -8Z','M1 -7Q2 -3 1 0H-1Q-2 -3 1 -7Z','M0 -8Q2 -4 1 0H-2Q-2 -4 0 -8Z','M-1 -7Q2 -3 1 0H-1Q-3 -3 -1 -7Z'][i],B);if(i&1)El(x,i>1?-3:3,-14,.8,.8,A)}));
function firePatch(z){const c=z.c||0,a=Math.min(1,z.t*3),r=settled(z),[A,B]=HUE.flask[c];ground1(z,r,0,A,B,a,6);const n=Math.min(12,Math.round(z.r/8));X.globalAlpha=a;for(let i=0;i<n;i++){const q=i*2.4+z.m,d=r*(.22+.62*(i%3)/2);put(flameArt(c,(clock*9+i*1.7|0)%4),z.x+Math.cos(q)*d,z.y+Math.sin(q)*d*.7-10)}X.globalAlpha=1}
function palePatch(z){ground1(z,settled(z),0,'#ffdf94','#fff2b8',Math.min(1,z.t*1.4),4);for(let i=0;i<5;i++){const u=(G.t*.8+i*.23)%1,b=i*2.4+z.b;dot(z.x+Math.cos(b)*z.r*.6,z.y+Math.sin(b)*z.r*.4-u*20,u<.6?4:2,'#fff2b8')}}

Object.assign(FX,{
  // one behind you is drawn before the cast, and one that reaches you lets you be seen through it
  boom(f,k,early){if(early!==(f.y<G.y+8))return;f.v??=Math.random()*3|0;const i=Math.max(save.set.flash?1:0,stageOf(k,8)),n=sized(f.r,f.r>70?6:3),A=f.pal?.[0]||'#ff7a4d',B=f.pal?.[1]||'#ffcf6a',on=!early&&f.r>34&&(f.x-G.x)**2+(f.y-G.y)**2<(f.r+14)**2;if(on)X.globalAlpha=.55;put(fireball(n,i,A,B,f.v),f.x,f.y);if(f.r>60&&i>1&&i<6)shock(f.x,f.y,f.r*(.7+(1-k)*.85),k,blend(A,B,.4));if(on)X.globalAlpha=1},
  hit(f,k){put(hitArt(f.el,stageOf(k,5),f.big),f.x,f.y)},
  ray(f,k){const c=Math.cos(f.a),s=Math.sin(f.a),x1=f.x+c*f.len,y1=f.y+s*f.len,w=Math.max(2,R(f.w*Math.min(1,.3+k*1.1))),g=k<.4?(.4-k)*2:0;rod(f.x,f.y,x1,y1,w,f.col,g);if(k>.2){rod(f.x+c*4,f.y+s*4,x1-c*4,y1-s*4,w*.62,blend(f.col,'#ffffff',.5),g);if(w>5)rod(f.x+c*8,f.y+s*8,x1-c*10,y1-s*10,w*.26,'#ffffff',g)}if(k>.55&&f.w>9)put(hitArt('light',2,0),x1,y1)},
  // lightning jumps to a new shape a few times while it lasts
  arc(f,k){const dx=f.x1-f.x,dy=f.y1-f.y,l=Math.hypot(dx,dy)||1,n=clamp(Math.ceil(l/24),2,14),v=(f.x*7+f.y*3|0)+(calm||save.set.flash?0:stageOf(k,3)),g=k<.35?(.35-k)*2:0,P=[];
    for(let i=0;i<=n;i++){const o=i&&i<n?(hash2(i,v,9)-.5)*Math.min(26,l*.3):0;P.push([f.x+dx*i/n-dy/l*o,f.y+dy*i/n+dx/l*o])}
    for(const[w,col]of[[l>200?6:4,f.col],[2,'#ffffff']])for(let i=0;i<n;i++)rod(...P[i],...P[i+1],w,col,g);
    if(n>3&&k>.4){const i=1+Math.abs(v)%(n-2),[x,y]=P[i];rod(x,y,x+dx/n*.7-dy/l*14,y+dy/n*.7+dx/l*14,2,f.col)}},
  // a stream of fire or steam: balls that leave small and bright, grow, tear open and turn to smoke at the far end
  // whoever breathes it stays in sight: it starts outside the body, and is thin where it is close
  breath(f,k){const[A,B]=f.pal,low=save.set.quality==='low',n=clamp(Math.round(f.r/(low?44:26)),low?4:6,low?8:13),go=calm?.5:(1-k)*1.5,pale=A===HUE.kettle[0];for(let j=n-1;j>=0;j--){const u=(j+go)/n;if(u>1.02)continue;const v=hash2(j,f.z|0,7),b=f.a+(v-.5)*.62*(.3+u),d=30+(f.r-36)*u,n1=sized(12+u*Math.min(34,f.r*.23),2);X.globalAlpha=d<n1+20?.45:pale?.7:1;put(fireball(n1,clamp(1+(u*5|0)+(k<.35?1:0),1,7),A,B,j%3),G.x+Math.cos(b)*d,G.y-4+Math.sin(b)*d-u*6)}X.globalAlpha=1},
  spikes(f,k){const u=1-k,g=u<.18?u/.18:k<.3?k/.3:1,n=clamp(Math.round(f.r/4)*4,12,56),im=spikeArt(n,f.c||0),q=Math.max(1,Math.round(im.height*g));X.drawImage(im,0,0,im.width,q,R(f.x)-im.width,R(f.y+f.r*.4)-q*2,im.width*2,q*2)},
  beam(f,k){const[x,y]=lampPos(),g=k<.4?(.4-k)*2:0;rod(x,y,f.x,f.y,R(8*k)+2,'#ffdf94',g);rod(x,y,f.x,f.y,R(3*k)+1,'#ffffff',g)},
  ring(f,k){shock(f.x,f.y,f.r*(1-k*k),k,f.col||'#ffdf94')}
});

// A cluster of ice that shoots up out of the road.
const spikeArt=(n,c1)=>once('spike2'+n+c1,()=>pix(n,Math.round(n*1.12),n/30,n/2,n*1.12-n/10,c=>{const o=Math.max(1.1,34/n),[A,B]=HUE.thorn[c1],D=['#4f86c4','#3f78c0','#6a5cc4','#2f9a94'][c1];P2(c,'M-12 0L-13 -9L-9 -14L-5 0Z',D,INK,o);P2(c,'M12 0L13 -12L9 -17L4 0Z',D,INK,o);P2(c,'M12 -1L11 -12L9 -15L7 -1Z',A);P2(c,'M-7 1L-6 -20L-1 -30L6 -18L7 1Z',D,INK,o);P2(c,'M-6 0L-5 -19L-1 -28L0 0Z',A);P2(c,'M-4 -3L-3 -18L-1 -23L-2 -3Z',B);P2(c,'M-11 -1L-12 -8L-10 -11L-8 -1Z',A);P2(c,'M3 -4L4 -15M9 -4L10 -9',0,A,o*.8)}));
// Things that fly or slide have drawings of their own at the size they are seen, with a line one pixel wide round them: a picture from the menu, made larger, has a line four pixels wide and nothing inside it.
const made1=(k,n,i,steps,draw)=>once(`own${k}${n}@${i}`,()=>pix(n,n,n/32,n/2,n/2,c=>{c.rotate(i/steps*TAU);draw(c,Math.max(1.2,36/n),i)})),notch=(a,steps)=>(Math.round(a/TAU*steps)%steps+steps)%steps;
// A stone of granite with a coloured band and a handle that turns.
const stoneArt=(n,i,band,grip)=>made1('stone'+band,n,i,1e9,(c,o)=>{El(c,0,3.6,14,8.8,'#4c5866',INK,o);El(c,0,1.4,14,8.6,'#77848f');El(c,0,-.6,13.2,8,'#a3b0b9');El(c,-1.4,-1.8,10.6,5.9,'#c3ced4');for(let j=0;j<11;j++){const a=j*2.4,r=.35+.6*hash2(j,1,1);El(c,Math.cos(a)*12*r,Math.sin(a)*7*r+.4,.9,.7,j%3?'#7d8a95':'#eef4f6')}P2(c,'M-14 3.500Q-12 10.500 0 11.500Q12 10.500 14 3.500',0,band,Math.max(1.8,o*1.3));
  El(c,0,-1,5.6,3.4,band,INK,o*.8);const a=i/8*TAU,x=Math.cos(a)*8,y=Math.sin(a)*4.6;for(const[w,k]of[[o*3.2,INK],[o*1.5,grip]])P2(c,`M${-x*.35} ${-y*.35-2}V${-y*.35-5}L${x} ${y-5}`,0,k,w)});
// A round blade: only three drawings, because every tooth looks like the next.
const sawArt=(n,i,A,hub)=>made1('saw'+A+hub,n,i,36,(c,o)=>{let p='';for(let j=0;j<12;j++){const a=j/12*TAU;p+=(p?'L':'M')+(Math.cos(a)*15).toFixed(2)+' '+(Math.sin(a)*15).toFixed(2)+'L'+(Math.cos(a+.16)*11.4).toFixed(2)+' '+(Math.sin(a+.16)*11.4).toFixed(2)}P2(c,p+'Z',A,INK,o);c.rotate(-i/36*TAU);El(c,0,0,10.6,10.6,blend(A,'#3a4452',.28));P2(c,'M-9 -4A10 10 0 0 1 3 -9.500L1.500 -5A5.500 5.500 0 0 0 -5 -2Z','#ffffff');P2(c,'M9 4A10 10 0 0 1 -3 9.500L-1.500 5.500A5.500 5.500 0 0 0 5 2Z',blend(A,'#2a3240',.5));El(c,0,0,5,5,hub,INK,o*.8);El(c,0,0,1.6,1.6,INK)});
const crescentArt=(n,i,A)=>made1('moon'+A,n,i,16,(c,o)=>{P2(c,'M4 -14A14.500 14.500 0 1 0 4 14A11.500 11.500 0 0 1 4 -14Z',A,INK,o);P2(c,'M1 -12.500A13 13 0 0 0 1 12.500A16 16 0 0 1 1 -12.500Z',blend(A,'#3a3560',.34));P2(c,'M-4 -12A13 13 0 0 0 -11 4',0,'#ffffff',Math.max(1.4,o))});
const reaperArt=(n,i,c1)=>made1('reap'+c1,n,i,16,(c,o)=>{const[A,B]=HUE.scythe[c1];P2(c,'M-9 14L4 -10',0,INK,o*3.4);P2(c,'M-9 14L4 -10',0,'#9a6a4a',o*1.6);P2(c,'M-5 4L-2 6',0,'#c79374',o);P2(c,'M0 -12Q13 -15 15 4Q9 -6 -1 -6Z',A,INK,o);P2(c,'M3 -11Q12 -11 14 1',0,'#ffffff',o*.9);P2(c,'M2 -7Q9 -7 13 1',0,B,o)});
const splinterArt=(n,i,c1)=>made1('ice'+c1,n,i,16,(c,o)=>{const[A]=HUE.icicle[c1],D=blend(A,'#3f5f9a',.45);P2(c,'M15 0L3 -5L-12 -4L-9 -1L-14 1L-9 3L-11 5L3 5Z',A,INK,o);P2(c,'M15 0L3 5L-11 5L-9 3L-4 1Z',D);P2(c,'M12 0L3 -3.500L-9 -3L-3 -.5Z','#ffffff')});
// A coal in flight: a hot heart, a coat of flame, and a tail in tongues that changes as it goes.
const emberArt=(n,i,A,B,v)=>made1('ember'+A+v,n,i,16,(c,o)=>{const D=blend(A,'#2a1c30',.42);P2(c,v?'M5 -8Q-3 -9 -13 -6Q-8 -4 -15 -1Q-9 1 -12 6Q-3 7 5 8Z':'M5 -8Q-3 -8 -15 -4Q-9 -3 -12 1Q-8 2 -14 7Q-3 8 5 8Z',D);P2(c,v?'M5 -7Q-3 -7 -10 -4Q-6 -2 -11 0Q-6 2 -9 5Q-3 6 5 7Z':'M5 -7Q-3 -7 -11 -3Q-6 -2 -9 1Q-6 2 -10 5Q-3 6 5 7Z',A);El(c,5,0,8.6,8.2,D);El(c,5,0,7.5,7.2,A);El(c,5.6,0,5.6,5.2,blend(A,B,.6));El(c,6.4,0,3.6,3.3,B);P2(c,v?'M0 -2Q-5 -2 -8 0Q-4 1 0 2Z':'M0 -3Q-4 -3 -7 -1Q-4 1 0 3Z',blend(A,B,.6))});
const own2=(r,k)=>clamp(Math.round(r*k/4)*4,12,64);
Object.assign(SHOT,{
  ember(s){const[A,B]=HUE.ember[s.c||0],n=own2(s.r,1.75),L=s.evo?.06:.04;for(const j of s.evo?[3,2]:[2]){X.globalAlpha=j>2?.3:.5;const q=R(s.r*(1.1-j*.24));X.fillStyle=A;X.fillRect(R(s.x-s.vx*L*j)-R(q/2),R(s.y-s.vy*L*j)-R(q/2),q,q)}X.globalAlpha=1;put(emberArt(n,notch(Math.atan2(s.vy,s.vx),16),s.lit?B:A,s.lit?'#ffffff':B,(clock*12+s.r|0)&1),s.x,s.y)},
  puck(s){const v=Math.hypot(s.vx,s.vy)||1,c=s.src==='curling';shade1(s.x,s.y+s.r*.55,s.r*1.02);if(v>50){const x=s.vx/v,y=s.vy/v;for(const o of[-.62,0,.62]){const q=1+(o?0:.25);rod(s.x-x*s.r*.95-y*s.r*o,s.y+s.r*.3-y*s.r*.95+x*s.r*o,s.x-x*s.r*(.95+q)-y*s.r*o,s.y+s.r*.3-y*s.r*(.95+q)+x*s.r*o,2,'#dff4fb',.25+.35*((clock*10+o*3|0)&1))}}const i=calm?1:(clock*7*(s.vx<0?-1:1)+s.r|0)%8;put(stoneArt(own2(s.r,1.14),(i+8)%8,c?'#4f6ac0':s.c>2?'#6fa8ff':'#d8555a',c||s.c>2?'#ffcf5c':'#ff8a6a'),s.x,s.y-2)},
  saw(s){const evo=s.src==='threshing',A=evo?'#ffb45c':HUE.saw[s.c][0],n=own2(s.r,1.1);shade1(s.x,s.y+s.r*.8,s.r*.85);put(sawArt(n,calm?0:(clock*30|0)%3,A,evo?'#8a5b45':'#8f9aa6'),s.x,s.y);if(G.t-(s.bt??-9)<.1&&!calm)for(let i=0;i<2;i++){const a=s.a+Math.PI+rnd(.8,-.8),q=s.r*.9;rod(s.x+Math.cos(a)*q,s.y+Math.sin(a)*q,s.x+Math.cos(a)*(q+rnd(18,8)),s.y+Math.sin(a)*(q+rnd(18,8)),2,pick(['#ffdf94','#fff','#ffb45c']))}},
  thresher(s){const a=G.ang*2.5+s.i*TAU,q=Math.hypot(s.x-G.x,s.y-G.y);for(const j of[3,2,1]){X.globalAlpha=.6-j*.14;for(const o of[-.6,0,.6]){const b=a-j*.1;dot(G.x+Math.cos(b)*(q+o*s.r),G.y+Math.sin(b)*(q+o*s.r),4,'#ffb45c')}}X.globalAlpha=1;SHOT.saw(s)},
  moonshot(s){const A=HUE.moon[s.c||0][0],n=own2(s.r,1.05),i=notch(clock*9,16);for(const[j,a]of[[6,.2],[3,.42]])if(s.tr?.[j]){X.globalAlpha=a;put(crescentArt(n,(i+16-j)%16,A),...s.tr[j])}X.globalAlpha=1;put(crescentArt(n,i,A),s.x,s.y)},
  scythe(s){const n=own2(s.r,1.25),c=s.c||0,i=notch(clock*8,16);for(const[j,o]of[[2,.24],[1,.45]]){const a=s.a-j*.2;X.globalAlpha=o;put(reaperArt(n,(i+16-j*2)%16,c),G.x+Math.cos(a)*s.q,G.y+Math.sin(a)*s.q)}X.globalAlpha=1;put(reaperArt(n,i,c),s.x,s.y)},
  icicle(s){const A=HUE.icicle[s.c][0],l=Math.hypot(s.vx,s.vy)||1,x=s.vx/l,y=s.vy/l,q=s.r*1.2;for(const[o,L]of[[-.34,34],[0,56],[.34,34]])rod(s.x-x*q*.7-y*s.r*o,s.y-y*q*.7+x*s.r*o,s.x-x*(q+L)-y*s.r*o,s.y-y*(q+L)+x*s.r*o,o?2:4,o?A:'#dff4ff',o?.45:.18);put(splinterArt(own2(s.r,1.5),notch(s.a,16),s.c),s.x,s.y)}
});
// What slides or rolls along the road is drawn among the creatures and not on top of everybody.
const LOW={puck:1,saw:1,thresher:1,adder:1,haul:1};
