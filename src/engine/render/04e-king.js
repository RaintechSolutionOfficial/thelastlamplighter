/* ---------- the last one: the Unlit King ---------- */
// Everything about him is drawn finer than the rest: one unit here is one pixel, and he is a hundred pixels tall. He has the eighteen poses everybody has, and more of his own for every attack.
const KINGC={robe:'#2b0e1a',fold:'#190710',lining:'#7e1626',lining2:'#b8232f',glow:'#ff4a3a',hot:'#ffd9a8',bone:'#c9b298',bone2:'#7b6456',iron:'#433a50',iron2:'#776c8e',iron3:'#241e2e',f1:'#1f0a12',f2:'#520f1e',f3:'#8c1829',f4:'#cf3340',void:'#090407'};
const KINGP=[...POSES,...[{u:'roar',k:0},{u:'roar',k:1},{u:'cast',k:0},{u:'cast',k:1},{u:'throw',wind:1},{u:'throw',act:.5},{u:'sweep',wind:1},{u:'sweep',act:0},{u:'sweep',act:.5},{u:'sweep',act:1},{u:'gust',wind:1},{u:'gust',act:0},{u:'gust',act:1},
  {u:'rise'},{u:'dive'},{u:'land'},{u:'ward',b:0},{u:'ward',b:1},{u:'ward',b:0,k:1},{u:'ward',b:-1},{u:'down',b:0},{u:'down',b:1},{u:'doom',k:0},{u:'doom',k:1}].map(p=>({w:0,m:0,b:0,wind:0,act:-1,hurt:0,...p}))];
const KINGF={},KINGD=30; // his pictures are drawn this many pixels too low, so that there is room for wings over his head
KINGP.forEach((p,i)=>{if(p.u)(KINGF[p.u]||=[]).push(i)});
// One feather: `a` is where it points (0 straight out to its side, up is more), `l` how long and `w` how wide.
function plume(c,s,x,y,a,l,w,col,dark,rib){const C=Math.cos(a)*s,S=-Math.sin(a),n=-S*w,m=C*w,at1=(u,v)=>`${x+C*l*u+n*v} ${y+S*l*u+m*v}`;
  P2(c,`M${at1(0,-.35)}Q${at1(.55,-1.25)} ${at1(1,0)}Q${at1(.5,1.1)} ${at1(0,.35)}Z`,col,INK,1.8);P2(c,`M${at1(.5,-.62)}Q${at1(.75,-.7)} ${at1(1,0)}Q${at1(.72,.55)} ${at1(.5,.5)}L${at1(.62,.1)}Z`,dark);if(rib)P2(c,`M${at1(.12,0)}L${at1(.72,0)}`,0,rib,1)}
// A wing: arm, forearm, seven long feathers from the wrist and seven shorter ones along the arm. `up` is -1 to 1, `out` how far it is open.
function kingWing(c,s,x,y,up,out,tilt=0){const a1=.75+.62*up+tilt,a2=.28+.72*up+tilt,L1=11+15*out,L2=9+23*out,ex=x+Math.cos(a1)*L1*s,ey=y-Math.sin(a1)*L1,wx=ex+Math.cos(a2)*L2*s,wy=ey-Math.sin(a2)*L2,K=KINGC;
  for(let i=0;i<7;i++){const u=i/6,q=u*1.6,px=q<1?x+(ex-x)*q:ex+(wx-ex)*(q-1)/.6,py=q<1?y+(ey-y)*q:ey+(wy-ey)*(q-1)/.6;plume(c,s,px,py,-1.95+.42*u+.34*up+tilt*.6,(20+17*u)*(.55+.45*out),7.4,i%2?K.f2:K.f1,K.fold,0)}
  {const l=[];for(let i=0;i<=6;i++){const u=i/6,a=(.62+.42*up)-(1.95-.25*up)*u*(.45+.55*out)+tilt,L=(30-7*u)*(.6+.4*out);l.push(`${wx+Math.cos(a)*L*s} ${wy-Math.sin(a)*L}`)}P2(c,`M${wx} ${wy}L${l.join('L')}Z`,K.f1,INK,1.6)}
  for(let i=6;i>=0;i--){const u=i/6;plume(c,s,wx,wy,(.62+.42*up)-(1.95-.25*up)*u*(.45+.55*out)+tilt,(49-12*u+(i===1?4:0))*(.6+.4*out),8.2,i%2?K.f3:K.f2,i%2?K.f2:K.f1,i%2?K.f4:K.f3)}
  for(let i=0;i<5;i++){const u=.25+i*.17,px=u<.5?x+(ex-x)*u*2:ex+(wx-ex)*(u-.5)*2,py=u<.5?y+(ey-y)*u*2:ey+(wy-ey)*(u-.5)*2;plume(c,s,px,py,-1.6+.5*u+.4*up+tilt,13+4*u,5.4,K.f3,K.f2,0)}
  ub(c,[[`M${x} ${y}L${ex} ${ey}L${wx} ${wy}`,K.f1,6]],2.6);P2(c,`M${x} ${y-1}L${ex} ${ey-1}L${wx} ${wy-1}`,0,K.f3,2);
  for(const[px,py,g]of[[ex,ey,8],[wx,wy,11]])ub(c,[[`M${px-s*2} ${py}Q${px-s*1} ${py-g*.7} ${px+s*3} ${py-g}Q${px+s*3} ${py-g*.4} ${px+s*2.4} ${py+1}Z`,K.bone]],1.8)}
