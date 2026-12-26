/* ---------- summoning ---------- */
// Anything important comes in the same way: the ground glows, the old signs light up one by one, sparks rise, the circle opens, and it climbs out.
const EPITHET={queen:'Who keeps the moths',king:'Who swallowed the brightest lamp',warden:'Who counts the graves',astrarch:'Who owned the stars of Orrin',snuffer:'Who was a lamplighter once',chorister:'Who sings the water still',cinder:'Who slept in the furnace',drowned:'Who kept the ford',harrower:'Who the crows chose',gloam:'Who the marsh forgot',unlit:'Who told the first lamp to go out',widow:'Who eats light',crier:'Who still calls the hour',stag:'Who was dressed for a feast',digger:'Who digs for himself',bear:'Who slept under the mere',abbot:'Who blew the candles out',sentry:'Who guards an empty house'};
const RITE={boss:{dur:3.8,r:104,col:'#ff6258',hot:'#ffdf94'},mini:{dur:2.6,r:74,col:'#ffa04d',hot:'#fff2b8'},elite:{dur:1.5,r:52,col:'#b48cf0',hot:'#ffffff'}},LASTRITE={dur:5.4,r:170,col:'#cf3340',hot:'#ffd9a8'};
// Eight signs of the lamplighters' guild, five rows of five.
const SIGNS=['.#.#.#.#.#..#...#.#.#.#.#'.replace(/ /g,''),'..#...###.#.#.#..#....#..','#...##...####...#..#..#..','.###.#...#..#...#.#..###.','#####..#...#...#....#####','..#..#.#.#.###...#...###.','##.##.#.#...#...#.#.##.##','.###.#.#.##.#.##...#.###.'];
function sign(k,x,y,z,col){X.fillStyle=col;const s=SIGNS[k%8];for(let i=0;i<25;i++)if(s[i]==='#')X.fillRect(R(x+(i%5-2.5)*z),R(y+((i/5|0)-2.5)*z),z,z)}
function summon(kind,x,y,grade='elite',hp,then){const q=RITE[grade],p=free(x,y);G.rite={kind,x:p.x,y:p.y,grade,hp,then,t:0,...q,...(FOES[kind].final?LASTRITE:{})};crush(p.x,p.y,q.r*.8);sfx('rite',.5,p.x);if(grade==='boss')toast('The ground is burning')}
function riteStep(dt){const r=G.rite;if(!r)return;const b=r.t/r.dur;r.t+=dt;const u=r.t/r.dur;
  if(b<.25&&u>=.25)sfx('drum',.05,r.x);if(b<.4&&u>=.4)sfx('drum',.05,r.x);if(b<.52&&u>=.52)sfx('drum',.05,r.x);
  if(!calm&&Math.random()<u*.9&&G.bits.length<250){const a=rnd(TAU);G.bits.push({x:r.x+Math.cos(a)*r.r*rnd(1,.4),y:r.y+Math.sin(a)*r.r*.6*rnd(1,.4),vx:0,vy:-rnd(150,50),g:0,t:rnd(1,.5),col:pick([r.col,r.hot,'#fff'])})}
  if(u>.55&&u<.9)G.shake=Math.max(G.shake,r.grade==='boss'?.16:.07);
  if(b<.6&&u>=.6){const e=foe(r.kind,r.x,r.y-{boss:68,mini:40,elite:14}[r.grade],{hp:r.hp,elite:r.grade==='elite',rise:r.dur*.4});r.e=e;if(G.arena&&G.arena.type!=='very'&&r.grade==='boss')e.called=1;if(r.grade!=='elite')G.boss=e;G.shake=.4;sfx('boss');blast(r.x,r.y,r.r*.7,[r.col,r.hot]);if(r.grade!=='elite')intro(r.kind);if(r.kind==='unlit')kingRises(e);
    for(const o of G.foes)if(o!==e&&!o.boss){const dx=o.x-r.x,dy=o.y-r.y,l=Math.hypot(dx,dy)||1;if(l<r.r+30){o.kx+=dx/l*380;o.ky+=dy/l*380}}}
  if(u>=1){const f=r.then,e=r.e;G.rite=null;if(e&&r.grade!=='elite'&&LINES[r.kind])after(.5,()=>say(LINES[r.kind]));f?.(e)}}
