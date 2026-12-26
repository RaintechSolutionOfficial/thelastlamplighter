/* ---------- the lie of the land ---------- */
// The ground is a country, not a tile. Rivers, lakes, footpaths and ledges come from slow noise over the whole map, so they run on from one
// square into the next. The same functions answer "what am I standing on" and paint the picture, so what you see is what slows you.
const landId=()=>(G?.id||0)%997; // what stands where changes with the night; the rivers and lakes of a place never do
const swell=(x,y,s,n)=>lump(x/s,y/s,P.seed*5+n)*.7+lump(x/s*2.7+11,y/s*2.7,P.seed*5+n+40)*.3;
// The country is bent a little before it is read, or its shores would run along the lines of the noise.
let bx=0,by=0;const bend=(x,y)=>{const u=x*.0052,v=y*.0052;bx=x+(lump(u,v,P.seed+91)-.5)*230;by=y+(lump(u+7,v+3,P.seed+92)-.5)*230};
// Nothing runs through the start, or through a spot where something waits for you.
function dryness(x,y){const h=Math.hypot(x,y)+(lump(x*.011,y*.011,P.seed+93)-.5)*190;let d=h<520?(520-h)*1.7:0;const s=G?.sites?.get(gk(Math.floor(x/CH),Math.floor(y/CH)));if(s)d=Math.max(d,(300-Math.hypot(x-s.x,y-s.y))*2.4);return d}
// How far from its bank one river, lake or canal is, in steps of the world. Above nought is in it.
function depthOf(l,x,y,dry){if(l.canal){const n=l.canal*CH,c=(Math.round(y/n-.5)+.5)*n,u=(x%CH+CH)%CH;return Math.min(l.w-Math.abs(y-c),Math.min(u,CH-u)-58)-dry}
  return(l.run?l.w*(.6+.8*lump(x/420,y/420,P.seed+l.n))-Math.abs(swell(bx,by,l.s,l.n)-.5)*l.s*1.7:(swell(bx,by,l.s,l.n)-l.at)*l.s*1.7)-dry}
let WET='';
function wet(x,y){WET='';let m=-999;if(x>=990*CH||!P.land.wet)return m;const dry=dryness(x,y);if(dry>420)return m;bend(x,y);for(const l of P.land.wet){const d=depthOf(l,x,y,dry);if(d>m){m=d;WET=l.k}}return m}
// Footpaths: one set wanders east and west, the other north and south, and where they meet there is a crossroads.
const strand=(a,b,S,q)=>{const m=b/S-.5,k0=Math.floor(m);let d=1e9;for(let k=k0;k<k0+2;k++){const f=(k+.5)*S+Math.sin(a*.0031+k*2.1+q)*105+Math.sin(a*.0083+k*3.7+q*2)*38;d=Math.min(d,Math.abs(b-f))}return d*.88};
const trail=(x,y)=>{const t=P.land.trail;return t?t.w-Math.min(strand(x,y,t.s,P.seed),strand(y,x,t.s*1.24,P.seed*1.7)):-99};
const flatCol=k=>P.land.hue?.[k]||FLAT[k];

/* ---- the stuff it is made of: 256 dots square, and it repeats without a seam ---- */
const wrapped=(cell,seed)=>once('wn'+cell+'_'+seed,()=>{const o=new Float32Array(65536),n=256/cell,f=v=>v*v*(3-2*v);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=x/cell|0,j=y/cell|0,a=f(x/cell-i),b=f(y/cell-j),h=(p,q)=>hash2(p%n,q%n,seed);o[y<<8|x]=(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b}return o});
const mixInk=(v,q,t)=>{const r=v&255,g=v>>8&255,b=v>>16&255;return(255<<24|(b+((q>>16&255)-b)*t)<<16|(g+((q>>8&255)-g)*t)<<8|(r+((q&255)-r)*t))>>>0};
function weave(f,stamps=[]){const o=new Uint32Array(65536);for(let y=0;y<256;y++)for(let x=0;x<256;x++)o[y<<8|x]=f(x,y,BAYER[(y&3)*4+(x&3)]/16-.47);
  let s=1;for(const[n,cols,shapes]of stamps)for(let i=0;i<n;i++){s++;const x=hash2(i,s,1)*256|0,y=hash2(i,s,2)*256|0,C=cols[hash2(i,s,3)*cols.length|0].map(c=>ink4(c));for(const[a,b,k]of shapes[hash2(i,s,4)*shapes.length|0])o[(y+b&255)<<8|x+a&255]=C[k||0]}return o}