// Wings shut round him like a coat: only the eyes are left. `b` is the breath.
function kingShell(c,b,k){const K=KINGC;for(const s of[1,-1]){const w=b*1.2;for(let i=0;i<6;i++)plume(c,s,s*(20-i*1.2),-40+i*8,-1.3-.05*i,34+w,6.4,i%2?K.f2:K.f1,K.fold,i%2?K.f3:0);
    ub(c,[[`M${s*7} -44Q${s*(27+w)} -52 ${s*(29+w)} -24Q${s*(30+w)} 6 ${s*3} 33Q${s*-2} 6 ${s*-1} -14Q0 -34 ${s*7} -44Z`,K.f2]],2.4);
    for(let i=0;i<6;i++){const y=-30+i*10;P2(c,`M${s*(27+w-i*2.6)} ${y}Q${s*(16-i)} ${y+12} ${s*(2+(i%2))} ${y+15}`,0,i%2?K.f1:K.f3,2.2)}P2(c,`M${s*9} -42Q${s*(25+w)} -48 ${s*(27+w)} -24`,0,K.f4,2);
    ub(c,[[`M${s*24} -45Q${s*26} -56 ${s*33} -59Q${s*32} -50 ${s*30} -42Z`,K.bone]],1.8)}
  for(let i=0;i<4;i++){const y=-16+i*11;P2(c,`M-9 ${y+2}L9 ${y-2}`,0,INK,4.6);P2(c,`M-9 ${y+2}L9 ${y-2}`,0,k?K.glow:K.lining2,2.2)}}
// The mace: a staff, and on top of it a stolen flame held in iron. `a` is how far it leans to the front.
function kingMace(c,x,y,a,hot,low=30){const K=KINGC;c.save();c.translate(x,y);c.rotate(a);{ub(c,[[`M0 ${low}L0 -26`,K.iron,3.4],[`M0 ${low-1}L0 ${low+7}`,K.iron2,2]],2.6);P2(c,`M-1 ${low-2}L-1 -24`,0,K.iron2,1);for(const v of[-8,2,12])if(v<low-4)P2(c,`M-2.4 ${v}L2.4 ${v-3}`,0,K.lining2,1.8);
    for(let i=0;i<8;i++){const b=i/8*TAU+.39,C=Math.cos(b),S=Math.sin(b),r=i%2?18.5:21;ub(c,[[`M${C*10-S*3.6} ${-38+S*10+C*3.6}L${C*r} ${-38+S*r}L${C*10+S*3.6} ${-38+S*10-C*3.6}Z`,i%2?K.iron:K.iron2]],1.9)}
    ub(c,[[0,-38,11.4,11.4,K.iron3]],2.2);El(c,0,-38,9,9,hot?K.glow:K.lining2);El(c,-.8,-38.6,hot?6.4:5,hot?6.4:5,hot?K.hot:K.glow);El(c,-2,-40.4,hot?3:1.9,hot?3:1.9,hot?'#ffffff':K.hot);P2(c,'M-9.6 -38Q0 -33.6 9.6 -38M0 -47.6Q-4 -38 0 -28.6',0,K.iron3,1.7)}c.restore()}
