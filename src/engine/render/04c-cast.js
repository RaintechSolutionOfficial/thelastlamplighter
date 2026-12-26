/* ---------- creatures in poses ---------- */
// Every ordinary creature has eighteen drawings: eight of a walk or a wingbeat that goes round, four of standing and breathing, two of getting ready, three of the blow and one of being hurt.
// `w` is how far round the walk is, `b` the breath from -1 to 1, `wind` how far it has drawn back, `act` how far the blow has gone (-1: none).
const POSES=[...Array.from({length:8},(_,i)=>({w:i/8,m:1})),...[0,1,0,-1].map((b,i)=>({b,blink:i===3})),{wind:.5},{wind:1},{act:0},{act:.5},{act:1},{hurt:1}].map(p=>({w:0,m:0,b:0,wind:0,act:-1,hurt:0,...p})),
  STAND=8,WIND=12,BLOWS=14,HURT=17;
let Q=null; // the pose being drawn. Large ones and the pictures in the book have none, and get one from the old number between 0 and 1
const pose=f=>Q||{w:f/2,m:1,b:0,wind:0,act:-1,hurt:0};
const posed=(q,draw)=>{const was=Q;Q=q;try{return draw()}finally{Q=was}};
// Shapes with one line round all of them together. A line round each would fill something this small with black. [path, colour], [path, colour, width] for a stroke, or [x, y, a, b, colour, turn] for an oval.
function union(c,l,w=3.7){for(const s of l)typeof s[0]==='number'?El(c,s[0],s[1],s[2],s[3],INK,INK,w,s[5]||0):s[2]?P2(c,s[0],0,INK,s[2]+w):P2(c,s[0],INK,INK,w);inner(c,l)}
function inner(c,l){for(const s of l)typeof s[0]==='number'?El(c,s[0],s[1],s[2],s[3],s[4],0,0,s[5]||0):s[2]?P2(c,s[0],0,s[1],s[2]):P2(c,s[0],s[1])}
// Whole pixels: x and y are in pixels from the middle.
const dab=(c,x,y,w,h,col)=>P2(c,`M${x*2} ${y*2}h${w*2}v${h*2}h${-w*2}Z`,col);
// Where a foot is: half of the walk it stands and goes back under the body, the other half it is lifted and swings forward.
const foot1=(w,S,L)=>{w=(w%1+1)%1;return w<.5?[S*(1-4*w),0]:[-S*Math.cos((w-.5)*TAU),-L*Math.sin((w-.5)*TAU)]};
const leg1=(hx,hy,x,y,bend=2)=>`M${hx} ${hy}L${(hx+x)/2+bend} ${(hy+y)/2}L${x} ${y}`;
const sway=(q,k=1,o=0)=>Math.sin((q.w+o)*TAU)*k;