const TUFT=[[[0,0],[0,-1],[-1,-2],[1,-1],[2,-2,1]],[[0,0],[-1,-1],[-2,-2,1],[1,-1],[1,-2,1]],[[0,0],[0,-1],[0,-2,1]],[[0,0],[1,0],[0,-1],[2,-1,1],[-1,-1]]],
  PEBBLE=[[[0,0],[1,0],[0,1,1],[1,1,1]],[[0,0],[1,0],[2,0],[0,1,1],[1,1,1],[2,1,1]],[[0,0],[0,1,1]],[[0,0],[1,0],[0,-1],[1,-1],[0,1,1],[1,1,1],[2,0,1]]],
  LEAF=[[[0,0],[1,0,1]],[[0,0],[0,1,1]],[[0,0],[1,1,1],[1,0]]],CRACK=[[[0,0],[1,0],[2,1],[3,1],[4,2],[4,3],[5,3]],[[0,0],[0,1],[-1,2],[-1,3],[-2,4],[1,4],[2,5]],[[0,0],[1,1],[2,1],[3,0],[4,0],[5,-1]]],
  CUP=[[[0,0],[1,0],[2,0],[1,1,1],[1,-1]],[[0,0],[1,0],[0,1,1]]];
const three=(C,a=.42,b=.6)=>{const A=wrapped(32,3),B=wrapped(8,5),K=C.map(c=>ink4(c));return(x,y,q)=>{const p=y<<8|x,v=A[p]*.62+B[p]*.38+q*.1;return K[v<a?1:v>b?2:0]}};
// C is always the common colour, the darker one and the lighter one.
const turf=(C,blades,more=[],n=620)=>()=>weave(three(C),[[n,blades,TUFT],...more]);
const earth=(C,stones,more=[],n=170)=>()=>weave(three(C,.4,.63),[[n,stones,PEBBLE],...more]);
const drift=(C,shine)=>()=>{const A=wrapped(32,7),B=wrapped(16,9),K=C.map(c=>ink4(c)),S=ink4(shine);return weave((x,y,q)=>{const p=y<<8|x,w=Math.sin((y+A[p]*26)*.3925+B[p]*3);return hash2(x>>1,y>>1,4)<.004?S:w+q*.7>.86?K[2]:w+q*.7<-.9?K[1]:K[0]})};
// Laid stones in courses. Every stone has its own shade, a lit upper edge and a dark lower one; some are cracked and some are gone.
const courses=(w,h,joint,hi,lo,tones,{gone=0,bare=joint,crack='',wear=.05}={})=>()=>{const[J,H,L,D]=[joint,hi,lo,bare].map(c=>ink4(c)),T=tones.map(c=>ink4(c)),n=256/w,m=256/h,Q=crack&&ink4(crack);
  return weave((x,y)=>{const j=y/h|0,X=x+(j&1)*(w>>1)&255,i=X/w|0,u=X%w,v=y%h,r=hash2(i%n,j%m,3);if(u===0||v===0)return J;if(r<gone)return hash2(x>>1,y>>1,6)<.25?J:D;if(v===1||u===1&&r>.5)return H;if(v===h-1||u===w-1)return L;if(Q&&r>.86&&Math.abs(u-w/2-(hash2(v>>1,i+j*9,8)-.5)*5)<.8)return Q;return hash2(x>>1,y,7)<wear?L:T[hash2(i%n,j%m,5)*T.length|0]})};
const tileInk=f=>()=>{const c=f();return new Uint32Array(c.getContext('2d').getImageData(0,0,256,256).data.buffer.slice(0))};
const soil=k=>once('soil-'+P.id+k,P.land.soil[k]);

