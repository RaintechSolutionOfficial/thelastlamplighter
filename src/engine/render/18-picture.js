/* ---------- picture ---------- */
const lampArt=[0,1].map(on=>pix(30,60,.5,15,55,c=>{El(c,0,2,12,4,'#0c242988');P2(c,'M-6 2L-3 -4V-62H3V-4L6 2Z','#3a3148',INK,1.5);P2(c,'M-9 -64L-7 -84H7L9 -64Z',on?'#ffe7a8':'#54727a',INK,2);if(on)El(c,0,-73,3,6,'#fff');P2(c,'M-10 -84L0 -95L10 -84Z','#3a3148',INK,1.5)}));
const R=v=>Math.round(v/2)*2; // snap to the pixel grid
function blit(s,f,x,y,flip,fl,sx=0,sy=0){draw1((fl?s.f:s.n)[f],s.s,x,y,flip,sx,sy)}
// What lies outside the picture is not drawn at all. `render` says where the picture is; everywhere else there is no edge.
function viewAt(l,t,r,b){VIEW.l=l;VIEW.t=t;VIEW.r=r;VIEW.b=b}
const VIEW={l:-1e9,t:-1e9,r:1e9,b:1e9},outside=(x,y,a,b)=>x+a<VIEW.l||x-a>VIEW.r||y+b<VIEW.t||y-b>VIEW.b;
// Whoever looks the other way has a mirrored picture of their own: turning the canvas for hundreds of creatures is slow.
const MIRROR=new WeakMap,mirrored=im=>{let m=MIRROR.get(im);if(!m){m=canvas(im.width,im.height);const c=m.getContext('2d');c.translate(im.width,0);c.scale(-1,1);c.drawImage(im,0,0);MIRROR.set(im,m)}return m};
function draw1(im,w,x,y,flip,sx=0,sy=0){x=R(x);y=R(y);sx=R(sx);sy=R(sy);const W=w+sx*2,H=w+sy;if(outside(x,y,W,H+w))return;X.drawImage(flip?mirrored(im):im,x-W/2,y+w/2-H,W,H)} // squash keeps the feet planted
const put=(im,x,y)=>{const w=im.width,h=im.height;if(!outside(x,y,w+2,h+2))X.drawImage(im,R(x-w),R(y-h),w*2,h*2)}; // centred
const gl=(g,x,y,r)=>{if(!outside(x,y,r+2,r+2))X.drawImage(g,R(x-r),R(y-r),R(r*2),R(r*2))};
// Filled and outlined ovals built from rows of whole pixels. A late night shows a thousand in every picture, so the rows of each size are worked out once,
// equal rows are drawn as one block, and an oval of more than OVALS.most blocks that keeps coming back is kept as a picture. One that grows is new every time, so it is not. When `full` is reached the store starts afresh.
const OVALS={most:14,often:12,full:4e6,area:0,by:new Map};
const room4=n=>{if((OVALS.area+=n)>OVALS.full){OVALS.by.clear();OVALS.area=n}};
function ovalOf(a,b,w){const key=(a*4*2048+b/2)*64+w;let o=OVALS.by.get(key);if(o)return o;const s=[],row=(x,y,n)=>{if(n<=0)return;for(let i=s.length-4;i>=0&&i>=s.length-8;i-=4)if(s[i]===x&&s[i+2]===n&&s[i+1]+s[i+3]===y){s[i+3]+=2;return}s.push(x,y,n,2)};
  for(let j=-b;j<b;j+=2){const q=(j+1)/b,h=R(a*Math.sqrt(1-q*q));if(!w){row(-h,j,h*2);continue}const B=b-w,k=(j+1)/B,i=B>0&&Math.abs(k)<1?Math.min(h-2,R((a-w)*Math.sqrt(1-k*k))):0;if(i>0){row(-h,j,h-i);row(i,j,h-i)}else row(-h,j,h*2)}
  room4(s.length*2);OVALS.by.set(key,o={s,W:R(a),im:{}});return o}
function ovalDraw(x,y,a,b,w,col){const o=ovalOf(a,b,w),s=o.s;let im=o.im[col];if(!(im instanceof HTMLCanvasElement)&&(s.length<=OVALS.most*4||(o.im[col]=(im||0)+1)<OVALS.often)){X.fillStyle=col;for(let i=0;i<s.length;i+=4)X.fillRect(x+s[i],y+s[i+1],s[i+2],s[i+3]);return}
  if(!(im instanceof HTMLCanvasElement)){room4(o.W*b);im=o.im[col]=canvas(o.W,b);const c=im.getContext('2d',{willReadFrequently:true});c.fillStyle=col;for(let i=0;i<s.length;i+=4)c.fillRect((s[i]+o.W)/2,(s[i+1]+b)/2,s[i+2]/2,s[i+3]/2)}X.drawImage(im,x-o.W,y-b,o.W*2,b*2)}