let introT;function intro(kind){const e=$('#intro');e.innerHTML=`<b>${bossName(kind)}</b><span>${EPITHET[kind]||''}</span>`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(introT);introT=setTimeout(()=>e.classList.remove('on'),3000)}
// The circle on the ground, under everyone.
function riteGround(r){const u=r.t/r.dur,open=clamp((u-.5)/.12,0,1)*clamp((1-u)/.12,0,1),a=Math.min(1,u*5)*clamp((1-u)/.1,0,1),{x,y}=r,Q=r.r;
  X.globalAlpha=.3*a;oval(x,y,Q*Math.min(1,u*3.4),Q*.66*Math.min(1,u*3.4),r.col);X.globalAlpha=a;
  if(u>.1){oval(x,y,Q,Q*.66,0,r.col,4);oval(x,y,Q*.76,Q*.5,0,r.hot,2)}
  const pts=7,lit=clamp((u-.15)/.35,0,1)*pts;for(let i=0;i<pts;i++){const b=i/pts*TAU-1.57+(calm?0:u*.7),cx=x+Math.cos(b)*Q*.88,cy=y+Math.sin(b)*Q*.58;if(i<lit)sign(i+r.kind.length,cx,cy,r.grade==='boss'?4:2,i>lit-1?'#fff':r.hot);
    if(u>.3){const c=(i+3)%pts/pts*TAU-1.57+(calm?0:u*.7),k=clamp((u-.3)/.25,0,1),n=Q/5|0;X.fillStyle=r.col;for(let j=0;j<n*k;j++){const q=j/n;X.fillRect(R(x+(Math.cos(b)*(1-q)+Math.cos(c)*q)*Q*.76),R(y+(Math.sin(b)*(1-q)+Math.sin(c)*q)*Q*.5),2,2)}}}
  if(open>0){oval(x,y,Q*.62*open,Q*.42*open,'#120b16',r.hot,4);oval(x,y,Q*.4*open,Q*.26*open,r.col);oval(x,y,Q*.2*open,Q*.12*open,'#fff')}X.globalAlpha=1}
// The light that stands on it, over the dark.
function riteSky(r){const u=r.t/r.dur,k=clamp((u-.35)/.2,0,1)*clamp((1-u)/.25,0,1);if(k<=0)return;const w=R(r.r*.55*k),x=R(r.x),y=R(r.y);X.globalAlpha=.2*k;X.fillStyle=r.col;X.fillRect(x-w,y-VH,w*2,VH);X.globalAlpha=.24*k;X.fillStyle=r.hot;X.fillRect(x-R(w*.55),y-VH,R(w*.55)*2,VH);X.globalAlpha=.4*k;X.fillStyle='#fff';X.fillRect(x-R(w*.18),y-VH,R(w*.18)*2,VH);X.globalAlpha=1}

/* ---- how creatures fall ---- */
const DEATH={moth:'drop',bat:'drop',orrery:'drop',mud:'melt',reedling:'melt',frostling:'melt',toad:'melt',mirefrog:'melt',brambletoad:'melt',frostspitter:'melt',cinderimp:'drop',rimebat:'drop',duskbat:'drop',starspitter:'drop',wyvern:'drop',graveimp:'float',gloomspitter:'float',mage:'float',ashfang:'flip',goblin:'flip',thornling:'flip',hollow:'float',mourner:'float',shade:'float',singer:'float',beetle:'flip',rat:'flip',hound:'flip',stump:'flip'};
function falling(f,k){const sp=spr(f.kind),u=1-k,x=f.x+f.vx*u*.5,y=f.y+f.vy*u*.5,st=DEATH[f.kind],gone=sp.d[Math.min(3,Math.max(0,(u-.4)/.15|0))],w=sp.s;if(u<.14){blit(sp,HURT,x,y,f.flip,true,4,-6);return}
  if(st==='drop'){const q=(u-.14)/.86;draw1(u<.55?sp.n[HURT]:gone,w,x+Math.sin(u*14)*9,y+q*q*26,(u*12|0)%2===0,-4*q,-6*q)}
  else if(st==='melt'){const q=(u-.14)/.86;draw1(u<.5?sp.n[HURT]:gone,w,x,y,f.flip,14*q,-w*.72*q)}
  else if(st==='float'){const q=(u-.14)/.86;X.globalAlpha=1-q*.8;draw1(u<.55?sp.n[HURT]:gone,w,x+Math.sin(u*9)*5,y-q*46,f.flip,-5*q,10*q);X.globalAlpha=1}
  else if(st==='flip'){const hop=Math.sin(Math.min(1,u*1.7)*Math.PI)*22,im=u<.55?sp.n[HURT]:gone;X.save();X.translate(R(x),R(y-hop));X.scale(f.flip?-1:1,-1);X.drawImage(im,-w/2,-w/2+R(w*.12),w,w);X.restore()}
  else draw1(gone,w,x,y,f.flip,-2*u,8*u)}