/* ---- one square of it, painted once and kept ---- */
const PW=320,PM=6,GW=PW+2,GH=PW+PM+2,KIND=new Uint8Array(GW*GH),DEEP=new Float32Array(GW*GH),WETS=['water','mud','tar','ice','snow','shards','ember','thorn'],CO=43;
const field=[0,1,2,3,4,5].map(()=>new Float32Array(CO*CO)),PICS=[];
// It is painted a strip at a time, so that no single picture of the game has to wait for all of it.
function*painting(c){const L=P.land,liq=L.wet||[],nf=liq.length,X0=c.x/2-1,Y0=c.y/2-PM,A2=nf,B=nf+1,T=nf+2,yard=!!P.yard;
  // the slow part is worked out every eighth dot and stretched in between
  for(let j=0;j<CO;j++)for(let i=0;i<CO;i++){const x=(X0+i*8)*2+1,y=(Y0+j*8)*2+1,p=j*CO+i,dry=dryness(x,y);bend(x,y);for(let k=0;k<nf;k++)field[k][p]=depthOf(liq[k],x,y,dry);field[A2][p]=L.a2?(swell(bx,by,L.a2.s,1)-L.a2.at)*L.a2.s:-99;field[B][p]=L.b?(swell(bx,by,L.b.s,2)-L.b.at)*L.b.s*1.7:-99;field[T][p]=trail(x,y)}
  yield;
  const grain=wrapped(8,11),fine=wrapped(4,13),code=liq.map(l=>8+WETS.indexOf(l.k)),v=[0,0,0,0,0,0],dv=[0,0,0,0,0,0],F=nf+3;
  for(let y=0;y<GH;y++){if(y%110===109)yield;const j=y>>3,b=(y&7)/8,gy=(Y0+y&255)<<8;for(let i0=0;i0*8<GW;i0++){for(let k=0;k<F;k++){const f=field[k],p=j*CO+i0,l=f[p]*(1-b)+f[p+CO]*b,r=f[p+1]*(1-b)+f[p+CO+1]*b;v[k]=l;dv[k]=(r-l)/8}
    for(let x=i0*8,e=Math.min(GW,x+8);x<e;x++){const g=gy|X0+x&255,n=(grain[g]-.5)*18+(fine[g]-.5)*7,p=y*GW+x;let k=0,d=0;for(let q=0;q<nf;q++){const w=v[q]+(liq[q].canal?0:liq[q].run?n*.45:n);if(w>d){d=w;k=code[q]}}
      if(!k){const wx=(X0+x)*2-c.x,wy=(Y0+y)*2-c.y;if(yard&&!(c.yard&&wx>62&&wx<578&&wy>62&&wy<578))k=4;else if(v[T]+n*.5>0){k=3;d=v[T]}else if(v[B]+n>0){k=2;d=v[B]}else if(c.plaza)k=5;else k=v[A2]+n*2+(BAYER[(y&3)*4+(x&3)]-7.5)*3>0?1:0}
      KIND[p]=k;DEEP[p]=d;for(let q=0;q<F;q++)v[q]+=dv[q]}}}
  yield;
  // the ponds, drifts and pools that belong to this square alone
  for(const f of c.flat){if(f.k==='thorn'||f.k==='ember')continue;const k=8+WETS.indexOf(f.k),fx=f.x/2-X0,fy=f.y/2-Y0,a=f.rx/2,b=f.ry/2;for(let y=Math.max(0,fy-b*1.2|0);y<Math.min(GH,fy+b*1.2);y++)for(let x=Math.max(0,fx-a*1.2|0);x<Math.min(GW,fx+a*1.2);x++){const p=y*GW+x;if(KIND[p]>=8&&KIND[p]!==k)continue;const dx=(x-fx)/a,dy=(y-fy)/b,l=dx*dx+dy*dy;if(l>1.5)continue;const d=(wob(Math.atan2(dy,dx),f.s)-Math.sqrt(l))*f.ry+(grain[(Y0+y&255)<<8|X0+x&255]-.5)*8;if(d>0){DEEP[p]=KIND[p]===k?Math.max(d,DEEP[p]):d;KIND[p]=k}}}
  const pool=PICS.length>=(VW*VH>12e5?52:34)?spareSquare():null,o=pool||canvas(PW,PW),cx=o.getContext('2d'),I=cx.createImageData(PW,PW),D=new Uint32Array(I.data.buffer);
  const tex=[soil('a'),L.a2&&soil('a2'),L.b&&soil('b'),L.trail&&soil('trail'),yard&&soil('street'),L.soil.plaza&&soil('plaza')],W1=ink4(L.wall[0]),W2=ink4(L.wall[1]),RIM=ink4(L.rim),INK4=ink4('#05080e'),cols=WETS.map(k=>flatCol(k)?.map(h=>ink4(h)));
  for(let y=0;y<PW;y++){if(y%64===63)yield;for(let x=0;x<PW;x++){const p=(y+PM)*GW+x+1,k=KIND[p],wx=X0+1+x,wy=Y0+PM+y,g=(wy&255)<<8|wx&255,q=BAYER[(y&3)*4+(x&3)]/16-.47;let r;
    if(k<8){r=(tex[k]||tex[0])[g];
      if(k!==2){let h=0;for(let t=1;t<6;t++)if(KIND[p-t*GW]===2){h=t;break}if(h&&h<4)r=h===1?W1:h===3||fine[g]<.4?W2:W1;else if(h)r=mixInk(r,INK4,.34)}
      else if(KIND[p-GW]!==2&&KIND[p-GW]<8)r=RIM;else if(KIND[p-1]!==2||KIND[p+1]!==2)r=mixInk(r,INK4,.3);else if(KIND[p-2*GW]!==2&&q>0)r=mixInk(r,RIM,.5);
      if(k===3&&DEEP[p]<5&&q>-.1)r=mixInk(r,INK4,.22);else if(k<2&&(KIND[p+1]>=8||KIND[p-1]>=8||KIND[p+GW]>=8))r=mixInk(r,INK4,.38)}
    else{const C=cols[k-8],d=DEEP[p],w=k-8,e=d+q*13;let h=0;for(let t=1;t<6;t++)if(KIND[p-t*GW]<8){h=t;break}
      if(w===4)r=e<7?C[0]:e<26||grain[g]<.36?C[1]:C[2];
      else if(h&&h<4)r=h===1?mixInk(W1,INK4,.15):W2;else if(h===4)r=C[0];else if(h===5)r=mixInk(C[1],C[0],.5);
      else if(d<3.4)r=C[0];else if(e<13)r=mixInk(C[1],C[0],.4);else r=e<46?C[1]:C[2];
      if(d>12&&h<1){
        if(w===0){const s=Math.sin(wy*.72+grain[g]*7);if(s>.93&&hash2(wx>>3,wy>>1,3)<.3)r=mixInk(r,C[3],.42);else if(hash2(wx,wy,8)<.0016)r=C[3]}
        else if(w===3){const s=Math.abs(grain[g]-.5);if(s<.012)r=mixInk(r,C[3],.75);else if((wx+wy>>2)%23===0&&hash2(wx+wy>>2,wx-wy>>5,2)<.4)r=mixInk(r,C[3],.4)}
        else if(w===5){const a=wx*2+wy>>4,b=wx-wy*2>>4,s=hash2(a,b,5);if((wx*2+wy&15)<1||(wx-wy*2&15)<1)r=mixInk(r,C[3],.38);else r=mixInk(s<.4?C[1]:C[2],s>.85?C[3]:C[0],s>.85?.5:s*.4)}
        else if(w===6){const s=Math.abs(grain[g]-.5)+Math.abs(fine[g]-.5)*.22;r=s<.035?C[3]:s<.07?ink4('#ff7a3c'):s<.12?ink4('#a83c1e'):mixInk(C[1],C[2],fine[g])}
        else{if(w===1&&fine[g]+q*.3>.6)r=mixInk(r,C[0],.45);if(hash2(wx>>1,wy>>1,9)<(w===2?.006:.012))r=mixInk(r,C[3],.7)}}}
    D[y*PW+x]=r}}
  yield;
  cx.putImageData(I,0,0);cx.setTransform(.5,0,0,.5,-c.x/2,-c.y/2);cx.imageSmoothingEnabled=false;
  const at=(im,x,y)=>cx.drawImage(im,R(x-im.width),R(y-im.height),im.width*2,im.height*2);
  for(const f of c.flat)if(f.k==='thorn'||f.k==='ember')at(blobArt(f.k,f.rx,f.s),f.x,f.y);
  if(c.yard)kerb(cx,c);roadOn(cx,c);dress(cx,c,at);cx.setTransform(1,0,0,1,0,0);
  c.glint=[];for(let i=0;i<34&&c.glint.length<9;i++){const x=c.x+hash2(i,c.i,c.j)*CH,y=c.y+hash2(i+50,c.i,c.j)*CH;const g=groundAt(x,y);if(g==='water'||g==='tar'||g==='ice'||g==='ember'||g==='shards')c.glint.push([x,y,g,i])}
  c.pic=o;PICS.push(c)}