Object.assign(ART,{
  // bones in the rags of a red cloak, with a bow taller than its back
  skarcher(c,f){const q=pose(f),S=5.5,[ax,ay]=foot1(q.w,S,5),[bx,by]=foot1(q.w+.5,S,5),y=q.m?Math.abs(sway(q))*-2:q.b*.8,ready=q.wind>0||q.act>=0,l=q.hurt?-4:q.wind?-1.5*q.wind:q.act===0?2:0,fl=q.m?sway(q,2.5,.2):q.b,
    B='#f3ead2',M='#c3b294',D='#33242f',R='#a8404a',r='#6e2a38',W='#c08a4c';
    union(c,[[`M${-6+l} ${-8+y}L${-14-fl} ${9+y}L${-9-fl} ${8+y}L${-7-fl*.5} ${13+y}L-2 ${9+y}V${-8+y}Z`,r]]);
    union(c,[[leg1(-2,8+y,-3+(q.m?bx:-1),19+(q.m?by:0)),M,2.6],[`M${-3+(q.m?bx:-1)} ${19.5+(q.m?by:0)}h4`,M,2.4]]);union(c,[[leg1(2,8+y,2+(q.m?ax:2),19+(q.m?ay:0)),B,2.8],[`M${2+(q.m?ax:2)} ${19.5+(q.m?ay:0)}h4.5`,B,2.4]]);
    union(c,[[`M${-12+l} ${-13+y}L${-6+l*.5} ${4+y}`,'#7f5637',5]]);P2(c,`M${-15+l} ${-17+y}L${-12+l} ${-12+y}M${-11+l} ${-19+y}L${-10+l} ${-13+y}`,0,'#f3ead2',2);
    union(c,[[`M${-5+l*.5} ${-6+y}H${6+l*.5}L5 ${6+y}L3 ${9+y}H-3L-5 ${5+y}Z`,D],[0,9+y,4.6,2,M]]);for(const v of[-3,1,5])P2(c,`M${-4+l*.3} ${v+y}H${6+l*.3-(v>3?2:0)}`,0,v>3?M:B,1.9);
    union(c,[[`M${-9+l} ${-8+y}Q0 ${-4+y} ${8+l} ${-8+y}L${6+l} ${-3+y}Q0 ${-1+y} ${-8+l} ${-3+y}Z`,R]],2.4);
    // the skull, in its hood
    const hx=1+l*1.4,hy=-16+y+(q.hurt?1:0);union(c,[[`M${hx-10} ${hy+8}Q${hx-13} ${hy-11} ${hx+1} ${hy-11}Q${hx+7} ${hy-11} ${hx+8} ${hy-4}L${hx+3} ${hy+8}Z`,R],[hx+2,hy,7.2,7,B],[`M${hx-1} ${hy+4}H${hx+8}V${hy+(q.hurt||q.act===0?10:8.5)}H${hx}Z`,B]]);P2(c,`M${hx-9} ${hy+6}Q${hx-10} ${hy-7} ${hx-1} ${hy-9}Q${hx-6} ${hy-3} ${hx-5} ${hy+7}Z`,r);
    const px=Math.round(hx/2),py=Math.round(hy/2);dab(c,px-1,py-1,2,2,D);dab(c,px+2,py-1,2,2,D);if(!q.hurt){dab(c,px,py-1+(q.blink?1:0),1,1,'#ff9a4a');dab(c,px+3,py-1+(q.blink?1:0),1,1,'#ff9a4a')}dab(c,px+2,py+1,1,1,M);for(const i of[0,2])dab(c,px+i,py+3,1,1,D);
    // the bow
    const pull=q.wind?q.wind*13:0,gx=ready?17:14,gy=ready?-4+y:0+y,t=ready?0:.35,s=x=>x.toFixed(1),at1=(x,v)=>[gx+x*Math.cos(t)-v*Math.sin(t),gy+x*Math.sin(t)+v*Math.cos(t)],T=at1(-6-pull*.12,-17+pull*.12),U=at1(-6-pull*.12,17-pull*.12),K=at1(3,0),N=at1(-6-pull,0);
    if(ready)union(c,[[`M-3 ${-4+y}L${q.wind?-8:-10} ${(q.wind?-6:1)+y}L${s(q.wind?N[0]:-12)} ${s(q.wind?N[1]:-5+y)}`,M,2.4]]);
    P2(c,`M${T.map(s).join(' ')}L${N.map(s).join(' ')}L${U.map(s).join(' ')}`,0,'#e8e0cc',1.3);union(c,[[`M${T.map(s).join(' ')}Q${s(K[0]+4)} ${s(K[1]-9)} ${K.map(s).join(' ')}Q${s(K[0]+4)} ${s(K[1]+9)} ${U.map(s).join(' ')}`,W,2.3]],3);
    if(q.wind)union(c,[[`M${s(N[0])} ${s(N[1])}H${s(N[0]+24)}`,'#d9c9a0',1.6],[`M${s(N[0]+23)} ${s(N[1]-3)}L${s(N[0]+29)} ${s(N[1])}L${s(N[0]+23)} ${s(N[1]+3)}Z`,'#ff6f91']],2.6);
    union(c,[[`M4 ${-4+y}L${s(gx-1)} ${s(gy)}`,B,2.6],[gx+1,gy,2,2.2,B]],3)},

  // a robe that floats a hand above the mud, a beard of moss, and a hat that has given up
  mage(c,f){const q=pose(f),y=(q.m?sway(q,2):q.b*1.5)-2-q.wind*3+(q.act===.5?2:0),l=q.hurt?-4:q.act===0?4:q.act===.5?3:-q.wind*2,h=i=>q.m?Math.sin((q.w+i*.21)*TAU)*2.2:q.b*(i%2?1:-1),
    A='#5f4596',L='#8467c4',D='#3a2a63',O='#d9ab4a',E='#a9bd8a';
    union(c,[[`M${-6+l*.6} ${-8+y}Q-12 5 ${-15-h(0)} ${17+h(0)}L${-10-h(1)*.5} ${14+h(1)}L-6 ${20+h(2)}L-2 ${15+h(3)}L3 ${20+h(4)}L7 ${15+h(5)}L${13-h(6)*.5} ${18+h(6)}Q12 5 ${8+l*.6} ${-8+y}Z`,A]]);
    inner(c,[[`M${-6+l*.6} ${-7+y}Q-11 5 ${-14-h(0)} ${16+h(0)}L${-10-h(1)*.5} ${13+h(1)}L-6 ${18+h(2)}Q-6 4 ${-1+l*.6} ${-7+y}Z`,D],[`M4 ${-3+y}Q9 6 9 ${13+h(5)}`,L,2.4],[`M-9 ${5+y*.6}Q0 ${9+y*.6} 10 ${5+y*.6}`,O,2.2]]);dab(c,-1,3+Math.round(y*.3),2,2,O);
    // the staff, with a light caught in its roots
    const up=q.wind*8,tx=19+(q.act>=0?(1-q.act*.6)*9:0)-q.wind*3,ty=-22+y-up+(q.act>=0?(1-q.act*.6)*9:0),bx=16-(q.act>=0?5:0),by=19+y-up,mx=(tx*.45+bx*.55),my=(ty*.45+by*.55),glowing=q.wind===1||q.act===0;
    union(c,[[`M${bx} ${by}L${(tx+bx)/2+1.5} ${(ty+by)/2}L${tx} ${ty+4}`,'#97693c',2.8],[`M${tx-5} ${ty-2}Q${tx-6} ${ty+5} ${tx} ${ty+5}Q${tx+6} ${ty+5} ${tx+5} ${ty-3}`,'#97693c',2]]);
    if(glowing){El(c,tx,ty-1,8.5,8.5,'#c8fff4');El(c,tx,ty-1,6,6,'#5fe0d0')}union(c,[[tx,ty-1,q.wind?4.4:3.5,q.wind?4.4:3.5,'#7df0de']],3);dab(c,Math.round(tx/2)-1,Math.round(ty/2)-1,1,1,'#ffffff');
    union(c,[[`M${5+l*.6} ${-3+y}Q9 ${2+y} ${mx-2} ${my+1}`,A,5.5]]);P2(c,`M${6+l*.6} ${-4+y}Q9 0 ${mx-3} ${my}`,0,L,1.8);union(c,[[mx,my,2.7,2.7,E]],2.6);
    // face, beard and hat
    const hx=2+l,hy=-12+y;union(c,[[hx,hy,7,6.5,'#1c1230']]);const px=Math.round(hx/2),py=Math.round(hy/2);
    if(q.hurt){dab(c,px-1,py,2,1,'#7dffd8');dab(c,px+2,py,2,1,'#7dffd8')}else if(!q.blink){dab(c,px-1,py-1,1,2,'#7dffd8');dab(c,px+2,py-1,1,2,'#7dffd8');if(q.wind){dab(c,px-2,py-1,1,1,'#7dffd8');dab(c,px+3,py-1,1,1,'#7dffd8')}}else{dab(c,px-1,py,1,1,'#3fa890');dab(c,px+2,py,1,1,'#3fa890')}
    union(c,[[`M${hx-6} ${hy+3}Q${hx} ${hy+6} ${hx+7} ${hy+3}Q${hx+7} ${hy+11} ${hx+2+h(2)*.4} ${hy+18}L${hx} ${hy+14}L${hx-3} ${hy+16}Q${hx-7} ${hy+9} ${hx-6} ${hy+3}Z`,'#86b04e']],2.6);P2(c,`M${hx+3} ${hy+6}V${hy+12}M${hx-1} ${hy+6}V${hy+10}`,0,'#bfe07a',1.8);
    const ht=hy-4,b=q.m?sway(q,1.5,.3):q.b;union(c,[[`M${hx-9} ${ht-5}Q${hx-7} ${ht-13} ${hx-10-b} ${ht-19}Q${hx-14-b} ${ht-23} ${hx-19-b} ${ht-17+b}Q${hx-10-b} ${ht-27} ${hx+1} ${ht-20}Q${hx+8} ${ht-14} ${hx+10} ${ht-5}Z`,'#4c3780'],[hx+.5,ht-4,14.5,3.6,'#4c3780',-.05]]);
    inner(c,[[`M${hx-8} ${ht-6}Q${hx-6} ${ht-12} ${hx-9-b} ${ht-19}Q${hx-5} ${ht-17} ${hx-3} ${ht-6}Z`,'#33255a'],[`M${hx-8} ${ht-7}Q${hx} ${ht-4} ${hx+9} ${ht-7}`,O,2.6],[`M${hx-12} ${ht-4}Q${hx} ${ht-1} ${hx+13} ${ht-5}`,'#7257b0',1.6]]);dab(c,px+2,py-8,1,1,'#ffe9a8')},

  // wings, teeth and a tail with a blade on it. It soars, draws back, and comes down folded
  wyvern(c,f){const q=pose(f),r=q.act===0||q.act===.5?.42:q.wind?.75+.3*q.wind:q.hurt?.3:Math.cos(q.w*TAU)*(q.m?1:.5),dive=q.act===0||q.act===.5,y=dive?0:sway(q,2.4,.05),A='#6fa04a',L='#a9d06a',D='#41663a',V='#d9654a',v='#93384a',C='#f0dfa0';
    c.save();if(dive)c.rotate(.32);else if(q.wind)c.rotate(-.22*q.wind);else if(q.hurt)c.rotate(-.3);
    const wing=(dx,a,b,k)=>{const X=dx,R=r*k,dn=!dive&&R<0,z=Math.abs(R),W=dive?[X-10,-14]:dn?[X-7-2*z,y-5+3*z]:[X-3-4*(1-z),y-5-19*R],T=dive?[X-34,-20]:dn?[X-22+6*z,y-7+30*z]:[X-22+6*z,y-9-33*R],m1=dive?[X-24,-8]:dn?[X-15+5*z,y+3+18*z]:[X-17,y+3-19*R],m2=dive?[X-14,-2]:dn?[X-8+5*z,y+5+9*z]:[X-10,y+5-9*R],n=p=>p.map(z=>z.toFixed(1)).join(' ');
      union(c,[[`M${X+4} ${y-3}L${n(W)}L${n(T)}Q${n([(T[0]+m1[0])/2+3,(T[1]+m1[1])/2-2*Math.sign(R||1)])} ${n(m1)}Q${n([(m1[0]+m2[0])/2+2,(m1[1]+m2[1])/2-2*Math.sign(R||1)])} ${n(m2)}L${X-7} ${y+2}Z`,a]]);
      P2(c,`M${n(W)}L${n(m1)}M${n(W)}L${n(m2)}`,0,b,1.7);union(c,[[`M${X+4} ${y-3}L${n(W)}L${n(T)}`,D,2.6]],2.4)};
    wing(6,v,'#6e2a3c',.86);
    // tail, legs, body, neck and head
    const t=q.m?sway(q,4,.25):q.b*2,k=dive?-2:0;union(c,[[`M-8 ${3+y}Q-20 ${6+y+t} -27 ${1+y-t+k}`,A,5],[`M-8 ${3+y}Q-15 ${6+y+t*.6} -19 ${5+y}`,A,6.5],[`M-25 ${2+y-t+k}L-31 ${-5+y-t+k}L-37 ${-2+y-t+k}L-32 ${4+y-t+k}Z`,V]]);
    for(const x of[-4,3])union(c,[[dive?`M${x} ${7+y}L${x-7} ${11+y}`:`M${x} ${7+y}L${x-2} ${12+y}L${x+2} ${15+y-Math.abs(t)*.3}`,x<0?D:A,3.2]],3);if(!dive)for(const x of[-2,5])dab(c,Math.round(x/2),Math.round((15+y)/2),2,1,C);
    const hx=23+(q.wind?-7*q.wind:0)+(dive?5:0),hy=-11+y+(q.wind?-5*q.wind:0)+(dive?8:0)+(q.hurt?-3:0),open=q.wind||dive||q.hurt;
    union(c,[[1,2+y,12.5,8,A,-.12],[`M6 ${-1+y}Q15 ${2+y} ${hx-4} ${hy+2}`,A,8],[hx,hy,6.2,5.4,A],[`M${hx} ${hy-5}L${hx+12} ${hy-1}Q${hx+13} ${hy+2} ${hx+10} ${hy+2.5}L${hx} ${hy+3}Z`,A],[open?`M${hx-2} ${hy+3}L${hx+9} ${hy+8}L${hx+6} ${hy+10}L${hx-3} ${hy+7}Z`:`M${hx-2} ${hy+2}H${hx+10}L${hx+7} ${hy+5.5}H${hx-2}Z`,D]]);
    if(open)P2(c,`M${hx+1} ${hy+3}L${hx+8} ${hy+6.5}L${hx+9} ${hy+3}Z`,'#ff7a5a');
    inner(c,[[`M-9 ${5+y}Q0 ${11+y} 9 ${6+y}Q14 ${4+y} ${hx-5} ${hy+5}`,C,3.6],[`M-9 ${-1+y}Q0 ${-6+y} 8 ${-3+y}Q14 ${-3+y} ${hx-5} ${hy-3}`,L,2.2]]);
    for(const[x,z]of[[-6,-6],[1,-7],[8,-6]])P2(c,`M${x-2} ${z+2+y}L${x-3} ${z-3+y}L${x+2} ${z+2+y}Z`,V);
    union(c,[[`M${hx-2} ${hy-4}Q${hx-6} ${hy-9} ${hx-11} ${hy-9}`,'#f6ecd0',2.2]],2.6);const px=Math.round(hx/2),py=Math.round(hy/2);dab(c,px,py-1,2,q.blink||q.hurt?1:2,'#ffe26a');if(!q.hurt)dab(c,px+1,py-1,1,2,INK);dab(c,px+5,py,1,1,D);for(const i of[2,4])dab(c,px+i,py+1,1,1,'#ffffff');
    wing(-1,V,v,1);c.restore()},

  // what is left of a road mender: one good leg, one that is dragged, and both arms out in front
  zombie(c,f){const q=pose(f),[ax,ay]=foot1(q.w,6,4.5),dr=q.m?-S0(q.w)*5:-4,y=q.m?Math.max(0,sway(q,2,.1)):q.b*.8,l=q.hurt?-6:q.wind?-4*q.wind:q.act===0?5:q.act===.5?6:2+(q.m?sway(q,1.6):0),A='#9dbb78',L='#c6dc98',D='#66814f',T='#5a86a8',t='#3c5a78',B='#6b503c',b='#46332a';
    union(c,[[leg1(-3,8+y,-5+dr,19,1),b,4.4],[`M${-8+dr} 19.5h5`,D,2.6]]);union(c,[[leg1(3,8+y,4+(q.m?ax:0),19+(q.m?ay:0),1.5),B,4.8],[`M${3+(q.m?ax:0)} ${19.5+(q.m?ay:0)}h5.5`,'#2e2430',2.8]]);
    const s=q.m?sway(q,1.8,.25):q.b,up=q.wind?-9*q.wind:q.act===0?1:q.act===.5?5:q.hurt?-5:0,out=q.wind?-4:q.act===0?6:q.act===.5?5:0,arm=(o,z,col,sl)=>{const x=4+l*.8,h=[17+l+out+o,z+s*(o?1:-1)+up+y];union(c,[[`M${x} ${-4+y}L${(x+h[0])/2} ${(-4+y+h[1])/2+(up<0?-2:2)}`,sl,4.4],[`M${(x+h[0])/2} ${(-4+y+h[1])/2+(up<0?-2:2)}L${h[0]} ${h[1]}`,col,3.2],[`M${h[0]} ${h[1]}l3 ${q.wind?-3:3}`,col,2.6]],3.2)};
    arm(-3,-6,D,t);
    union(c,[[`M${-8+l*.5} ${-8+y}Q${l} ${-12+y} ${8+l*.8} ${-7+y}L7 ${7+y}L4 ${11+y}L1 ${8+y}L-3 ${12+y}L-5 ${8+y}L-8 ${10+y}Q-11 0 ${-8+l*.5} ${-8+y}Z`,T]]);inner(c,[[`M${-7+l*.5} ${-7+y}Q-9 0 -7 ${8+y}L-4 ${7+y}Q-5 0 ${-2+l*.6} ${-8+y}Z`,t],[`M1 ${-3+y}L6 ${-4+y}L5 ${3+y}L2 ${2+y}Z`,A],[`M1.5 ${-.5+y}H6M2 ${2+y}H5`,D,1.3]]);
    const hx=5+l*1.5,hy=-15+y+(q.act>=0&&q.act<1?2:0)+(q.wind?-2*q.wind:0),bite=q.wind||q.act===0||q.hurt?3:q.act===.5?0:1.4;
    union(c,[[hx,hy,8,7.6,A],[`M${hx-3} ${hy+4}H${hx+7}L${hx+6} ${hy+7+bite}H${hx-2}Z`,A]]);inner(c,[[`M${hx-7} ${hy-2}Q${hx-7} ${hy+6} ${hx-1} ${hy+7}Q${hx-5} ${hy+1} ${hx-4} ${hy-5}Z`,D],[`M${hx+1} ${hy-6}Q${hx+5} ${hy-6} ${hx+6} ${hy-2}`,L,1.8]]);
    const px=Math.round(hx/2),py=Math.round(hy/2);dab(c,px-1,py+2,4,bite>2?3:bite>1?2:1,'#3a1a26');dab(c,px,py+2,1,1,'#fff8e0');dab(c,px+2,py+2,1,1,'#fff8e0');
    dab(c,px-1,py-1,2,2,q.blink?D:'#fff6c0');dab(c,px+2,py-1,2,2,q.blink||q.hurt?D:'#fff6c0');if(!q.blink){dab(c,px,py-(q.wind?1:0),1,1,'#d43a4a');if(!q.hurt)dab(c,px+3,py-(q.wind?1:0),1,1,'#d43a4a')}
    union(c,[[`M${hx-8} ${hy-2}Q${hx-9} ${hy-10} ${hx-1} ${hy-10}L${hx+3} ${hy-11}L${hx+2} ${hy-7}L${hx-2} ${hy-6}L${hx-4} ${hy-3}Z`,'#4a3834']],2.6);inner(c,[[hx+4,hy-7,2.6,1.8,'#e07a86']]);
    arm(0,-1,A,T)},

  // all ears and teeth, with your things in a sack
  goblin(c,f){const q=pose(f),hop=q.m?-Math.abs(sway(q,3.4)):q.b*.7,[ax,ay]=foot1(q.w,8,6),[bx,by]=foot1(q.w+.5,8,6),y=hop+(q.wind?3*q.wind:0),l=q.hurt?-4:q.wind?-3*q.wind:q.act>=0&&q.act<1?5:q.m?2.5:0,A='#93d64a',L='#c9f283',D='#4f8f36',J='#9a6238',j='#6a4128',jump=q.act===0||q.act===.5;
    const ear=q.m?sway(q,2.5,.15):q.b;
    // the sack
    const sx=-9+l*.3,sy=1+y+(q.m?sway(q,1.6,.3):0);union(c,[[sx,sy,7,7.5,'#d4ae74'],[`M${sx+3} ${sy-6}L${sx+7} ${sy-9}`,'#d4ae74',3]]);inner(c,[[`M${sx-5} ${sy+3}Q${sx-3} ${sy+7} ${sx+2} ${sy+6}Q${sx-3} ${sy+3} ${sx-3} ${sy-3}Z`,'#a47f50'],[`M${sx+2} ${sy-5}L${sx+5} ${sy-3}`,'#8f3a3a',2]]);dab(c,Math.round(sx/2)-1,Math.round(sy/2)-1,2,1,'#ffe28a');
    union(c,[[jump?`M-2 ${8+y}L-8 ${11+y}L-13 ${9+y}`:leg1(-2,8+y,-2+(q.m?bx:-3),17+(q.m?by:0),2.5),D,3.2]]);union(c,[[jump?`M3 ${8+y}L1 ${13+y}L-5 ${14+y}`:leg1(2,8+y,2+(q.m?ax:3),17+(q.m?ay:0),2.5),A,3.4],...(jump?[]:[[`M${1+(q.m?ax:3)} ${17.5+(q.m?ay:0)}h5`,A,2.4]])]);
    union(c,[[`M${-5+l*.6} ${-3+y}H${6+l*.6}L6 ${7+y}L3 ${11+y}L0 ${8+y}L-3 ${11+y}L-6 ${7+y}Z`,J]]);inner(c,[[`M${-4+l*.6} ${-2+y}L-5 ${7+y}L-2 ${8+y}L${-1+l*.6} ${-2+y}Z`,j],[`M-6 ${6+y}H7`,'#e0b04a',1.8]]);
    const knife=()=>{const kx=q.wind?3-9*q.wind:jump?18:11+(q.m?sway(q,2.5,.5):0),ky=(q.wind?-3-9*q.wind:jump?1:4)+y,ka=q.wind?-1.9:jump?.05:-.5;union(c,[[`M${4+l*.6} ${0+y}L${kx} ${ky}`,A,3]],3);c.save();c.translate(kx,ky);c.rotate(ka);union(c,[['M1 -2L11 -1.5L14 1L11 2.4L1 2.4Z','#e8f1f6']],2.8);P2(c,'M1 1.6H10',0,'#9fb4c4',1.4);P2(c,'M1 -3V4',0,'#e0b04a',2);c.restore()};if(q.wind)knife();
    const hx=2+l*1.3,hy=-9+y+(q.hurt?1:0),p=q.hurt?5:q.wind?2:ear;union(c,[[`M${hx-6} ${hy-2}Q${hx-12} ${hy-9+p} ${hx-19} ${hy-8+p}Q${hx-14} ${hy+p*.5} ${hx-6} ${hy+4}Z`,A],[`M${hx+6} ${hy-3}Q${hx+11} ${hy-11+p} ${hx+17} ${hy-11+p}Q${hx+14} ${hy-3+p*.5} ${hx+7} ${hy+2}Z`,A],[hx,hy,8.6,7.6,A],[`M${hx+5} ${hy}L${hx+11} ${hy+2.5}L${hx+5} ${hy+4}Z`,A]]);
    inner(c,[[`M${hx-7} ${hy}Q${hx-12} ${hy-5+p} ${hx-16} ${hy-6+p}Q${hx-12} ${hy+p*.4} ${hx-7} ${hy+2}Z`,'#e0875f'],[`M${hx-7.5} ${hy-1}Q${hx-7} ${hy+6} ${hx} ${hy+7.5}Q${hx-4} ${hy+2} ${hx-4} ${hy-5}Z`,D],[`M${hx-1} ${hy-6}Q${hx+4} ${hy-7} ${hx+6} ${hy-3}`,L,1.8]]);
    const px=Math.round(hx/2),py=Math.round(hy/2);if(q.hurt){dab(c,px-1,py-1,2,1,INK);dab(c,px+2,py-1,2,1,INK)}else{dab(c,px-2,py-2,3,q.blink?1:3,q.blink?D:'#fff7b0');dab(c,px+2,py-2,2,q.blink?1:3,q.blink?D:'#fff7b0');if(!q.blink){dab(c,px-1+(q.m||jump?1:0),py-1,1,2,INK);dab(c,px+3,py-1,1,2,INK)}}
    dab(c,px-1,py+2,4,1,'#4a1f2a');dab(c,px-1,py+2,1,1,'#ffffff');dab(c,px+1,py+2,1,1,'#ffffff');if(q.wind||jump)dab(c,px,py+3,2,1,'#4a1f2a');
    if(!q.wind)knife()},

  // it came out from under the bridge, and brought some of it along
  troll(c,f){const q=pose(f),roll=q.m?sway(q,1.8):0,y=q.m?-Math.abs(sway(q,2.4)):q.b*1.2,[ax,ay]=foot1(q.w,7,5),[bx,by]=foot1(q.w+.5,7,5),slam=q.act===0||q.act===.5,l=q.hurt?-4:q.wind?-5*q.wind:slam?8:roll,d=slam?5:q.wind?-2:0,A='#7f9bc4',L='#b3cbe8',D='#546c9a',N='#3b4c78',M='#7fb24c',m='#4f7f36',W='#9a6a40',w='#6a452b';
    // the far arm and leg
    union(c,[[leg1(-8,12+y,-9+(q.m?bx:-1),24+(q.m?by:0),1),D,9],[`M${-11+(q.m?bx:-1)} ${23+(q.m?by:0)}h7`,D,5]]);
    const club=(gx,gy,a)=>{c.save();c.translate(gx,gy);c.rotate(a);union(c,[['M-3 5L-3.5 -8L-7 -14L-6.5 -28Q0 -33 6.5 -28L7 -14L3.5 -8L3 5Z',W]]);inner(c,[['M-3 4L-3 -8L-6 -14L-5.5 -27L-2 -29L-1.5 -13L-1 4Z',w],['M2 -14V-26',  '#c4935c',1.8],['M-6.5 -20H7','#8f9aa6',3.2],['M-6.5 -21H7','#c9d3da',1.2]]);for(const[x,v,s]of[[-7,-25,-1],[7,-23,1],[-7,-16,-1],[7,-15,1]])union(c,[[`M${x} ${v-2}L${x+s*5} ${v}L${x} ${v+2}Z`,'#dfe6ea']],2.2);c.restore()};
    const raised=q.wind,hx=raised?-2-6*raised:slam?24:18+(q.m?sway(q,4,.5):0),hy=raised?-14-12*raised+y:slam?(q.act?13:7):13+y+(q.m?Math.abs(sway(q,1.5)):0),ca=raised?-.25-.55*raised:slam?(q.act?2.05:1.6):1.05+(q.m?sway(q,.12,.5):0);
    union(c,[[raised?`M-12 ${-9+y}L-16 ${-20+y-6*raised}L${hx-5} ${hy+2}`:slam?`M-8 ${-6+d}L8 4L${hx-5} ${hy}`:`M-14 ${-8+y}L${-21-l*.4} ${3+y}L${-19-(q.m?sway(q,4):0)} ${14+y}`,D,8],...(raised||slam?[]:[[-19-(q.m?sway(q,4):0),15+y,4.6,4.4,D]])]);
    union(c,[[leg1(8,12+y,9+(q.m?ax:2),24+(q.m?ay:0),2),A,10],[`M${7+(q.m?ax:2)} ${23+(q.m?ay:0)}h8`,A,5.5]]);for(const i of[0,2,4])dab(c,Math.round((7+(q.m?ax:2))/2)+i,Math.round((23+(q.m?ay:0))/2),1,1,L);
    // the body
    union(c,[[`M${-16+l*.7} ${-10+y+d}Q${-4+l} ${-21+y+d} ${13+l*.7} ${-12+y+d}Q20 0 16 ${13+y}Q8 ${20+y} -2 ${19+y}Q-14 ${19+y} -18 ${10+y}Q-21 -2 ${-16+l*.7} ${-10+y+d}Z`,A]]);
    inner(c,[[`M${-15+l*.7} ${-9+y+d}Q-19 0 -16 ${10+y}Q-12 ${17+y} -3 ${17+y}Q-12 6 ${-7+l*.7} ${-14+y+d}Z`,D],[5,5+y+d*.4,9,8.5,L],[`M4 ${9+y}V${10.5+y}`,N,1.8],[`M-14 ${13+y}Q0 ${19+y} 15 ${11+y}L13 ${18+y}L8 ${22+y}L4 ${18+y}L-1 ${23+y}L-6 ${18+y}L-12 ${19+y}Z`,'#8f5a38'],[`M-14 ${13+y}Q0 ${19+y} 15 ${11+y}`,'#d9a24a',2.2]]);
    // moss on its shoulders
    union(c,[[`M${-17+l*.7} ${-7+y+d}Q${-15+l} ${-17+y+d} ${-3+l} ${-18+y+d}L${-2+l} ${-14+y+d}L${-6+l} ${-15+y+d}L${-8+l} ${-10+y+d}L${-12+l} ${-12+y+d}L${-13+l} ${-6+y+d}Z`,M]],2.4);inner(c,[[`M${-15+l*.7} ${-8+y+d}Q${-13+l} ${-14+y+d} ${-9+l} ${-15+y+d}L${-10+l} ${-12+y+d}Z`,m]]);dab(c,Math.round((-7+l)/2),Math.round((-19+y+d)/2),1,1,'#ffd0e0');
    const near=()=>{club(hx,hy,ca);union(c,[[raised?`M${13+l*.7} ${-8+y}L${17-6*raised} ${-20+y-5*raised}L${hx+3} ${hy}`:slam?`M${13+l*.4} ${-5+d}L20 2L${hx} ${hy}`:`M${13+l*.7} ${-7+y}L${20+l*.3} ${3+y}L${hx} ${hy}`,A,8.5],[hx,hy,5,4.8,A]]);P2(c,raised?`M${14+l*.7} ${-10+y}L${18-6*raised} ${-20+y-5*raised}`:`M${15+l*.6} ${-8+y+d}L${22+l*.3} ${1+y+d*.4}`,0,L,2.2);dab(c,Math.round(hx/2)-1,Math.round(hy/2)-1,1,1,L);dab(c,Math.round(hx/2)+1,Math.round(hy/2)-1,1,1,L)};if(raised)near();
    // the head hangs in front, nose first
    const kx=11+l*1.2,ky=-15+y+d*1.6+(q.hurt?-2:0),roar=q.wind||slam||q.hurt;union(c,[[`M${kx-8} ${ky-3}L${kx-15} ${ky-7}L${kx-9} ${ky+3}Z`,A],[kx,ky,9.5,8.6,A],[`M${kx-6} ${ky+3}Q${kx+3} ${ky+(roar?14:10)} ${kx+9} ${ky+3}Z`,A]]);
    inner(c,[[`M${kx-9} ${ky}Q${kx-8} ${ky+7} ${kx-1} ${ky+8}Q${kx-6} ${ky+2} ${kx-5} ${ky-6}Z`,D],[`M${kx-1} ${ky-7}Q${kx+5} ${ky-7} ${kx+7} ${ky-3}`,L,2]]);const px=Math.round(kx/2),py=Math.round(ky/2);
    dab(c,px-2,py+2,7,roar?3:1,'#2c1a30');if(roar)dab(c,px,py+4,3,1,'#d0596a');dab(c,px-2,py+(roar?1:0)+1,1,2,'#fff6dc');dab(c,px+4,py+(roar?1:0)+1,1,2,'#fff6dc');
    dab(c,px-3,py-2,8,1,N);dab(c,px-2,py-1,2,q.blink||q.hurt?1:2,q.blink?D:'#ffe26a');dab(c,px+3,py-1,2,q.blink||q.hurt?1:2,q.blink?D:'#ffe26a');if(!q.blink&&!q.hurt){dab(c,px-1,py-1,1,1,INK);dab(c,px+4,py-1,1,1,INK)}union(c,[[kx+3,ky+2,3.8,3.2,'#c9879a']],2);dab(c,px+1,py,1,1,'#f0b8c4');
    union(c,[[`M${kx-5} ${ky-7}L${kx-9} ${ky-14}L${kx-3} ${ky-11}L${kx-1} ${ky-16}L${kx+2} ${ky-10}L${kx+6} ${ky-12}L${kx+5} ${ky-7}Z`,'#4a3a5a']],2.4);
    if(!raised)near()},
});
// Hoppers: how far the body is pressed flat (below 0) or drawn long (above) through one hop. The first two drawings are on the ground.
const HOPS=[-.6,-1,.9,.5,.1,.3,.7,-1];
const squeeze=q=>q.hurt?-.6:q.wind?-.5-.5*q.wind:q.act===0?.9:q.act===.5?.4:q.act===1?-.5:q.m?HOPS[Math.round(q.w*8)%8]:q.b*.3;
const bites=q=>q.act===0||q.act===.5; // the middle of a blow
// Draws something pressed flat or pulled long, with its feet left where they are.
const squashed=(c,s,foot,draw)=>{const w=1-.17*s,h=1+.2*s;c.save();c.transform(w,0,0,h,0,foot*(1-h));draw();c.restore();return y=>foot-(foot-y)*h};
// Two eyes made of whole pixels, looking to the right: shut when it blinks or is hurt, with the brows down when it means to strike.
function stare(c,px,py,w,h,gap,q,col='#ffffff'){const shut=q.blink||q.hurt;for(const x of[px-w,px+gap]){if(shut){dab(c,x,py+(h>>1),w,1,INK);continue}dab(c,x,py,w,h,col);const a=w>2?2:1,b=h>2?2:1;dab(c,x+w-a,py+h-b-(h>3?1:0),a,b,INK);if((q.wind||bites(q))&&h>2)dab(c,x,py,w,1,INK)}}
const maw=(c,px,py,w,h,teeth=1)=>{dab(c,px,py,w,h,'#4a1426');if(h>2)dab(c,px+1,py+h-1,w-2,1,'#d0596a');if(teeth){dab(c,px,py,1,1,'#ffffff');dab(c,px+w-1,py,1,1,'#ffffff')}};