// The eye that floats over his other hand.
function kingEye(c,x,y,r,lx,ly,wide=0){const K=KINGC,t=r*.95;for(let i=0;i<4;i++)P2(c,`M${x+(i-1.5)*r*.42} ${y+r*.7}Q${x+(i-1.5)*r*.7+(i%2?2:-2)} ${y+r*1.4} ${x+(i-1.5)*r*.3} ${y+r*(1.7+(i%2)*.4)}`,0,i%2?K.lining2:K.lining,1.7);
  El(c,x,y,r+1,r+1,'#f0dccb',INK,2);P2(c,`M${x-t} ${y-1}Q${x-t*.6} ${y+1} ${x-t*.42} ${y-r*.2}M${x+t} ${y+1}Q${x+t*.7} ${y-1} ${x+t*.46} ${y+r*.2}M${x-r*.3} ${y+t}L${x-r*.1} ${y+r*.5}M${x+r*.5} ${y-r*.8}L${x+r*.25} ${y-r*.5}`,0,K.f4,1.1);
  El(c,x+lx,y+ly,r*.56,r*.56,K.lining2);El(c,x+lx,y+ly,r*.42,r*.42,K.glow);El(c,x+lx,y+ly,wide?r*.24:r*.13,r*.46,INK);El(c,x+lx-r*.2,y+ly-r*.24,r*.12,r*.12,'#ffffff');
  if(!wide){P2(c,`M${x-r-1.5} ${y-r*.1}Q${x} ${y-r*1.75} ${x+r+1.5} ${y-r*.1}Q${x} ${y-r*.75} ${x-r-1.5} ${y-r*.1}Z`,K.lining,INK,1.6);P2(c,`M${x-r} ${y+r*.35}Q${x} ${y+r*1.5} ${x+r} ${y+r*.35}Q${x} ${y+r*.95} ${x-r} ${y+r*.35}Z`,K.f2,INK,1.4)}}
// Where everything is in each pose: the lean and the height of the upper body, the wings, both hands, the mace, the eye and the face.
function kingBones(q){const hit=q.act>=0,s=q.m?Math.sin(q.w*TAU):q.b*.5,J={x:0,y:s*1.6,up:q.m?.15+Math.sin(q.w*TAU+.9)*.75:.18+q.b*.1,out:1,R:[33,-10+s],a:.16+s*.03,L:[-31,-14-s],eye:[-33,-36-s*2.4,8],look:[1.6,1],hot:0,maw:0,glare:0,low:30,tilt:0,drop:0};
  const set=o=>Object.assign(J,o);
  if(q.hurt)set({x:-5,y:2,up:-.55,R:[27,-2],a:-.35,L:[-28,-4],eye:[-40,-24,8],look:[-2,-1],shut:1});
  else if(!q.u&&q.wind)set({x:-3*q.wind,y:-2*q.wind,up:.2+.75*q.wind,R:[24-6*q.wind,-20-34*q.wind],a:-.35-.75*q.wind,L:[-34-4*q.wind,-20+4*q.wind],eye:[-38,-34,8],glare:1,hot:q.wind===1?1:0,maw:.3*q.wind});
  else if(!q.u&&hit)set(q.act===0?{x:6,y:0,up:-.1,R:[40,-24],a:.95,L:[-24,-12],eye:[-38,-34,8],glare:1,hot:1,maw:1,arc:1}:q.act<1?{x:9,y:6,up:-.75,R:[39,-1],a:1.95,L:[-26,-20],eye:[-38,-36,8],glare:1,hot:1,maw:1}:{x:5,y:4,up:-.4,R:[37,0],a:1.7,L:[-28,-14],glare:1,hot:0,maw:.4});
  else if(q.u==='roar')set({x:0,y:-4-q.k*2,up:q.k?.95:.75,out:1.12,R:[41,-22+q.k],a:.62,L:[-40,-24+q.k],eye:[-44,-46,9],look:[0,0],wide:1,glare:2,hot:1,maw:1.5+q.k*.4,back:1});
  else if(q.u==='cast')set({x:0,y:-3-q.k,up:.55+q.k*.25,R:[30,-34-q.k*2],a:.05,L:[-29,-42-q.k*2],eye:[-29,-66-q.k*3,10+q.k],look:[0,2],wide:1,glare:2,hot:1,maw:.5});
  else if(q.u==='throw')set(q.wind?{x:-5,y:-1,up:.5,R:[26,-6],a:.3,L:[-34,-40],eye:[-38,-60,10],wide:1,glare:1,maw:.3}:{x:9,y:2,up:-.2,R:[22,-4],a:-.5,L:[39,-30],eye:0,glare:2,maw:1});
  else if(q.u==='sweep')set(q.wind?{x:-8,y:3,up:.35,R:[-16,-16],a:-1.75,L:[-27,-25],eye:0,glare:1,hot:1,low:24,front:1}:q.act===0?{x:2,y:3,up:.1,R:[26,-6],a:.7,L:[-26,-10],eye:0,glare:2,hot:1,maw:1,arc:2,low:20}:q.act<1?{x:9,y:3,up:-.35,R:[41,-12],a:1.6,L:[-30,-14],eye:0,glare:2,hot:1,maw:1,arc:3,low:20}:{x:7,y:4,up:-.5,R:[38,2],a:2.2,L:[-30,-10],glare:1,maw:.4,low:20});
  else if(q.u==='gust')set(q.wind?{x:-4,y:-5,up:1.05,out:1.1,tilt:.15,R:[24,-14],a:-.2,L:[-24,-18],eye:0,glare:1}:q.act===0?{x:2,y:3,up:-.35,out:1.12,tilt:-.25,R:[24,-5],a:.35,L:[-32,-6],eye:0,glare:2,maw:1.2}:{x:4,y:3,up:-1,out:1.05,tilt:-.2,R:[29,-2],a:.35,L:[-32,-2],eye:0,glare:2,maw:.8});
  else if(q.u==='rise')set({x:0,y:-4,up:-.95,out:.95,R:[24,-2],a:.1,L:[-22,-2],eye:0,glare:1,slim:1});
  else if(q.u==='dive')set({x:4,y:2,up:1.1,out:.75,tilt:.2,R:[15,-58],a:2.75,L:[-4,-60],eye:0,glare:2,hot:1,maw:1.4,slim:1,front:1,low:12});
  else if(q.u==='land')set({x:5,y:13,up:-.55,out:1.12,R:[26,10],a:2.7,L:[-27,16],eye:0,glare:2,hot:1,maw:.8,wideHem:1,low:26,drop:6});
  else if(q.u==='down')set({x:3,y:19+q.b,up:-1,out:.8,tilt:-.12,R:[41,5+q.b],a:.1,L:[-24,20],eye:0,shut:1,wideHem:1,drop:8,bow:1,open:1,low:26});
  else if(q.u==='doom')set({x:0,y:-6-q.k,up:.8+q.k*.2,out:1.1,R:[12,-70-q.k*2],a:-.16,L:[-12,-72-q.k*2],eye:0,glare:2,hot:1,maw:1,low:18,front:1,back:1});
  return J}