let easel=null; // the one being painted ahead: {c, it}
function finishEasel(){if(easel){while(!easel.it.next().done);easel=null}}
function paintSquare(c){if(easel){const own=easel.c===c;finishEasel();if(own)return c.pic}for(const _ of painting(c));return c.pic}
// The picture of the square farthest away is painted over.
function spareSquare(){let b=0,m=-1;PICS.forEach((c,i)=>{const d=(c.x+320-G.x)**2+(c.y+320-G.y)**2;if(d>m){m=d;b=i}});const c=PICS.splice(b,1)[0],o=c.pic;c.pic=null;return o}
function kerb(cx,c){for(const[a,b,w,h,k]of[[58,58,524,6,'#9aa8a8'],[58,576,524,6,'#9aa8a8'],[58,58,6,524,'#9aa8a8'],[576,58,6,524,'#9aa8a8'],[58,582,524,4,'#2b363f']]){cx.fillStyle=k;cx.fillRect(c.x+a,c.y+b,w,h)}cx.fillStyle='#2b363f';for(let i=0;i<13;i++){cx.fillRect(c.x+90+i*40,c.y+58,2,6);cx.fillRect(c.x+90+i*40,c.y+576,2,6);cx.fillRect(c.x+58,c.y+90+i*40,6,2);cx.fillRect(c.x+576,c.y+90+i*40,6,2)}
  // four gaps in the kerb, where the gate would be
  cx.globalAlpha=.9;for(const[a,b]of[[320,61],[320,579]]){cx.fillStyle='#5d6c76';cx.fillRect(c.x+a-22,c.y+b-3,44,6)}cx.globalAlpha=1}