function oval(x,y,a,b,fill,line,w=2){x=R(x);y=R(y);a=Math.round(a*4)/4;b=Math.max(2,R(b));if(!(a>=1&&b>1)||outside(x,y,a+2,b+2))return;if(fill)ovalDraw(x,y,a,b,0,fill);if(line)ovalDraw(x,y,a,b,w,line)}
function orb(x,y,r,col,core){oval(x,y,r+2,r+2,INK);oval(x,y,r,r,col);oval(x,y,r*.5,r*.5,core)}
// A sweep: pale at the front edge, darker behind, and in tatters where it is already going.
function slash(x,y,a,r,from,to,col='#ffdf94',core='#fff'){const dusk=blend(col,'#4a2f52',.42),c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a)),m=r*.72;x=R(x);y=R(y);for(let t=-R(m);t<m;t+=2){const q=t/m,u=(q+1)/2;if(u<from||u>to||u<from+.2&&from>0&&hash2(t>>2,1,5)<.55)continue;const o=R(Math.sqrt(r*r-t*t)),i=R(r*(.76-.07*q*q)+(to-u)*r*.1),band=(p,w,col)=>{X.fillStyle=col;c?X.fillRect(c>0?x+p:x-p-w,y+t,w,2):X.fillRect(x+t,s>0?y+p:y-p-w,2,w)};if(o>i){band(i,o-i,u>to-.12&&to<1?core:col);const d=R((o-i)*.3);if(d>0&&u<to-.12)band(i,d,dusk);const k=R((o-i)*.45);if(k>0)band(o-k,k,core)}}}
function whirl(x,y,r,from,to,col='#ffdf94',core='#fff'){const dusk=blend(col,'#4a2f52',.42),n=Math.ceil(r*TAU/6);for(let i=0;i<n;i++){const u=i/n;if(u<from||u>to||u<from+.2&&hash2(i>>1,2,5)<.5)continue;const a=u*TAU-1.6,c=Math.cos(a),s=Math.sin(a),w=Math.ceil(5*(u-from)/(to-from+.01))+1;for(let j=0;j<w;j++){X.fillStyle=j?j>2&&j===w-1?dusk:col:core;X.fillRect(R(x+c*(r-j*7)),R(y+s*(r-j*7)),8,8)}}}
const MOTHLET=[0,1].map(f=>pix(8,8,.26,4,4,c=>ART.moth(c,f)));
function render(){
  const[lampX,lampY]=lampPos();const sh=calm?0:G.shake*16*save.set.shake/100,cx=R(G.x)-R(VW/2-rnd(sh,-sh)),cy=R(G.y)-R(VH/2-rnd(sh,-sh));X.setTransform(.5,0,0,.5,-cx/2,-cy/2);X.imageSmoothingEnabled=false;viewAt(cx,cy,cx+cv.width*2,cy+cv.height*2);
  groundDraw(cx,cy);const lit=[],posts=[];eachLamp(l=>{posts.push(l);if(G.lamps[l.k])lit.push(l)});
  for(const f of G.fx)if(f.k==='scorch'){X.globalAlpha=Math.min(.45,f.t);oval(f.x,f.y,f.r,f.r*.5,'#0c1a1e')}X.globalAlpha=1;
  for(const z of G.zones){if(outside(z.x,z.y,z.r*1.7+50,z.r*1.7+70))continue;if(z.arm){armPatch(z);continue}if(z.cloud||z.well){patch(z);continue}if(z.pale)palePatch(z);else firePatch(z)}
  for(const f of G.fx)if(f.k==='mark'){const c=f.col||DANGER();X.globalAlpha=.35;oval(f.x,f.y,f.r,f.r,c);X.globalAlpha=1;oval(f.x,f.y,f.r,f.r,0,c,4);const r=f.r*(1-f.t/f.m);if(r>6)oval(f.x,f.y,r,r,0,'#ffdf94',4)}
    else if(f.k==='lane'){const c=Math.cos(f.a),s=Math.sin(f.a),u=1-f.t/f.m,n=f.len/10|0;for(const o of[-1,1]){X.fillStyle=f.col;for(let i=1;i<n;i+=1){const q=i*10;X.fillRect(R(f.x+c*q-s*o*f.w),R(f.y+s*q+c*o*f.w),4,4)}}X.globalAlpha=.3;X.fillStyle=f.col;const z=R(f.w*1.4);for(let i=1;i<n*u;i++)X.fillRect(R(f.x+c*i*10-z/2),R(f.y+s*i*10-z/2),z,z);X.globalAlpha=1}
    else if(f.k==='sigil'){const u=1-f.t/f.m,a=Math.min(1,u*5,f.t*3);X.globalAlpha=.25*a;oval(f.x,f.y,f.r,f.r*.66,f.col);X.globalAlpha=a;oval(f.x,f.y,f.r,f.r*.66,0,f.col,2);for(let i=0;i<5;i++){const b=i/5*TAU+u*1.4;sign(i,f.x+Math.cos(b)*f.r*.8,f.y+Math.sin(b)*f.r*.52,2,'#fff')}X.globalAlpha=1}
  for(const m of G.mires){const a=Math.min(1,m.t*2,(m.m-m.t)*5);X.globalAlpha=.75*a;for(const k of[1,.66,.33])oval(m.x,m.y,m.r*k,m.r*.7*k,0,'#dfe8ea',2);X.fillStyle='#dfe8ea';for(let i=0;i<8;i++){const b=i/8*TAU+m.x;for(let j=2;j<m.r/6;j++)X.fillRect(R(m.x+Math.cos(b)*j*6),R(m.y+Math.sin(b)*j*4.2),2,2)}X.globalAlpha=1}
  for(const f of G.fx)if(f.k==='spike')FX.spikes(f,f.t/f.m);
  for(const f of G.fx)if(f.k==='boom')FX.boom(f,f.t/f.m,true);
  wonderGround();if(G.rite)riteGround(G.rite);if(G.king)kingGround();
  const aura=G.weps.find(w=>w.id==='glow');if(aura){const r=78*wstat(aura).area,c=tier(aura),[A,B]=HUE.glow[c],beat=clamp(1-(G.t-(aura.lit??-9))/.22,0,1);X.globalAlpha=.13+.1*beat;oval(G.x,G.y,r,r,A);X.globalAlpha=.6;oval(G.x,G.y,r,r,0,B,c>1?4:2);if(c){X.fillStyle=B;const n=c*6+2;for(let i=0;i<n;i++){const a=i/n*TAU+(calm?0:clock*.5),q=r-10-(calm?0:(clock*22+i*17)%26),z=i%2?4:6;X.globalAlpha=.75;X.fillRect(R(G.x+Math.cos(a)*q)-z/2,R(G.y+Math.sin(a)*q)-z/2,z,z)}}X.globalAlpha=1}
  for(const g of G.gems){const a=G.t-g.b,y=g.y-(a<.28?Math.sin(a/.28*Math.PI)*16:Math.sin(clock*4+g.x)*1.5);put(SPARK[g.v>19?3:g.v>4?2:g.v>1?1:0],g.x,y);if((clock*.7+g.x*.013)%1<.07){X.fillStyle='#fff';const x=R(g.x),v=R(y-4);X.fillRect(x-4,v,10,2);X.fillRect(x,v-4,2,10)}}
  for(const p of G.drops){const s=p.k==='coin'?10:p.k==='glass'?12:p.k==='chest'?p.gold?30:24:p.k==='relic'?26:p.k==='light'?p.big?20:14:16,hop=p.t<.4?Math.abs(Math.cos(p.t/.4*Math.PI*1.5))*(1-p.t/.4)*30:0,y=p.y-hop+Math.sin(p.t*4)*2;if(p.k!=='coin'&&p.k!=='glass'){const r=(p.k==='chest'?46:p.big?52:p.k==='light'?34:28)+R(Math.sin(p.t*5)*4);X.globalAlpha=.8;gl(GL.warm,p.x,y,r)}X.globalAlpha=.4;oval(p.x,p.y+s,s*.8,4,INK);X.globalAlpha=1;put(p.k==='coin'?coinTurn((p.t*9+p.x|0)&3):icon(p.k,s),p.x,y);if(p.gold){X.globalAlpha=.6;gl(GL.warm,p.x,y,58);X.globalAlpha=1}if(p.k==='chest')for(let i=0;i<4;i++){const u=(p.t*.8+i/4)%1;X.fillStyle=i%2?'#fff':'#ffdf94';X.fillRect(R(p.x+Math.sin(i*2.4+p.t)*22),R(y+8-u*38),u<.6?4:2,u<.6?4:2)}}
  // cast, far to near
  shadows();const list=G.foes.filter(e=>Math.abs(e.x-G.x)<VW/2+90&&Math.abs(e.y-G.y)<VH/2+200);if(save.set.shadows){X.globalAlpha=.4;for(const e of list){const k=e.r*(1-Math.min(.4,e.up*(e.boss?.008:.014)));oval(e.x,e.y+e.r,k,k*.35,'#06161a')}oval(G.x,G.y+FEET-1,16,6,'#06161a');X.globalAlpha=1}
  for(const e of list)e.z=e.y+e.r*.5-14;G.z=G.y+23;list.push(G);for(const s of cover){s.z=s.y;list.push(s)}if(G.pal&&save.mott)list.push({z:G.pal.y+15,pal:1});if(G.ev?.id==='peddler'){G.ev.z=G.ev.y;G.ev.npc=1;list.push(G.ev)}for(const l of posts){l.z=l.y;list.push(l)}for(const z of G.zones)if(STANDS[z.arm]){z.z=z.y;list.push(z)}for(const s of G.shots)if(LOW[s.k]){s.z=s.y+s.r*.3;list.push(s)}list.sort((a,b)=>a.z-b.z);
  for(const f of G.fx){const k=f.t/f.m;
    if(f.k==='die')falling(f,k);
    if(f.k==='ghost'){const sp=spr(f.kind);X.globalAlpha=.5*k;draw1(sp.n[BLOWS],sp.s,f.x,f.y,f.flip);X.globalAlpha=1}
    if(f.k==='fallen'&&f.kind==='unlit'){kingFalls(f,k);continue}
    if(f.k==='fallen'){const sp=spr(f.kind),x=f.x+(calm?0:rnd(5,-5));if(k>.45)blit(sp,HURT,x,f.y,f.flip,(f.t*5|0)%2===0);else draw1(sp.d[Math.min(3,(.45-k)/.11|0)],sp.s,x,f.y,f.flip)}}
  for(const e of list){if(e===G){hero();continue}if(e.prop){propDraw(e);continue}if(e.cues){kingDraw(e);continue}if(e.pal){palDraw();continue}if(LOW[e.k]){SHOT[e.k](e);continue}if(e.arm){STANDS[e.arm](e);continue}if(e.npc){put(PEDDLER[(clock*2|0)%2],e.x,e.y-20);continue}if(e.a){thing(e);continue}if(e.k){put(lampArt[G.lamps[e.k]?1:0],e.x,e.y-50);continue}
    const big=e.boss||e.elite,sp=spr(e.elite?e.kind+'+':e.kind),fly=!!WINGS[e.kind],fr=e.fr=frameOf(e,Math.hypot(e.x-G.x,e.y-G.y)),fl=e.fc=e.flee>0&&Math.abs(e.hx)>.2?e.hx<0:e.fc===undefined||Math.abs(e.x-G.x)>8?e.x>G.x:e.fc,near1=big?2:1;
    let y=e.y-(e.air||0)-(e.act&&e.boss?0:e.up),x=e.x,sx=0,sy=0;if(e.kind==='shade')X.globalAlpha=.82;if(e.kind==='mourner')X.globalAlpha=e.guard?.5:.95;{if(e.atk>0){const l=Math.hypot(G.x-e.x,G.y-e.y)||1,q=Math.sin(Math.min(1,e.atk/(e.atkM||.3))*Math.PI)*(big?9:6);x+=(G.x-e.x)/l*q;y+=(G.y-e.y)/l*q}if(e.act===1&&!big&&!calm){x+=Math.sin(clock*60)*1.6}}if(fly||e.kind==='hollow')y+=Math.sin(e.ph*1.9)*(e.boss?5:2.5);if(e.sq){sx=(e.sq>0?3:-3)*near1;sy=(e.sq>0?-6:8)*near1}
    if(e.boss){if(e.act==='crouch'){sx=8;sy=-22+R(Math.sin(e.ph*40)*2)}else if(e.act==='air'){sx=-6;sy=16}else if(e.land>0){sx=14*e.land/.28;sy=-34*e.land/.28}if((e.act==='aim'||e.act==='pull')&&!calm)x+=rnd(4,-4)}
    if(e.act==='down'||e.act==='up'&&e.rise>0){X.globalAlpha=1;continue}
    if(e.elite){const q=e.r*1.15+(calm?0:Math.sin(clock*5)*2);X.globalAlpha=.8;oval(e.x,e.y+e.r*.85,q,q*.42,0,{swift:'#8fe0ff',stony:'#b9c4c0',teeming:'#8fc46a',spiteful:'#ff6fa8',mending:'#8fe0a0'}[e.trait],2);X.globalAlpha=1}
    if(e.rise>0){const q=e.riseM?clamp(1-e.rise/e.riseM,0,1):1,h=sp.s,im=sp.n[fr],k=R(h*q);if(k>1){if(e.rise>.12)X.globalAlpha=.55+.45*q;const im2=(e.rise*14|0)%3===0?sp.f[fr]:im,s=im2.width/h;X.save();X.translate(R(x),R(y+h/2-k));if(fl)X.scale(-1,1);X.drawImage(im2,0,0,im2.width,Math.max(1,Math.round(k*s)),-h/2,0,h,k);X.restore();X.globalAlpha=1}continue}
    const tip=big?clamp((e.hx||0)*.07+Math.sin(e.wk*TAU)*.02,-.12,.12):0;if(tip){X.save();X.transform(1,0,-tip,1,tip*(y+sp.s/2),0)}blit(sp,fr,x,y,fl,e.fl>0&&!big,sx,sy);if(tip)X.restore();X.globalAlpha=1;if(e.guard>0&&e.boss){X.globalAlpha=.7;oval(x,y,e.r*1.25,e.r*1.3,0,'#ffdf94',4);X.globalAlpha=1}
    status(e,x,y,near1);
    if(e.burn>0)for(let i=0;i<near1;i++)put(FLAME[(clock*9+e.ph+i|0)%2],x+(near1>1?(i*2-1)*e.r*.5:0),y-e.r*.7);
    if(e.stun>0&&!e.boss){X.fillStyle='#fff2b8';for(let i=0;i<3;i++){const a=clock*9+i*2.1;X.fillRect(R(x+Math.cos(a)*e.r*.8),R(y-tall(e,sp)-2+Math.sin(a)*4),4,4)}}
    if(e.fl>0&&big){X.globalAlpha=.3;blit(sp,fr,x,y,fl,true,sx,sy);X.globalAlpha=1}
    if(e.elite||save.set.bars&&!e.boss){const x=R(e.x),t=R(e.y-(e.up||0)-tall(e,sp)-14);X.fillStyle=INK;X.fillRect(x-24,t,48,8);X.fillStyle=tone('danger');X.fillRect(x-22,t+2,Math.max(0,R(44*e.hp/e.max)),4)}}
  for(const s of G.shots){if(LOW[s.k])continue;if(SHOT[s.k]){SHOT[s.k](s);continue}if(s.k==='flask')put(spin('flask',14,(clock*20|0)%8),s.x,s.y);if(s.k==='fly'){const[A,B]=HUE.ring[s.c||0],L=s.evo?.05:.032;for(const j of s.evo?[3,2,1]:[2,1])oval(s.x-s.vx*L*j,s.y-s.vy*L*j,s.r*(1-j*.24),s.r*(1-j*.24),A);orb(s.x,s.y,s.r,s.lit?B:A,s.lit?'#fff':B)}if(s.k==='wave')slash(s.x-Math.cos(s.a)*s.r,s.y-Math.sin(s.a)*s.r,s.a,s.r*1.5,0,1);if(s.k==='star'){const x=R(s.x),y=R(s.y),q=R(s.r*1.5),h=R(s.r*.8);X.fillStyle='#9fe8ff';X.fillRect(x-q,y-2,q*2,4);X.fillRect(x-2,y-q,4,q*2);X.fillRect(x-h,y-h,h*2,h*2);X.fillStyle='#fff';X.fillRect(x-4,y-4,8,8)}if(s.k==='moon')SHOT.moonshot(s)}
  // darkness, with holes cut by every light
  const q=light.width/VW,dim=G.dead?clamp((G.dieT-.5)/1.1,.08,1):1,rad=(G.snuff>0||G.hush>0?210:G.hero==='corin'?345:410)*Math.min(WIDE,1.75)*(MOTT.get(save.mott)?.help==='light'?1.25:1)*dim+(calm?0:Math.round(Math.sin(clock*5))*4);const wax=l=>Math.min(1,.15+(G.t-(G.lampT[l.k]??-9))*2.2)*(calm?1:1+Math.round(Math.sin(clock*7+l.x))*.02);LX.imageSmoothingEnabled=false;LX.globalCompositeOperation='source-over';LX.clearRect(0,0,light.width,light.height);LX.fillStyle=G.room?'#0a061266':G.moonlit>0?P.dark.slice(0,7)+'a8':P.dark;LX.fillRect(0,0,light.width,light.height);LX.globalCompositeOperation='destination-out';
  const hole=(x,y,r)=>LX.drawImage(GL.hole,Math.round((x-r-cx)*q),Math.round((y-r-cy)*q),Math.round(r*2*q),Math.round(r*2*q));hole(G.x,G.y,rad);for(const l of lit)hole(l.x,l.y-40,210*wax(l));for(const f of G.fx)if(f.k==='boom'||f.k==='bolt')hole(f.x,f.y,(f.r||70)*2.4*(f.t/f.m));for(const z of G.zones)hole(z.x,z.y,z.arm?SHEDS[z.arm]||z.r*1.4:z.r*2);for(const p of G.drops)if(p.k==='light')hole(p.x,p.y,p.big?120:80);if(G.boss)hole(G.boss.x,G.boss.y-(G.boss.cues?50:0),G.boss.cues?330:190);if(G.king)kingHoles(hole);const homes=cover.filter(litHome);for(const s of homes)hole(s.x,s.y-30,190);for(const e of list)if(e.kind==='candle')hole(e.x,e.y-10,80);if(G.rite)hole(G.rite.x,G.rite.y,G.rite.r*2.6*Math.min(1,G.rite.t*2));for(const f of G.fx)if(f.k==='mark'||f.k==='sigil')hole(f.x,f.y,f.r*1.5);
  X.drawImage(light,cx,cy,light.width*4,light.height*4);
  // light sources
  X.globalCompositeOperation='lighter';gl(GL.lamp,lampX,lampY,96*dim);for(const l of lit)gl(GL.lamp,l.x,l.y-73,120*wax(l));for(const s of homes)gl(GL.lamp,s.x,s.y-20,120);for(const e of list)if(e.kind==='candle')gl(GL.lamp,e.x,e.y-18,46);for(const f of G.fx)if(f.k==='flare')gl(GL.warm,lampX,lampY,20+40*f.t/f.m);const rich=save.set.quality!=='low';if(rich)for(const s of G.shots)if(BRIGHT[s.k])gl(s.k==='star'?GL.lamp:GL.warm,s.x,s.y,s.r*(s.k==='star'?5:2.6));
  const fw=held('ring');let ps=[];if(fw){if(fw.id==='ring')ps=flies(fw,wstat(fw));if(has('strays'))for(const z of G.zones)if(z.main)ps.push(...strays(z));if(has('escort'))for(const s of G.shots)if(s.src==='moon')ps.push(...escorts(s));if(rich)for(const[x,y]of ps)gl(GL.warm,x,y,24)}
  if(rich)for(const b of G.bad)gl(GL.pink,b.x,b.y,18);X.globalCompositeOperation='source-over';
  const fly=has('fat')?10:6,[fa,fb]=HUE.ring[fw?tier(fw):0];if(fw)for(const lag of[.09,.045])for(const[x,y]of flies(fw,wstat(fw),lag))oval(x,y,lag>.06?2:4,lag>.06?2:4,fa);for(const[x,y]of ps)orb(x,y,fly+(calm?0:R(Math.sin(clock*12+x)*1.5)),fa,fb);
  for(const l of lit)for(let i=0;i<2;i++){const a=clock*(1.6+i*.5)+l.x+i*3;put(MOTHLET[(clock*12+i*2|0)&1],l.x+Math.cos(a)*(22+i*12),l.y-73+Math.sin(a*1.7)*14)}
  armSky();wonderSky();if(G.king)kingSky(cx,cy);trapsOver();if(!calm&&!G.room)air(cx,cy);if(G.rite)riteSky(G.rite);
  if(G.ward){X.globalAlpha=calm?.8:.6+.3*Math.sin(clock*8);oval(G.x,G.y,30,32,0,'#9fe8ff',4);X.globalAlpha=1}
  for(const b of G.bad)b.k?put(missile(b),b.x,b.y):orb(b.x,b.y,b.r,'#ff6fa8','#fff');
  for(const b of G.bits)if(b.smoke&&!outside(b.x,b.y,24,24)){const u=b.t/b.m;X.globalAlpha=u>.5?.55:.3;oval(b.x,b.y,b.smoke*(1.5-u),b.smoke*(1.3-u*.8),b.col);X.globalAlpha=1}
  // Sparks are streaks along their flight, a pale point in front: flowing, and made of whole pixels like everything else.
  X.globalCompositeOperation='lighter';
  for(const b of G.bits){if(b.smoke||outside(b.x,b.y,24,24))continue;if(b.coin){X.fillStyle=b.col;const k=b.t<.12?2:4;X.fillRect(R(b.x),R(b.y),k,k);continue}
    const sp=Math.hypot(b.vx||0,b.vy||0),u=b.m?clamp(b.t/b.m,0,1):clamp(b.t/.3,0,1),l=(Math.min(20,sp*.055)+2)*Math.min(1,u*1.6);if(sp>12&&l>3)rod(b.x,b.y,b.x-b.vx/sp*l,b.y-b.vy/sp*l,sp>150&&u>.5?4:2,b.col);else dot(b.x,b.y,u>.4?4:2,b.col);if(u>.3)dot(b.x,b.y,2,'#fff')}
  X.globalCompositeOperation='source-over';
  for(const f of G.fx){const k=f.t/f.m;FX[f.k]?.(f,k,false);
    if(f.k==='rise'){const w=R(30*Math.sin(k*Math.PI))+4,x=R(G.x),y=R(G.y+20);X.globalAlpha=.28;X.fillStyle='#ffdf94';X.fillRect(x-w,y-VH,w*2,VH);X.globalAlpha=.3;X.fillStyle='#fff';X.fillRect(x-R(w*.4),y-VH,R(w*.4)*2,VH);const r=80*(1-k);if(r>6)oval(G.x,G.y+18,r,r*.45,0,'#ffdf94',4)}
    if(f.k==='sweep'){const u=1-k,to=Math.min(1,u*2.2),from=clamp((u-.4)*1.7,0,1);X.globalAlpha=.95;const[A,B]=HUE.pole[f.c||0];for(const q of f.hv?[1,.74]:[1])f.full?whirl(G.x,G.y,f.r*q,from,to,A,B):slash(G.x,G.y,f.a,f.r*q,from,to,A,B)}
    if(f.k==='bolt'){const on=save.set.flash||k>.6||(k*20|0)%2;X.globalAlpha=on?1:.35;const br=f.w;for(let j=0;j<44;j+=4){X.fillStyle=(f.pal||HUE.storm[f.c||0])[0];X.fillRect(R(f.x+f.z[3]+br*(j*.9+(j%12))),R(f.y-240+j),j<24?4:2,4)}put(fireball(sized(30+(f.c||0)*6,2),clamp((1-k)*6|0,on&&!save.set.flash?0:1,5),(f.pal||HUE.storm[f.c||0])[0],'#ffffff',(f.x|0)&1),f.x,f.y);for(const[w,col]of k>.4?[[8+(f.c>1?4:0),f.pal?f.pal[0]:HUE.storm[f.c||0][1]],[4,'#fff']]:[[2,(f.pal||HUE.storm[f.c||0])[0]]]){X.fillStyle=col;for(let i=0;i<7;i++){const x0=f.z[i],x1=i<6?f.z[i+1]:0;for(let j=0;j<60;j+=4)X.fillRect(R(f.x+x0+(x1-x0)*j/60-w/2),R(f.y-420+i*60+j),w,4)}}}}
  X.globalAlpha=1;
  for(const p of G.drops)if(p.k==='chest'){const dx=p.x-G.x,dy=p.y-G.y,w=VW/2-44,h=VH/2-70;if(Math.abs(dx)<w+20&&Math.abs(dy)<h+40)continue;const q=Math.min(w/Math.abs(dx||1),h/Math.abs(dy||1)),x=G.x+dx*q,y=G.y+dy*q,a=Math.atan2(dy,dx),b=calm?0:Math.sin(clock*7)*3;orb(x,y,20,'#123339','#123339');put(icon('chest',14),x,y);for(let i=0;i<5;i++){const u=26+b+(4-i)*2.5,k=(i+1)*2;X.fillStyle='#ffdf94';X.fillRect(R(x+Math.cos(a)*u-k/2),R(y+Math.sin(a)*u-k/2),k,k)}}
  for(const n of G.nums){if(outside(n.x,n.y,60,60))continue;const d=(n.heal||n.xp?'+':'')+n.v,u=1-n.t/.6,x=R(n.x-d.length*4+n.vx*u+(n.crit&&u<.3&&!calm?rnd(4,-4):0)),y=R(n.y-Math.sin(Math.min(1,u*1.25)*Math.PI*.7)*(n.crit?38:26)-6);if(n.t<.1&&(n.t*60|0)%2)continue;for(let i=0;i<d.length;i++)X.drawImage(NUM[n.xp?3:n.heal?2:n.crit?1:0][d[i]==='+'?10:d[i]],x+i*8,y,10,14)}
  const bx=R(G.x),by=R(G.y+30);X.fillStyle=INK;X.fillRect(bx-22,by,44,8);X.fillStyle='#5c2230';X.fillRect(bx-20,by+2,40,4);X.fillStyle='#fff2b8';X.fillRect(bx-20,by+2,R(40*clamp(G.lag/G.max,0,1)),4);X.fillStyle=tone('danger');X.fillRect(bx-20,by+2,R(40*clamp(G.hp/G.max,0,1)),4);
  X.setTransform(1,0,0,1,0,0);viewAt(-1e9,-1e9,1e9,1e9);
  if(G.redT>0||G.hp<G.max*.25){X.fillStyle=tone('danger');X.globalAlpha=Math.min(.7,Math.max(G.redT*1.6,G.hp<G.max*.25?.2+.25*clamp(G.beatT-.5,0,.45)*2:0));const w=cv.width,h=cv.height;X.fillRect(0,0,w,4);X.fillRect(0,h-4,w,4);X.fillRect(0,4,4,h-8);X.fillRect(w-4,4,4,h-8);X.globalAlpha=1}
  const base=touch1()&&stickAt();if(mode==='play'&&(stick.on&&stick.touch||base)){if(!stick.on){[stick.x,stick.y]=base;stick.dx=stick.dy=0}const k=VW/cw*(cw*dpr/PX/cv.width);X.setTransform(.5,0,0,.5,0,0);X.globalAlpha=.45;oval(stick.x*k,stick.y*k,46*k,46*k,'#081a1f','#f6eeda',4);oval((stick.x+stick.dx)*k,(stick.y+stick.dy)*k,20*k,20*k,'#f6eeda');X.globalAlpha=1}}