ART.unlit=(c,f)=>{const q=pose(f),K=KINGC,J=kingBones(q),h=i=>q.m?Math.sin((q.w+i*.17)*TAU)*2.4:q.u==='rise'||q.u==='dive'?(i%2?5:-1):(q.b||0)*(i%2?1:-1),X=J.x,Y=J.y;c.translate(0,KINGD);
  if(q.u==='ward'){const b=q.b;c.save();c.translate(0,b*.8);kingShell(c,b,q.k);
    for(const s of[-1,1])kingHorn(c,s,0,2);ub(c,[['M-11 -40Q-14 -56 -4 -64Q1 -68 5 -63Q13 -55 11 -40Q0 -32 -11 -40Z',K.robe]],2.2);El(c,.5,-47,7.4,8.4,K.void);kingFace(c,.5,-47,{glare:1+(q.k||0),maw:0});c.restore();return}
  // the tail, and the wings behind him
  const tw=q.m?Math.sin((q.w+.3)*TAU)*4:(q.b||0)*2,ty=J.drop;ub(c,[[`M${-6+X*.3} ${16+ty*.5}Q-28 ${30-tw} -44 ${22+tw}Q-52 ${17+tw} -50 ${9+tw}`,K.f2,4],[`M-50 ${11+tw}L-57 ${8+tw}L-49 ${-2+tw}L-44 ${8+tw}Z`,K.f4]],2.4);P2(c,`M-14 ${23-tw*.4}Q-30 ${28-tw*.5} -43 ${21+tw}`,0,K.f3,1.2);
  for(const s of[-1,1])kingWing(c,s,X*.7+s*9,-31+Y,J.up+(s<0?.06:0),J.out,J.tilt);
  const armOf=s=>{const[hx,hy]=s>0?J.R:J.L,sx=X+s*15,sy=-31+Y,bx=(sx+hx)/2+s*(hy<sy-14?6:3),by=(sy+hy)/2+(hy<sy-14?-1:6);ub(c,[[`M${sx} ${sy}Q${bx} ${by} ${hx} ${hy}`,K.robe,9.5],[`M${(bx+hx)/2-s*4} ${(by+hy)/2-4}L${hx+s*1} ${hy-4}L${hx+s*1} ${hy+5}L${(bx+hx)/2} ${(by+hy)/2+15}L${(bx+hx)/2-s*4} ${(by+hy)/2+6}Z`,K.robe]],2.4);
    P2(c,`M${(bx+hx)/2-s*1} ${(by+hy)/2+4}L${hx+s*.4} ${hy+3.4}L${(bx+hx)/2+s*.6} ${(by+hy)/2+12}Z`,K.lining);P2(c,`M${sx+s*2} ${sy-2}Q${bx+s*1.6} ${by-3} ${hx-s*2} ${hy-3}`,0,K.lining,1.2);
    const grip=s>0||hy<-52&&J.front;for(const g of[-2.6,-.4,1.8,3.8])ub(c,[[grip?`M${hx-1} ${hy+g}l5 ${.6}`:`M${hx} ${hy+g*.6}l${s*(5+Math.abs(g-1))} ${g*1.9-3.4}`,K.bone,2]],1.7);ub(c,[[hx,hy,3.7,3.9,K.bone2]],2)};
  const maceNow=()=>kingMace(c,J.R[0],J.R[1],J.a,J.hot,J.low);
  // the robe: dark outside, red inside, in rags along the hem
  const w=J.wideHem?37:J.slim?17:30,b=30,sl=J.slim?8:0;if(!J.front){maceNow();}armOf(-1);
  ub(c,[[`M${X-17} ${-34+Y}Q${X-20} ${-10+Y*.6} ${-w} ${b-4+h(0)}L${-w+3} ${b+3+sl+h(1)}L${-w*.62} ${b-3+h(2)}L${-w*.42} ${b+4+sl+h(3)}L${-w*.16} ${b-2+h(4)}L${w*.1} ${b+5+sl*1.4+h(5)}L${w*.36} ${b-3+h(6)}L${w*.6} ${b+4+sl+h(7)}L${w*.78} ${b-3+h(8)}L${w} ${b+2+h(9)}Q${X+20} ${-10+Y*.6} ${X+17} ${-34+Y}Z`,K.robe]],2.8);
  P2(c,`M${X-3} ${-16+Y}Q${-w*.16} 8 ${-w*.3} ${b-1+h(3)}L${-w*.12} ${b-3+h(4)}L${w*.08} ${b+3+sl+h(5)}L${w*.3} ${b-3+h(6)}Q${w*.16} 6 ${X+4} ${-16+Y}Z`,K.lining);P2(c,`M${X} ${-14+Y}Q${-w*.05} 8 ${-w*.1} ${b-4+h(4)}M${X+2} ${-14+Y}Q${w*.1} 8 ${w*.13} ${b-1+h(5)}`,0,K.fold,1.8);P2(c,`M${X-3.4} ${-14+Y}Q${-w*.18} 8 ${-w*.32} ${b-2+h(3)}M${X+4.4} ${-14+Y}Q${w*.18} 7 ${w*.32} ${b-4+h(6)}`,0,K.lining2,1.6);
  P2(c,`M${X-11} ${-20+Y}Q${-w*.52} 4 ${-w*.72} ${b-3+h(1)}M${X-8} ${-8+Y}Q${-w*.36} 10 ${-w*.5} ${b-3+h(2)}M${X+11} ${-20+Y}Q${w*.52} 4 ${w*.7} ${b-4+h(8)}`,0,K.fold,2.4);P2(c,`M${X-15} ${-24+Y}Q${-w*.66} 0 ${-w*.88} ${b-7+h(0)}`,0,'#4a1a28',1.6);
  // the belt, and the lamp he keeps where a heart should be
  ub(c,[[`M${X-14} ${-14+Y}Q${X} ${-8+Y} ${X+14} ${-14+Y}L${X+13} ${-9+Y}Q${X} ${-3+Y} ${X-13} ${-9+Y}Z`,K.iron]],2);P2(c,`M${X-12} ${-13+Y}Q${X} ${-7.4+Y} ${X+12} ${-13+Y}`,0,K.iron2,1.1);
  ub(c,[[`M${X-7.5} ${-31+Y}Q${X} ${-36+Y} ${X+7.5} ${-31+Y}L${X+6.4} ${-15+Y}Q${X} ${-11+Y} ${X-6.4} ${-15+Y}Z`,K.void]],2.4);const hr=J.open?6:J.hot?4.4:3+(q.b||0)*.5;El(c,X,-22+Y,hr+1.2,hr+2.4,J.open?K.glow:K.lining2);El(c,X,-21.4+Y,hr*.62,hr*.9,J.open||J.hot?K.hot:K.glow);if(J.open)El(c,X,-21+Y,2.4,3.6,'#ffffff');P2(c,`M${X-3} ${-33+Y}L${X-2.6} ${-13+Y}M${X+3} ${-33+Y}L${X+2.6} ${-13+Y}M${X-7} ${-23.5+Y}Q${X} ${-20.5+Y} ${X+7} ${-23.5+Y}`,0,K.iron2,1.5);
  // shoulders with iron spikes
  for(const s of[-1,1]){const px=X+s*17,py=-35+Y+(s>0?J.R:J.L)[1]*.03;for(const[u,v,k]of[[-3,-14,5],[6,-13,5],[13,-5,4.4]])ub(c,[[`M${px+s*(u-k*.5)} ${py-3}L${px+s*u*1.35} ${py+v}L${px+s*(u+k*.6)} ${py-1}Z`,K.iron2]],1.9);ub(c,[[`M${px-s*9} ${py+4}Q${px-s*7} ${py-8} ${px+s*3} ${py-7}Q${px+s*12} ${py-5} ${px+s*11} ${py+6}Q${px+s*1} ${py+1} ${px-s*9} ${py+4}Z`,K.iron]],2.2);P2(c,`M${px-s*6} ${py-2}Q${px+s*1} ${py-7} ${px+s*8} ${py-1}`,0,K.iron2,1.4);P2(c,`M${px-s*8} ${py+3.4}Q${px+s*1} ${py} ${px+s*10} ${py+5}`,0,K.lining2,1.5)}
  // hood, horns and the dead candles of his crown
  const hx=X*1.35+(J.back?0:1)+(J.bow?6:0),hy=Y*1.05+(J.back?-3:0)+(J.bow?13:0);for(const s of[-1,1])kingHorn(c,s,hx,hy);
  for(const[u,v]of[[-5.4,0],[0,-3],[5.4,0]]){ub(c,[[`M${hx+u-1.5} ${-61+hy+v}V${-69+hy+v}H${hx+u+1.5}V${-61+hy+v}Z`,K.bone]],1.8);P2(c,`M${hx+u} ${-70+hy+v}v-2`,0,INK,1.2)}
  ub(c,[[`M${hx-14} ${-35+hy}Q${hx-17} ${-54+hy} ${hx-7} ${-62+hy}Q${hx} ${-67+hy} ${hx+7} ${-62+hy}Q${hx+16} ${-54+hy} ${hx+14} ${-35+hy}Q${hx+8} ${-29+hy} ${hx} ${-28+hy}Q${hx-8} ${-29+hy} ${hx-14} ${-35+hy}Z`,K.robe]],2.6);P2(c,`M${hx-12} ${-38+hy}Q${hx-14} ${-54+hy} ${hx-5} ${-60+hy}`,0,K.lining,1.8);P2(c,`M${hx-9.6} ${-41+hy}Q${hx-11} ${-56+hy} ${hx+.5} ${-59.5+hy}Q${hx+12} ${-56+hy} ${hx+10.6} ${-41+hy}Q${hx+6} ${-33.4+hy} ${hx+.5} ${-32.6+hy}Q${hx-5} ${-33.4+hy} ${hx-9.6} ${-41+hy}Z`,K.void,K.lining2,1.5);
  kingFace(c,hx+.8,-47+hy,J);
  if(J.front){armOf(-1);maceNow()}armOf(1);
  if(J.eye)kingEye(c,...J.eye,...J.look,J.wide)};