Object.assign(ART,{
  // the wings go down flat and wide, and come up narrow
  moth(c,f,a='#d9c4f2',b='#9c7cc9',e='#ff8f86'){const q=pose(f),r=bites(q)?-.5:q.wind?1.15:q.hurt?-1:q.m?Math.cos(q.w*TAU):.35+q.b*.2,kx=bites(q)?.6:1-.34*Math.abs(r)*(r>0?1:.7),y=bites(q)?1:r*1.8;
    for(const s of[-1,1]){c.save();c.transform(s*kx,-r*.62*kx,0,1,0,y);union(c,[['M2 1Q11 13 15 9Q17 3 3 -1Z',b],['M2 0Q8 -17 18 -13Q23 -4 14 3Q7 5 2 2Z',a]]);inner(c,[['M3 3Q10 11 13 8Q14 4 5 2Z',b],['M9 -10Q14 -13 17 -11Q18 -6 14 -2',b,1.8],[12.5,-6,3,3,e]]);El(c,13,-6.5,1.2,1.2,'#ffffff');c.restore()}
    const t=sway(q,1.2,.2);P2(c,`M-1 ${-9+y}Q-4 ${-15+y} ${-8-t} ${-16+y}M1 ${-9+y}Q4 ${-15+y} ${8+t} ${-16+y}`,0,a,1.8);union(c,[[0,1+y,2.8,8.5,'#6a4d8c'],[0,-5+y,4.2,3.8,'#6a4d8c']],2.8);P2(c,`M-2 ${3+y}H2M-2 ${6.5+y}H2`,0,a,1.2);
    const py=Math.round((-6+y)/2);stare(c,0,py,2,2,0,q)},

  mud(c,f){const q=pose(f),bite=bites(q),x=q.hurt?-2:bite?3:0,s=squeeze(q),at1=squashed(c,s,15,()=>{union(c,[['M-17 14Q-19 -1 -9 -11Q-1 -17 8 -12Q19 -4 17 14Q12 17 8 14Q4 17 0 14Q-5 17 -9 14Q-13 17 -17 14Z','#c79374']]);
      inner(c,[['M-16 13Q-18 0 -8 -10Q-10 2 -8 13Q-12 16 -16 13Z','#94614f'],[6,-9.5,4.5,1.8,'#e8c0a0',.35],[13,-1,1.4,3,'#e8c0a0',-.3],[-3,9,1.5,1.2,'#94614f'],[10,10,1.8,1.2,'#94614f']])});
    const px=Math.round((x+2)/2),py=Math.round(at1(-5)/2);stare(c,px,py,3,4,1,q);if(q.wind||bite)maw(c,px-2,py+5,5,bite?4:2);else dab(c,px-1,py+6,3,1,INK);
    if(q.m&&s>.2)for(const i of[-6,1,7])dab(c,i,8,1,2,'#94614f')}, // drips, while it is in the air

  bat(c,f){const q=pose(f),dive=bites(q),r=q.wind?1.1:q.hurt?-.9:q.m?Math.cos(q.w*TAU):.4+q.b*.2,y=dive?2:r*2,A='#a86fc4',B='#7f4b9e',n=a=>a.map(z=>z.toFixed(1)).join(' ');
    for(const s of[-1,1]){const d=Math.max(0,-r),E1=dive?[s*9,-9]:[s*(12-2.5*Math.abs(r)),y-3-(r>0?6:1.5)*r],T=dive?[s*15,-17]:[s*(23-5*Math.abs(r)),y-2-12*r],m1=dive?[s*15,-6]:[s*(19-3*Math.abs(r)-4*d),y+5-6*r+d],m2=dive?[s*10,2]:[s*(12-4*d),y+6-2*r+2*d];
      union(c,[[`M${s*2} ${y-3}L${n(E1)}L${n(T)}Q${n([(T[0]+m1[0])/2-s*3,(T[1]+m1[1])/2])} ${n(m1)}Q${n([(m1[0]+m2[0])/2-s,(m1[1]+m2[1])/2-3])} ${n(m2)}Q${s*7} ${y+2} ${s*2} ${y+5}Z`,A]]);P2(c,`M${n(E1)}L${n(m1)}M${n(E1)}L${n(m2)}M${s*3} ${y-2}L${n(E1)}L${n(T)}`,0,B,1.7)}
    union(c,[[`M-6 ${-5+y}L-6 ${-13+y}L-1 ${-8+y}L1 ${-8+y}L6 ${-13+y}L6 ${-5+y}Q7 ${7+y} 0 ${8+y}Q-7 ${7+y} -6 ${-5+y}Z`,B]],3);const py=Math.round((-4+y)/2);dab(c,-1,py+3,2,1,A);
    if(q.hurt){dab(c,-2,py+1,1,1,'#ffdf94');dab(c,1,py+1,1,1,'#ffdf94')}else{dab(c,-3,py,2,2,'#ffdf94');dab(c,1,py,2,2,'#ffdf94');dab(c,-2,py+1,1,1,INK);dab(c,2,py+1,1,1,INK)}if(q.wind||dive)dab(c,-2,py+3,4,3,'#4a1426');dab(c,-2,py+3,1,2,'#ffffff');dab(c,1,py+3,1,2,'#ffffff')},

  // a sheet with nobody under it: the hem trails, and the sleeves come up before it grabs
  hollow(c,f){const q=pose(f),bite=bites(q),y=q.m?sway(q,1.8):q.b*1.4,l=q.hurt?-5:q.wind?-4*q.wind:bite?5:q.m?2:0,h=i=>q.m?Math.sin((q.w+i*.2)*TAU)*2.4:q.b*(i%2?1:-1),A='#e6ecdf',B='#a9bdb8',up=q.wind?-9*q.wind:bite?-3:q.hurt?-6:sway(q,1.2,.3);
    union(c,[[`M${7+l*.6} ${-1+y}Q${13+l} ${-2+y+up*.4} ${15+l*1.2} ${1+y+up}`,B,4.5],[`M${-6+l*.6} ${0+y}Q${-12+l} ${1+y+up*.4} ${-14+l} ${3+y+up}`,B,4.5]],3.2);
    union(c,[[`M${-12-l*.5} ${14+h(0)}Q-15 ${-5+y} ${-8+l} ${-14+y}Q${l} ${-21+y} ${8+l} ${-14+y}Q${14+l*.5} ${-5+y} ${12-l*.4} ${14+h(5)}L${8-l*.4} ${10+h(4)}L${4-l*.5} ${17+h(3)}L${-1-l*.5} ${11+h(2)}L${-6-l*.5} ${17+h(1)}Z`,A]]);
    inner(c,[[`M${-11-l*.5} ${12+h(0)}Q-13 ${-5+y} ${-6+l} ${-13+y}Q${-9+l*.6} ${0+y} ${-6-l*.5} ${14+h(1)}Z`,B],[`M${1-l*.2} ${6+y*.5}Q${2-l*.3} ${10+y*.4} ${1-l*.4} ${12+h(2)}`,B,1.7],[`M${7-l*.1} ${3+y*.6}Q${8-l*.3} 8 ${7-l*.4} ${10+h(4)}`,B,1.7]]);
    const px=Math.round((1+l*.6)/2),py=Math.round((-8+y)/2);if(q.blink||q.hurt){dab(c,px-3,py+1,2,1,INK);dab(c,px+1,py+1,2,1,INK)}else{dab(c,px-3,py-1,2,q.wind?3:4,INK);dab(c,px+1,py-1,2,q.wind?3:4,INK)}
    if(bite){dab(c,px-2,py+5,4,5,INK);dab(c,px-1,py+4,2,7,INK)}else if(q.wind)dab(c,px-1,py+4,2,3,INK);else dab(c,px-1,py+4,2,q.hurt?3:q.m?1:2,INK)},

  // from the side, like a door with legs: panels, a knocker, and horns to push with
  beetle(c,f){const q=pose(f),run=bites(q),w=run?q.act:q.w,go1=q.m||run,y=go1?-Math.abs(Math.sin(w*TAU*2))*1.2:q.b*.8,t=q.wind?.16*q.wind:run?.13:q.hurt?-.16:0,A='#48b0a4',B='#2d7f7d',L='#a2ecd9',H='#2f6a6c',G1='#f2dcb0',back=q.wind?-3*q.wind:run?4:q.hurt?-4:0;
    const legs=(o,col,dx)=>{for(const[i,x]of[[0,-11],[1,-1],[2,9]]){const[u,v]=go1?foot1(w+o+(i===1?.5:0),run?6:4.5,run?5:4):[q.wind?-2:0,0];union(c,[[`M${x+dx+back*.6} ${5+y}L${x+dx+3+(u+back*.4)*.5} ${8+y*.5}L${x+dx+u} ${16.5+v}h2`,col,2.6]],2.8)}};
    legs(.5,'#1c4448',2);c.save();c.translate(back,y);c.rotate(t);
    union(c,[['M17 -1Q29 -1 28 -13Q23 -8 14 -9Z',G1],['M20 3Q29 5 31 -2',G1,2.8],[17,2,7.5,7,H]]);union(c,[['M-19 8Q-21 -14 -2 -16Q15 -15 15 5L13 9Q-3 13 -19 8Z',A]]);
    inner(c,[['M-18 7Q-20 -10 -7 -14Q-14 -2 -9 9Q-14 10 -18 7Z',B],['M-8 -14Q-12 -2 -8 9M4 -15Q3 -3 5 10M-15 -3Q-2 -7 14 -2',B,1.8],['M-3 -13Q0 -14 2 -13',L,2.2],[9,-8,1.7,3.2,L,-.5],[-1,-10,2,1.5,L]]);
    El(c,-1.5,1,3,3.2,0,'#ffdf94',1.9);dab(c,-1,-1,1,1,'#ffdf94');inner(c,[['M12 -2Q16 -5 21 -2',B,1.8]]);dab(c,9,0,2,q.blink||q.hurt?1:2,q.blink||q.hurt?INK:q.wind||run?'#ff8a5a':'#ffffff');if(!q.blink&&!q.hurt)dab(c,10,1,1,1,INK);c.restore();
    legs(0,H,-1)},

  toad(c,f,a='#ef9a4d',b='#b55f35'){const q=pose(f),s=squeeze(q),air=q.m&&s>0||q.act===0,spit1=bites(q),x=q.hurt?-2:q.wind?-1:spit1?2:0;
    for(const k of[-1,1])union(c,[[`M${k*12} ${air?10:11}L${k*(air?15:17)} ${air?18:14}L${k*(air?11:20)} ${air?21:15.5}`,b,3.6]],3);
    const at1=squashed(c,s*.9,16,()=>{union(c,[[-12,9,7,6.5,b],[12,9,7,6.5,b]]);union(c,[['M-17 8Q-19 -8 0 -9Q19 -8 17 8Q12 16 0 16Q-12 16 -17 8Z',a],[-8,-9,6,5.5,a],[9,-9,6,5.5,a]]);
      inner(c,[['M-16 7Q-17 -4 -9 -6Q-13 3 -8 13Q-14 12 -16 7Z',b],[1,q.wind?9:11,q.wind?13:11,q.wind?7:5,'#ffdcae'],[-10,1,1.8,1.5,b],[13,-2,2,1.5,b],[3,-7,1.8,1.2,b]])});
    const e=Math.round(at1(-11)/2);for(const k of[-6,2]){const X=k+(x>0?1:x<0?-1:0);if(q.blink||q.hurt||spit1)dab(c,X,e+2,4,1,INK);else{dab(c,X,e,4,4,'#ffffff');dab(c,X+1+(q.m?1:0),e+1,2,2,INK);if(q.wind)dab(c,X,e,4,1,b)}}
    const m=Math.round(at1(3)/2);if(spit1){dab(c,-5,m-1,11,q.act?3:5,'#4a1426');dab(c,-3,m+(q.act?1:2),7,1,'#d0596a')}else{dab(c,-6,m-1,1,1,INK);dab(c,-5,m,11,1,INK);dab(c,6,m-1,1,1,INK)}for(const k of[-2,2])dab(c,k,m-3,1,1,b)},

  // it runs in bounds: gathered up, then stretched out
  rat(c,f){const q=pose(f),leap=bites(q),g=q.m?Math.cos(q.w*TAU):0,st=leap?1:q.wind?-1*q.wind:g*.8,y=leap?-3:q.m?-Math.abs(sway(q,2.6)):q.wind?2*q.wind:q.b*.7,A='#a58a9a',B='#755e70',C='#e0a09a',tl=q.m?sway(q,5,.2):q.b*2,hx=st*3+(q.hurt?-3:0);
    union(c,[[`M${-11-st*2} ${5+y}Q${-19-st*2} ${10+y+tl} ${-25-st*2} ${-2-tl*.8+y}`,C,2.4]],2.8);
    const leg=(x,o,S,col)=>{const[u,v]=leap?[x>0?7:-7,-3]:q.m?foot1(q.w+o,S,4):[q.wind?2:0,0];union(c,[[`M${x} ${6+y}L${x+u} ${13+v}h${2.5}`,col,2.6]],2.6)};leg(-6,.62,6.5,B);leg(8+hx*.6,.12,6.5,B);
    union(c,[[`M${-13-st*2} ${8+y}Q${-14-st*2} ${-7+y-st*-1} ${-1} ${-8+y+st}Q${8+hx} ${-9+y} ${14+hx} ${-3+y}L${23+hx} ${4+y}Q${19+hx} ${9+y} ${9+hx} ${9+y}H${-9-st*2}Q${-13-st*2} ${11+y} ${-13-st*2} ${8+y}Z`,A],[4+hx,-8+y,4.6,4.8,A]]);
    inner(c,[[`M${-12-st*2} ${7+y}Q${-12-st*2} ${-4+y} -3 ${-6+y+st}Q-8 ${2+y} -5 ${8+y}Z`,B],[4+hx,-8+y,2.8,3,C],[`M-3 ${-5+y+st}Q2 ${-6+y+st} ${8+hx} ${-1+y}`,'#ffffff33',1.5]]);
    const px=Math.round((13+hx)/2),py=Math.round((0+y)/2);if(q.blink||q.hurt)dab(c,px-1,py,2,1,INK);else{dab(c,px-1,py-1,2,2,'#ffffff');dab(c,px,py-1,1,2,q.wind||leap?'#ff5c4a':INK)}dab(c,px+4,py+1,2,2,'#ff8f86');if(leap||q.hurt){P2(c,`M${11+hx} ${5+y}L${21+hx} ${6+y}L${14+hx} ${11+y}Z`,'#4a1426');dab(c,px+2,py+3,1,1,'#ffffff');dab(c,px+4,py+3,1,1,'#ffffff')}else dab(c,px+2,py+3,1,1,'#ffffff');dab(c,px+1,py+3,1,1,B);
    leg(-9,.5,6.5,A);leg(6+hx*.6,0,6.5,A)},

  // it walks on two roots, and throws both arms up before it brings them down
  stump(c,f){const q=pose(f),[ax,ay]=foot1(q.w,5,4.5),[bx,by]=foot1(q.w+.5,5,4.5),slam=bites(q),y=q.m?-Math.abs(sway(q,1.8)):q.b*.8+(slam?3:0)-(q.wind?1.5*q.wind:0),l=q.hurt?-3:q.wind?-2*q.wind:slam?3:q.m?sway(q,1.6):0,A='#8a5b3c',B='#5f3c2a',sw=q.m?sway(q,4):q.b*1.5;
    for(const[x,u,v,col]of[[-7,q.m?bx:-1,q.m?by:0,B],[7,q.m?ax:1,q.m?ay:0,A]])union(c,[[`M${x} ${8+y}L${x+u*.5} ${12+y*.5}L${x+u} ${16.5+v}`,col,6],[`M${x+u-4} ${17+v}h9`,col,2.8]],3);
    const arm=(s)=>{const X=s*10+l,d=q.wind?`M${X} ${-3+y}L${s*17+l} ${-10+y-4*q.wind}L${s*13+l} ${-18+y-4*q.wind}`:slam?`M${X} ${-2+y}L${s*18+l} ${5+y}L${s*21+l} ${13}`:`M${X} ${-1+y}L${s*17+l} ${-1+y+sw*s*.4}L${s*21+l} ${-8+y+sw*s}`,e=q.wind?[s*13+l,-18+y-4*q.wind]:slam?[s*21+l,13]:[s*21+l,-8+y+sw*s];union(c,[[d,A,3.2],[`M${e[0]} ${e[1]}l${s*3.5} ${slam?1:-3}M${e[0]} ${e[1]}l${-s*2} ${slam?3:-4}`,A,2]],2.8)};arm(-1);arm(1);
    union(c,[[`M${-12} ${13+y}Q-11 6 ${-11+l} ${-1+y}L${-11+l} ${-11+y}H${12+l}L${12+l} ${-1+y}Q12 6 13 ${13+y}Q6 ${10+y} 0 ${14+y}Q-6 ${10+y} -12 ${13+y}Z`,A],[.5+l,-11+y,12,4.5,A]]);
    inner(c,[[`M-11 ${12+y}Q-9 5 ${-10+l} ${-9+y}H${-5+l}Q-6 5 -6 ${11+y}Z`,B],[`M${9+l} ${3+y}V${9+y}M${-1+l} ${11+y}V${8+y}`,B,1.8],[.5+l,-11+y,11.5,4,'#e0ba84']]);El(c,.5+l,-11+y,6,2,0,'#a87848',1.6);
    const lf=q.m?sway(q,2,.3):q.b;union(c,[[`M${5+l} ${-13+y}Q${6+l} ${-23+y} ${15+l-lf} ${-23+y+lf*.5}Q${15+l-lf*.5} ${-14+y} ${5+l} ${-13+y}Z`,'#8fc46a']],2.8);
    const px=Math.round((2+l)/2),py=Math.round((-4+y)/2);stare(c,px,py,3,4,1,q);if(q.wind||slam)maw(c,px-2,py+5,5,3,0);else dab(c,px-2,py+5,4,1,INK)},

  // front legs reach, back legs push, and the back bends between them
  hound(c,f){const q=pose(f),leap=bites(q),g=q.m?Math.cos(q.w*TAU):0,y=leap?-4:q.wind?4*q.wind:q.m?-Math.abs(sway(q,3)):q.b*.8,nod=q.wind?3*q.wind:leap?-1:q.m?-g*1.5:q.b*.6,r=q.hurt?-3:leap?4:q.wind?-3*q.wind:0,A='#a9d4ea',B='#6f9fc0',H='#c4e6f5',D='#7fb0d0',tl=q.m?sway(q,3.5,.3):q.b*1.5;
    const leg=(x,o,col)=>{const front=x>0,[u,v]=leap?[front?10:-9,front?-6:-4]:q.m?foot1(q.w+o,8,5.5):[q.wind?(front?5:-1):0,0],hy=5+y+(front?0:q.wind?-2:0);union(c,[[`M${x+r*.5} ${hy}L${x+u*.45+(front?-1:2)} ${(hy+16+v)/2}L${x+u} ${16+v}h2`,col,3.2]],2.8)};
    leg(-7,.6,B);leg(9,.1,B);
    union(c,[[`M${-12+r*.4} ${-2+y}Q${-21} ${-7+y-tl} ${-22+r*.3} ${-15+y-tl}Q${-15} ${-15+y-tl*.5} ${-9+r*.4} ${-6+y}Z`,'#e8f6fd']]);
    union(c,[[`M${-14+r*.3} ${4+y}Q-15 ${-7+y-(q.wind?2:0)} -4 ${-8+y+g*1.5}L${8+r} ${-8+y+nod*.4}Q${14+r} ${-5+y} ${13+r} ${4+y}Q4 ${8+y+g} -7 ${7+y}Q-13 ${9+y} ${-14+r*.3} ${4+y}Z`,A]]);inner(c,[[`M${-12+r*.3} ${4+y}Q-13 ${-4+y} -5 ${-6+y+g}Q-9 ${1+y} -4 ${6+y}Q-11 ${7+y} ${-12+r*.3} ${4+y}Z`,B],[`M0 ${5+y+g*.7}Q6 ${6+y+g*.7} ${11+r} ${2+y}`,'#e8f6fd',2]]);
    for(const[i,x]of[[0,-6],[1,-1],[2,4]]){const v=-8+y+g*(1.5-i*.5);P2(c,`M${x-2+r*.4} ${v+2}L${x-3+r*.3} ${v-5-(q.wind?2:0)}L${x+2.5+r*.4} ${v+1}Z`,'#ffffff',INK,1.2)}
    const hx=r*1.3,hy=nod+y;union(c,[[`M${5+hx} ${-9+hy}L${5+hx} ${-19+hy+(q.hurt||q.wind?4:0)}L${10+hx} ${-14+hy}L${14+hx} ${-19+hy+(q.hurt||q.wind?3:0)}L${16+hx} ${-10+hy}L${24+hx} ${-5+hy}Q${23+hx} ${0+hy} ${16+hx} ${1+hy}Q${6+hx} ${2+hy} ${5+hx} ${-9+hy}Z`,H],...(leap||q.hurt?[[`M${11+hx} ${0+hy}L${21+hx} ${5+hy}L${19+hx} ${7+hy}L${10+hx} ${5+hy}Z`,H]]:[])]);inner(c,[[`M${7+hx} ${-15+hy}L${8+hx} ${-9+hy}`,B,1.8],[`M${7+hx} ${-7+hy}Q${7+hx} ${0+hy} ${14+hx} ${0+hy}`,D,1.6]]);
    const px=Math.round((13+hx)/2),py=Math.round((-8+hy)/2);dab(c,px,py,2,q.blink||q.hurt?1:2,q.blink||q.hurt?INK:'#ff8a3d');dab(c,px+4,py+1,2,1,INK);if(leap||q.hurt){P2(c,`M${12+hx} ${0+hy}L${21+hx} ${-1+hy}L${19+hx} ${4+hy}Z`,'#4a1426');dab(c,px+3,py+4,1,1,'#ffffff');dab(c,px+1,py+4,1,1,'#ffffff')}else dab(c,px+2,py+4,3,1,D);
    leg(-10,.48,D);leg(6,0,D)},

  // a waddle on two drips of wax, with the flame blown back
  candle(c,f){const q=pose(f),puff1=bites(q),t=q.m?sway(q,.13):q.hurt?-.16:q.wind?-.1*q.wind:puff1?.14:0,s=q.wind?.8*q.wind:puff1?-.6:q.m?-Math.abs(sway(q,.5))+.2:q.b*.25,[ax,ay]=foot1(q.w,4.5,4),[bx,by]=foot1(q.w+.5,4.5,4),A='#efe3c8',W='#fffaf0',B='#c9b795',fl=q.m?-3+sway(q,1.5,.2):puff1?5:q.b,big=q.wind?5*q.wind:q.hurt?-5:q.m?sway(q,1.5,.4):q.b*1.5;
    for(const[x,u,v]of[[-4,q.m?bx:-1,q.m?by:0],[4,q.m?ax:1,q.m?ay:0]])union(c,[[`M${x} 11L${x+u} ${16.5+v}h2.5`,B,3]],2.8);
    c.save();c.translate(0,14);c.rotate(t);c.translate(0,-14);squashed(c,s,14,()=>{const arm=k=>q.wind?`M${k*8} 2L${k*13} -4`:puff1?`M${k*8} 2L${k*13+2} 6`:`M${k*8} 2L${k*13} ${5+sway(q,3)*k}`;union(c,[[arm(-1),B,2.6],[arm(1),A,2.6]],2.6);
      union(c,[['M-9 14V-5Q-5 -9 0 -8Q6 -9 9 -4V14Q0 18 -9 14Z',A]]);inner(c,[['M-8 13V1L-4 6V15Z',B],['M-8 -4Q-7 6 -5 -1Q-3 9 0 0Q3 4 5 -2Q7 3 8 -4Q5 -8 0 -7.5Q-5 -8 -8 -4Z',W]]);
      const F=(k,w,top)=>`M${fl*k} ${top-big*k}Q${w+fl*.4} -17 ${w*.62} -11Q0 -6 ${-w*.62} -11Q${-w+fl*.4} -17 ${fl*k} ${top-big*k}Z`;P2(c,'M0 -6V-12',0,INK,2.5);union(c,[[F(1,7,-26),'#4f8cff']],2.8);P2(c,F(.6,3.8,-20),'#e0f4ff');
      const px=1,py=1;if(q.blink||q.hurt){dab(c,px-3,py+1,2,1,INK);dab(c,px+1,py+1,2,1,INK)}else{dab(c,px-2,py,1,3,INK);dab(c,px+2,py,1,3,INK);if(q.wind){dab(c,px-3,py-1,2,1,INK);dab(c,px+2,py-1,2,1,INK)}}if(q.wind)dab(c,px-1,py+4,3,1,INK);else if(puff1){dab(c,px-1,py+3,3,3,'#4a1426')}else dab(c,px,py+4,1,1,INK)});c.restore()},

  // she glides, breathes in, and sings with both arms out
  singer(c,f){const q=pose(f),sing=bites(q),y=q.m?sway(q,1.4):q.b,s=q.wind?-.25*q.wind:sing?.2:0,h=i=>q.m?Math.sin((q.w+i*.2)*TAU)*2:q.b*(i%2?1:-1),l=q.hurt?-3:q.m?1:0,A='#7a3f6a',B='#54284a',arm=k=>q.wind?`M${k*8+l} ${-1+y}L${k*11} ${6+y}L${k*4} ${8+y}`:sing?`M${k*8+l} ${-2+y}L${k*15} ${-5+y}L${k*20} ${-12+y-(q.act?2:0)}`:`M${k*8+l} ${-1+y}L${k*13} ${6+y}L${k*8} ${10+y}`;
    union(c,[[`M${-13-l} ${17+h(0)}Q-15 ${0+y} ${-8+l} ${-11+y}Q${l} ${-19+y} ${8+l} ${-11+y}Q15 ${0+y} ${13-l} ${17+h(4)}L8 ${14+h(3)}L3 ${18+h(2)}L-3 ${14+h(1)}L-8 ${18+h(0)}Z`,A]]);inner(c,[[`M${-12-l} ${15+h(0)}Q-13 ${0+y} ${-6+l} ${-10+y}Q${-9+l} ${3+y} -7 ${15+h(1)}Z`,B],[`M8 ${4+y}Q10 9 9 ${13+h(3)}`,B,1.8]]);
    union(c,[[arm(-1),B,4.2]],3);El(c,l,-5+y,7,7.5,'#120b16');El(c,l+.5,-5+y,5.2,5.8,'#e9dcc4');P2(c,`M${-9+l*.6} ${-1+y}L-5 ${7+y}L0 ${9+y}L5 ${7+y}L${9+l*.6} ${-1+y}`,0,'#ffcf5c',1.9);
    const px=Math.round((l+1)/2),py=Math.round((-6+y)/2);dab(c,px-2,py,2,1,INK);dab(c,px+1,py,2,1,INK);if(!q.hurt){dab(c,px-2,py-1,1,1,'#c4a88a');dab(c,px+2,py-1,1,1,'#c4a88a')}if(sing)dab(c,px-1,py+2,3,q.act?3:4,'#5a1f2a');else if(q.wind)dab(c,px,py+3,1,1,'#5a1f2a');else dab(c,px-1,py+2,3,q.hurt?2:1,'#5a1f2a');
    if(!sing){const o=q.wind?2:0;union(c,[[`M-8 ${7+y+o}L0 ${10+y+o}L8 ${7+y+o}V${14+y+o}L0 ${17+y+o}L-8 ${14+y+o}Z`,'#f6eeda']],2.8);P2(c,`M0 ${10+y+o}V${17+y+o}`,0,INK,1.4);P2(c,`M-6 ${11+y+o}L-2 ${12.5+y+o}M2 ${12.5+y+o}L6 ${11+y+o}`,0,'#c4a88a',1.3)}
    union(c,[[arm(1),A,4.2]],3);if(sing)for(const k of[-1,1])dab(c,k*10-1,Math.round((-13+y-(q.act?2:0))/2),2,2,'#e9dcc4');
    const k=q.m?q.w*8:q.b*2+2,n=(x,z)=>{El(c,x,z,2.4,2,'#ffdf94',INK,1.2);P2(c,`M${x+2} ${z}V${z-7}L${x+5} ${z-5}`,0,'#ffdf94',1.6)};if(!q.wind&&!q.hurt){n(-17+(sing?-1:0),-8-k-(sing?6:0));n(15+(sing?2:0),-15+k-(sing?4:0))}},

  // she walks bent over, and throws her head back to wail
  mourner(c,f){const q=pose(f),cry=bites(q),y=q.m?sway(q,1.5):q.b,l=q.hurt?-4:q.wind?2*q.wind:cry?-2:2,d=q.wind?3*q.wind:cry?-3:0,h=i=>q.m?Math.sin((q.w+i*.17)*TAU)*2.2:q.b*(i%2?1:-1),A='#3d4a66',B='#283348',F='#d7e4ea',V='#1c2536';
    union(c,[[`M-13 ${17+h(0)}Q-15 ${2+y} ${-8+l*.6} ${-9+y+d}Q${l} ${-19+y+d} ${8+l} ${-10+y+d}Q${14+l*.4} ${3+y} 13 ${14+h(3)}L8 ${18+h(3)}L3 ${15+h(2)}L-2 ${19+h(1)}L-7 ${15+h(1)}Z`,A],[`M-9 ${11}Q-16 ${15+h(0)} -24 ${13+h(4)}Q-20 ${20+h(5)} -8 ${18+h(0)}Z`,A]]);inner(c,[[`M-12 ${15+h(0)}Q-13 ${2+y} ${-6+l*.6} ${-9+y+d}Q${-7} ${3+y} -6 ${15+h(1)}Z`,B],[`M5 ${7+y}Q7 11 5 ${14+h(2)}`,B,1.8]]);
    const hx=3+l*1.2,hy=-8+y+d;union(c,[[hx,hy,5.4,6.2,F]],2.8);
    union(c,[[`M${hx-10} ${hy+(q.m?9+h(0):8)}Q${hx-12} ${hy-10} ${hx} ${hy-11}Q${hx+8} ${hy-10} ${hx+7} ${hy-2}Q${hx+3} ${hy-6} ${hx-3} ${hy-4}Q${hx-6} ${hy+1} ${hx-5} ${hy+(q.m?10+h(1):9)}Z`,V]],2.6);
    const px=Math.round(hx/2),py=Math.round(hy/2);dab(c,px-1,py,2,1,INK);dab(c,px+2,py,1,1,INK);const tear=q.m?Math.round(q.w*3)%3:1;dab(c,px-1,py+1,1,1+tear,'#6fc8f0');dab(c,px+2,py+1,1,3-tear,'#6fc8f0');if(cry)dab(c,px,py+2,2,q.act?3:4,'#120b16');else dab(c,px,py+3,q.wind?1:2,1,INK);
    const a=(o,col)=>q.wind?`M${5+o} ${1+y}L${10+o} ${1+y+d}L${hx+4} ${hy+5}`:cry?`M${4+o} ${1+y}L${12+o} ${-3+y}L${16+o*1.5} ${-11+y-(q.act?2:0)}`:q.hurt?`M${4+o} ${1+y}L${11+o} ${3+y}`:`M${4+o} ${2+y}L${11+o} ${5+y}L${15+o} ${2+y+(q.m?sway(q,1.5):0)}`;union(c,[[a(-9),B,3.6]],2.6);union(c,[[a(0),A,4]],2.8);const e=cry?[16,-12-(q.act?2:0)]:q.wind?[hx+4,hy+5-y]:q.hurt?[12,3]:[16,1+(q.m?sway(q,1.5):0)];union(c,[[e[0],e[1]+y,2.2,2,F]],2.4)},

  shade(c,f){const q=pose(f),claw=bites(q),y=q.m?sway(q,2):q.b*1.5,l=q.hurt?-5:q.wind?-4*q.wind:claw?6:2,h=i=>q.m?Math.sin((q.w+i*.19)*TAU)*2.6:q.b*(i%2?1.2:-1.2),A='#1a1026',L='#7a5cb8',M='#b48cf0',n=z=>z.toFixed(1),
      hand=(k,X,Y)=>{const p=`M${k*9+l*.6} ${-2+y}L${n((k*9+X)/2+k*2)} ${n((Y-2)/2+y+3)}L${X} ${Y+y}`,g=`M${X} ${Y+y}l${k*4} -4M${X} ${Y+y}l${k*5} 0M${X} ${Y+y}l${k*4} 4`;P2(c,p,0,L,5.6);P2(c,g,0,L,3.6);P2(c,p,0,A,3);P2(c,g,0,M,1.5)};
    if(q.wind){hand(-1,-17,-9);}else hand(-1,claw?-13:-17,claw?6:3+h(0)*.6);
    P2(c,`M${-11-l*.6} ${17+h(0)}Q-16 ${6+y} ${-11+l*.5} ${-5+y}Q${-9+l} ${-18+y} ${1+l} ${-18+y}Q${11+l} ${-18+y} ${12+l*.5} ${-5+y}Q15 ${6+y} ${10-l*.6} ${14+h(4)}L${12-l*1.2} ${20+h(3)}L${4-l*.8} ${14+h(2)}L${0-l} ${21+h(1)}L${-4-l*.7} ${14+h(1)}Z`,A,L,2);
    P2(c,`M${-7+l*.6} ${2+y}Q-10 9 ${-8-l*.5} ${13+h(1)}M${5+l*.2} ${6+y}Q6 10 ${4-l*.5} ${12+h(2)}`,0,'#33204a',2);
    const px=Math.round((1+l*1.2)/2),py=Math.round((-7+y)/2);if(q.hurt){dab(c,px-3,py,2,1,'#ffffff');dab(c,px+1,py,2,1,'#ffffff')}else{const b=q.blink?0:1;dab(c,px-4,py,1,1,'#ffffff');dab(c,px-3,py,2,1+b,'#ffffff');dab(c,px+1,py,2,1+b,'#ffffff');dab(c,px+3,py,1,1,'#ffffff')}
    if(claw||q.wind){dab(c,px-3,py+4,6,claw?3:2,M);dab(c,px-2,py+4,1,1,A);dab(c,px,py+4,1,1,A);dab(c,px+2,py+4,1,1,A)}else for(let i=0;i<6;i++)dab(c,px-3+i,py+4+(i&1),1,1,M);
    if(q.wind)hand(1,14,-15);else hand(1,claw?22:18,claw?(q.act?5:-2):2-h(2)*.6)},

  // the planets really go round: behind the brass on the way back, in front on the way out
  orrery(c,f){const q=pose(f),fire=bites(q),y=q.m?sway(q,1.5):q.b,u=q.m?q.w*TAU:q.wind?.8*q.wind:0,sp1=q.wind?1-.3*q.wind:fire?1.12:1,ro=q.hurt?.35:0,RINGS=[[17,.35,'#e0a63c'],[21,-.5,'#a87848']],P1=[[17,.35,u*2+.6,'#ff8f6a',3],[21,-.5,u+2.4,'#6fc8f0',3.6],[21,-.5,u+5.3,'#d9c4f2',2.6]];c.save();c.translate(0,y);c.rotate(ro);
    const half=(front)=>{for(const[r,t,s]of RINGS){c.save();c.rotate(t);const R1=r*sp1,k=front?1:-1;P2(c,`M${-R1} 0A${R1} ${R1*.36} 0 0 ${front?0:1} ${R1} 0`,0,INK,3.6);P2(c,`M${-R1} 0A${R1} ${R1*.36} 0 0 ${front?0:1} ${R1} 0`,0,s,1.8);c.restore()}for(const[r,t,b,s,z]of P1){if((Math.sin(b)>=0)!==front)continue;const x=Math.cos(b)*r*sp1,v=Math.sin(b)*r*sp1*.36;El(c,x*Math.cos(t)-v*Math.sin(t),x*Math.sin(t)+v*Math.cos(t),z,z,s,INK,2);dab(c,Math.round((x*Math.cos(t)-v*Math.sin(t))/2)-1,Math.round((x*Math.sin(t)+v*Math.cos(t))/2)-1,1,1,'#ffffff')}};
    half(false);union(c,[[0,0,9.5,9.5,'#c9922e']]);inner(c,[['M-7 -4Q-4 -9 3 -8.5Q-5 -4 -5 5Q-8 1 -7 -4Z','#ffdf94']]);El(c,1.5,.5,5.2,5.2,'#0d2a30');const g=q.blink||q.hurt;if(fire||q.wind===1)El(c,1.5,.5,4,4,'#7df0de');dab(c,0,g?0:-1,2,g?1:2,fire||q.wind===1?'#ffffff':'#7df0de');half(true);c.restore()},

  /* the same bodies in other places, each with something of its own */
  cinderimp(c,f){ART.moth(c,f,'#ffb45c','#e06a2e','#ffe27a');const q=pose(f),k=q.m?sway(q,2,.3):q.b;P2(c,`M0 9Q${3+k} 14 ${k} 19Q${-4+k} 14 0 9Z`,'#ff7a4d',INK,1.2);dab(c,0,6,1,2,'#ffe27a')},
  reedling(c,f){const q=pose(f),s=squeeze(q),k=q.m?-s*3:q.b*2,y=-14-s*5;for(const[x,h,w]of[[-5,13,-3],[3,17,2]])union(c,[[`M${x} ${y+5}Q${x+w*.3+k*.4} ${y-4} ${x+w+k} ${y-h+6}`,'#6a8a44',2.2]],2.4);union(c,[[`M${5+k} ${y-13}V${y-8}`,'#8a5b3c',3.4]],2.4);dyed({'#c79374':'#9ab86a','#94614f':'#6a8a44','#e8c0a0':'#c4d88f'},()=>ART.mud(c,f))},
  frostling(c,f){const q=pose(f),s=squeeze(q),y=-12-s*5;for(const[x,h,w]of[[-10,7,-6],[-2,13,-1],[7,9,5]])union(c,[[`M${x-4} ${y+8}L${x+w} ${y-h+3}L${x+5} ${y+7}Z`,'#8fd0f0']],2.6);dyed({'#c79374':'#cfe4f0','#94614f':'#9ab8cc','#e8c0a0':'#ffffff'},()=>ART.mud(c,f))},
  ashfang(c,f){dyed({'#a58a9a':'#8a7d78','#755e70':'#4a403c','#e0a09a':'#c9a05c','#ffffff':'#ffb45c','#ffffff33':'#ff7a4d'},()=>ART.rat(c,f))},
  thornling(c,f){const q=pose(f);dyed({'#8a5b3c':'#5f7a4a','#5f3c2a':'#3f5a34','#e0ba84':'#a8c48a','#a87848':'#6f9a52','#8fc46a':'#ff8f6a'},()=>ART.stump(c,f));const y=q.m?-Math.abs(sway(q,1.8)):q.b*.8;for(const[x,v,s]of[[-12,-6,-1],[-12,4,-1],[13,-3,1],[13,6,1]])P2(c,`M${x} ${v-3+y}L${x+s*6} ${v-1+y}L${x} ${v+2+y}Z`,'#e6d8a8',INK,1.4)},
  graveimp(c,f){const q=pose(f),y=q.m?sway(q,1.8):q.b*1.4,l=q.hurt?-5:q.wind?-4*q.wind:bites(q)?5:q.m?2:0;dyed({'#e6ecdf':'#b8c8d8','#a9bdb8':'#7a8a9a'},()=>ART.hollow(c,f));for(const s of[-1,1])union(c,[[`M${s*6+l} ${-14+y}Q${s*11+l} ${-16+y} ${s*10+l} ${-23+y}Q${s*4+l} ${-20+y} ${s*2+l} ${-16+y}Z`,'#7a8a9a']],2.4)},
  brambletoad(c,f){const q=pose(f),s=squeeze(q);ART.toad(c,f,'#9ac48a','#5f7a3a');for(const[x,v,k]of[[-17,0,-1],[-17,7,-1],[17,0,1],[17,7,1]]){const X=x*(1-.15*s),y=16-(16-v)*(1+.18*s);P2(c,`M${X} ${y-3}L${X+k*6} ${y-2}L${X} ${y+2.5}Z`,'#e86a86',INK,1.6)}},
  frostspitter(c,f){const q=pose(f),y=16-26*(1+.18*squeeze(q));for(const[x,h,w]of[[-3,8,-2],[3,12,2]])union(c,[[`M${x-4} ${y+9}L${x+w} ${y-h}L${x+4} ${y+9}Z`,'#8fe0ff']],2.6);ART.toad(c,f,'#cfe8f4','#7fb0c8')},
  sparkimp(c,f){dyed({'#efe3c8':'#ffcf6b','#fffaf0':'#fff0b8','#c9b795':'#c9822a','#4f8cff':'#ff8a2e','#e0f4ff':'#fff2b8'},()=>ART.candle(c,f))},
});
const S0=w=>Math.cos(w*TAU); // where a leg that is dragged has got to
// How many pixels from the middle to the edge of the picture, for those that need more room than the rest.
const ROOM={beetle:20,candle:21,sparkimp:21,ashspitter:21,reedling:18,rat:16,ashfang:16,hound:16,stump:16,thornling:16,skarcher:18,mage:25,wyvern:28,zombie:18,goblin:18,troll:29};