const DANGER=()=>save.set.colours==='redgreen'?'#4fa8ff':save.set.colours==='blueyellow'?'#ff4f7a':tone('danger');
// Shots, ground patches and flashes of the newer tools.
const SHOT={
  ladle(s){const[A,B]=HUE.broth[s.c||0];oval(s.x,s.y,9,8,INK);oval(s.x,s.y,7,6,A);oval(s.x-2,s.y-2,3,2,B)},
  pellet(s){const[A,B]=HUE.spark[Math.min(3,s.c||0)],l=Math.hypot(s.vx,s.vy)||1,x=s.vx/l,y=s.vy/l;for(let i=3;i>=0;i--){X.fillStyle=i?A:B;const q=i?4:6;X.globalAlpha=i>2?.4:1;X.fillRect(R(s.x-x*i*7)-q/2,R(s.y-y*i*7)-q/2,q,q)}X.globalAlpha=1},
  shard(s){const l=Math.hypot(s.vx,s.vy)||1,x=s.vx/l,y=s.vy/l;for(let i=0;i<5;i++){X.fillStyle=i<1?'#fff':s.col;const q=i<1?4:i<4?6:4;X.fillRect(R(s.x-x*i*4)-q/2,R(s.y-y*i*4)-q/2,q,q)}},
  blade(s){const a=clock*16+s.vx,n=6;for(let i=-n;i<=n;i++){const c=Math.cos(a)*i*2.2,d=Math.sin(a)*i*2.2,q=6-Math.abs(i)*.6;X.fillStyle=Math.abs(i)<2?'#fff':s.col;X.fillRect(R(s.x+c)-R(q/2),R(s.y+d)-R(q/2),Math.max(2,R(q)),Math.max(2,R(q)))}},
};
function patch(z){const a=Math.min(1,z.t*3),r=z.r*Math.min(1,.3+(G.t-z.b)*5);
  if(z.well){const u=(G.t*1.6)%1,col=shed(z.el);X.globalAlpha=.75*a;oval(z.x,z.y,r,r*.72,'#1c1230');X.globalAlpha=a;for(let i=0;i<3;i++){const q=1-(u+i/3)%1;oval(z.x,z.y,Math.max(6,r*1.5*q),Math.max(4,r*1.08*q),0,col,2)}oval(z.x,z.y,r*.42,r*.3,'#0a0614');for(let i=0;i<10;i++){const q=1-(G.t*1.3+i*.37)%1,b=i*2.4+G.t*4;X.fillStyle=i%3?col:'#fff';X.fillRect(R(z.x+Math.cos(b)*r*1.5*q),R(z.y+Math.sin(b)*r*1.05*q),4,4)}X.globalAlpha=1;return}
  const[A,B]=z.c!==undefined&&HUE[z.src]?HUE[z.src][z.c]:[shed(z.el),'#ffffff'];if(z.snow){snowPatch(z,a,r);return}ground1(z,settled(z),0,A,B,a,3.5);X.globalAlpha=a*.9;const n=Math.min(12,Math.round(z.r/9));for(let i=0;i<n;i++){const q=(G.t*(.5+i%3*.18)+i*.41)%1,b=i*2.4+z.b,d=r*(.2+.7*((i*7)%5)/5),s=q<.75?R(2+q*6):0;if(s)oval(z.x+Math.cos(b)*d,z.y+Math.sin(b)*d*.7-q*14,s,s,A,B,2)}X.globalAlpha=1}
const FX={
  spike(){},
  soul(f,k){const u=1-k,x=f.x+(G.x-f.x)*u*u,y=f.y+(G.y-f.y)*u*u-Math.sin(u*Math.PI)*26;oval(x,y,5,5,'#e04a5c');oval(x,y,2,2,'#fff')}
};
function status(e,x,y,big){
  if(e.ice>0)put(iceArt(sized(e.r*2.3,2)),x,y);
  if(e.pois>0)for(let i=0;i<big+1;i++){const q=(clock*1.4+i*.4+e.ph)%1;X.globalAlpha=1-q;X.fillStyle='#a4e05c';X.fillRect(R(x+Math.sin(i*3+e.ph)*e.r*.7),R(y-e.r*.4-q*18),4,4);X.globalAlpha=1}
  if(e.curse>G.t){const t=R(y-e.r-12+Math.sin(clock*6)*2),q=R(x);X.fillStyle='#b48cf0';X.fillRect(q-6,t,12,2);X.fillRect(q-2,t-4,4,10)}}