function kingHorn(c,s,x,y){const K=KINGC;ub(c,[[`M${x+s*7} ${-56+y}Q${x+s*21} ${-58+y} ${x+s*23} ${-72+y}Q${x+s*24} ${-83+y} ${x+s*15} ${-91+y}Q${x+s*31} ${-86+y} ${x+s*31} ${-71+y}Q${x+s*30} ${-53+y} ${x+s*10} ${-49+y}Z`,K.bone2],[`M${x+s*11} ${-47+y}Q${x+s*20} ${-46+y} ${x+s*25} ${-54+y}Q${x+s*24} ${-41+y} ${x+s*12} ${-41+y}Z`,K.bone2]],2.2);
  P2(c,`M${x+s*11} ${-55+y}Q${x+s*24} ${-57+y} ${x+s*26} ${-71+y}Q${x+s*26} ${-80+y} ${x+s*21} ${-87+y}`,0,K.bone,2);for(const[u,v]of[[14,-56],[19,-60],[22.5,-65],[24,-71],[23.6,-77]])P2(c,`M${x+s*u} ${v+y}l${s*4} ${2.4}`,0,INK,1)}
// Nothing under the hood but two burning eyes, and a mouth when he uses it.
function kingFace(c,x,y,J){const K=KINGC,g=J.glare||0;for(const s of[-1,1]){if(J.shut){P2(c,`M${x+s*2} ${y+1.6}L${x+s*7} ${y-.6}`,0,K.lining2,1.8);continue}
    P2(c,`M${x+s*1.4} ${y+2.4}L${x+s*(7.4+g*.6)} ${y-3.6-g*.9}L${x+s*(7+g*.3)} ${y+1.8}Q${x+s*4} ${y+4} ${x+s*1.4} ${y+2.4}Z`,K.glow);P2(c,`M${x+s*3} ${y+2}L${x+s*6.4} ${y-1.4-g*.5}L${x+s*6} ${y+1.4}Z`,g>1?'#ffffff':K.hot);if(g)P2(c,`M${x+s*(7.4+g*.6)} ${y-3.6-g*.9}l${s*(2+g)} ${-2-g*1.4}`,0,K.glow,1.3);P2(c,`M${x+s*4.4} ${y+4}v${2+g*2}`,0,K.lining2,1)}
  if(J.maw>.2){const m=J.maw,w=6.4,t=y+6.4,b=t+2.6+m*3.4;P2(c,`M${x-w} ${t-1.6}Q${x} ${t+2} ${x+w} ${t-1.6}Q${x+w*.7} ${b} ${x} ${b+.6}Q${x-w*.7} ${b} ${x-w} ${t-1.6}Z`,K.glow);if(m>.6)P2(c,`M${x-3.6} ${t+2}Q${x} ${t+4} ${x+3.6} ${t+2}Q${x+2} ${b-1} ${x} ${b-1}Q${x-2} ${b-1} ${x-3.6} ${t+2}Z`,K.hot);for(let i=-2;i<3;i++){P2(c,`M${x+i*2.5-1.2} ${t-1+(2-Math.abs(i))*.7}h2.4l-1.2 ${2.6+m*.5}Z`,K.void);if(m>.6)P2(c,`M${x+i*2.2-1} ${b+.8-Math.abs(i)*.9}h2l-1 ${-2.2-m*.5}Z`,K.void)}}}