// The road, and a bridge wherever it meets something you would rather not walk through.
function roadOn(cx,c){const r=P.road;if(!r)return;const s=r.step,H=r.half*2,al=r.along==='x',from=al?c.x:c.y,o0=al?c.y:c.x;for(let i=Math.floor(from/s)-1;i*s<from+CH+s;i++){const m=r.f(i*s+s/2);if(m+H<o0||m-H>o0+CH)continue;const x=al?i*s:R(m-r.half),y=al?R(m-r.half):i*s,over=wet(al?i*s+s/2:m,al?m:i*s+s/2)>-6;
    if(over){cx.fillStyle='#05080e';cx.globalAlpha=.5;al?cx.fillRect(x,y+H,s,14):cx.fillRect(x+H,y,8,s);cx.globalAlpha=1}
    al?cx.drawImage(slab(hash(i,r.half)*r.n|0),x,y,s,H):cx.drawImage(slab(hash(i,r.half)*r.n|0),x,y,H+4,s);
    if(over){const B=P.land.bridge||['#c9a45c','#7a5538','#3b2a22'];for(const e of[0,1]){const a=al?y+e*(H-8)-(e?0:6):x+e*(H-6);cx.fillStyle=B[2];al?cx.fillRect(x,a,s,12):cx.fillRect(a-2,y,10,s);cx.fillStyle=B[1];al?cx.fillRect(x,a+2,s,8):cx.fillRect(a,y,6,s);cx.fillStyle=B[0];al?cx.fillRect(x,a+2,s,2):cx.fillRect(a,y,2,s);if(i%3===0){cx.fillStyle=B[2];cx.fillRect(al?x+2:a-4,al?a-10:y-6,14,22);cx.fillStyle=B[0];cx.fillRect(al?x+4:a-2,al?a-8:y-4,10,4);cx.fillStyle=B[1];cx.fillRect(al?x+4:a-2,al?a-4:y,10,14)}}}}}
// Small things that are only for looks. What grows in the water is not what grows beside it.
function dress(cx,c,at){const n=136,L=P.land;for(let i=Math.floor((c.x-40)/n);i<=(c.x+CH+40)/n;i++)for(let j=Math.floor((c.y-40)/n);j<=(c.y+CH+40)/n;j++){const h=hash2(i,j,P.seed);if(h>.62)continue;const x=i*n+hash2(i,j,31)*n*.8,y=j*n+hash2(i,j,32)*n*.8,d=wet(x,y),W=WET,g=d>0?W:groundAt(x,y);if(g&&!(d>0))continue;const l=d>16?L.afloat?.[W]:d>-34?L.bank||P.deco:P.deco;if(l?.length)at(DECO[l[h/.62*l.length|0]],x,y)}}
// The squares round the edge of the picture are painted before you get to them, one at a time.
function paintNext(cx,cy){if(easel){if(easel.it.next().done)easel=null;return}const m=330;for(let j=Math.floor((cy-m)/CH);j<=(cy+VH+m)/CH;j++)for(let i=Math.floor((cx-m)/CH);i<=(cx+VW+m)/CH;i++){const c=square(i,j);if(!c.pic){easel={c,it:painting(c)};return}}}