// After it is drawn: light on whatever looks up and to the left, shade on whatever looks down, in steps of whole pixels.
function lustre(im,{up='#ffd2b0',down='#0c0410',k=.2,d=.34}={}){const w=im.width,h=im.height,c=im.getContext('2d'),I=c.getImageData(0,0,w,h),D=new Uint32Array(I.data.buffer),S=D.slice(),ink=ink4(INK),edge1=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return true;const v=S[y*w+x];return!(v>>>24)||v===ink},mix=(v,q,t)=>{const r=v&255,g=v>>8&255,b=v>>16&255;return(255<<24|Math.round(b+((q>>16&255)-b)*t)<<16|Math.round(g+((q>>8&255)-g)*t)<<8|Math.round(r+((q&255)-r)*t))>>>0},A=ink4(up),B=ink4(down);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=S[y*w+x];if(!(v>>>24)||v===ink)continue;const q=BAYER[(y&3)*4+(x&3)]/16;if(edge1(x,y-1)||edge1(x-1,y)&&q<.5)D[y*w+x]=mix(v,A,k);else if(edge1(x,y+1)||edge1(x+1,y)&&q<.7)D[y*w+x]=mix(v,B,d);else if((edge1(x,y+2)||edge1(x+2,y))&&q<.5)D[y*w+x]=mix(v,B,d*.7)}
  c.putImageData(I,0,0);return im}
