/* ---------- drawing the land ---------- */
function groundDraw(cx,cy){if(G.room)return roomDraw(cx,cy);const g=ground0();for(let x=Math.floor(cx/512)*512;x<cx+VW;x+=512)for(let y=Math.floor(cy/512)*512;y<cy+VH;y+=512)X.drawImage(g,x,y,512,512);
  const mx=VW/2+30,my=VH/2+30;
  if(P.yard){const t=yard0();eachLand(mx,my,c=>{if(!c.yard)return;for(let a=0;a<516;a+=512)for(let b=0;b<516;b+=512){const w=Math.min(512,516-a),h=Math.min(512,516-b);X.drawImage(t,0,0,w/2,h/2,c.x+62+a,c.y+62+b,w,h)}X.fillStyle='#9aa8a8';X.fillRect(c.x+58,c.y+58,524,6);X.fillRect(c.x+58,c.y+576,524,6);X.fillRect(c.x+58,c.y+58,6,524);X.fillRect(c.x+576,c.y+58,6,524);X.fillStyle='#2b363f';X.fillRect(c.x+58,c.y+582,524,4);for(let i=0;i<13;i++){X.fillRect(c.x+90+i*40,c.y+58,2,6);X.fillRect(c.x+90+i*40,c.y+576,2,6);X.fillRect(c.x+58,c.y+90+i*40,6,2);X.fillRect(c.x+576,c.y+90+i*40,6,2)}})}
  eachLand(mx,my,c=>{for(const f of c.flat){put(blobArt(f.k,f.rx,f.s),f.x,f.y);if(f.k==='water'||f.k==='tar'||f.k==='ice'||f.k==='ember'||f.k==='shards'){X.fillStyle=FLAT[f.k][3];for(let i=0;i<5;i++){const u=calm?.4:(clock*.22+i*.37+f.s)%1,a=i*2.4+f.s;X.globalAlpha=Math.sin(u*Math.PI)*.8;const w=f.k==='ice'||f.k==='shards'?4:R(6+u*14);X.fillRect(R(f.x+Math.cos(a)*f.rx*.55-w/2),R(f.y+Math.sin(a)*f.ry*.55),w,f.k==='ice'||f.k==='shards'?4:2)}X.globalAlpha=1}}});
  const rd=P.road;if(rd){const s=rd.step,H=rd.half*2;if(rd.along==='x'){if(cy-H<rd.f(G.x)+400&&cy+VH+H>rd.f(G.x)-400)for(let i=Math.floor(cx/s);i*s<cx+VW;i++){const y=rd.f(i*s+s/2);if(y>cy-H&&y<cy+VH+H)X.drawImage(slab(hash(i,rd.half)*rd.n|0),i*s,R(y-rd.half),s,H)}}
    else for(let i=Math.floor(cy/s);i*s<cy+VH;i++){const x=rd.f(i*s+s/2);if(x>cx-H&&x<cx+VW+H)X.drawImage(slab(hash(i,rd.half)*rd.n|0),R(x-rd.half),i*s,H+4,s)}}
  for(let i=Math.floor((cx-60)/190);i<=(cx+VW+60)/190;i++)for(let j=Math.floor((cy-60)/190);j<=(cy+VH+60)/190;j++){const h=hash(i+P.seed,j);if(h>.5)continue;const x=i*190+hash(i+5,j)*150,y=j*190+hash(i,j+5)*150;if(groundAt(x,y))continue;put(DECO[P.deco[h/.5*P.deco.length|0]],x,y)}
  eachLand(mx,my,c=>{const vc=P.ventCol||['#4f7a44','#b4ff9a','#8fd0ff'];for(const v of c.vents){const p=ventAt(v),hot=p>4.6;oval(v.x,v.y,30,15,'#1a1424');oval(v.x,v.y,22,10,hot?vc[0]:'#2a2036');oval(v.x,v.y,30,15,0,hot?vc[1]:'#5c4a72',2);if(hot&&p<5.6){X.globalAlpha=.55;oval(v.x,v.y,62,62*.7,0,vc[1],2);X.globalAlpha=1}
    if(p>=5.6){const u=(p-5.6)/.8,k=Math.sin(Math.min(1,u*1.4)*Math.PI*.75);X.globalAlpha=.5*k;oval(v.x,v.y,62,44,vc[2]);X.globalAlpha=1;for(let i=0;i<9;i++){const a=i*2.4,q=(i%3)*20*k;put(FLAMES[i%2?2:3][(clock*12+i|0)%2],v.x+Math.cos(a)*q,v.y+Math.sin(a)*q*.7-8-14*k)}}}})}
const cover=[]; // solid things in view, refilled for every picture
function shadows(){cover.length=0;eachLand(VW/2+130,VH/2+260,c=>{for(const s of c.solid)cover.push(s)});X.globalAlpha=.34;for(const s of cover){if(s.gone)continue;if(s.r)oval(s.x+3,s.y+s.r*.4,s.r*1.25,s.r*.7,'#04100f');else{X.fillStyle='#04100f';X.fillRect(R(s.x-s.w-4),R(s.y-s.h+4),s.w*2+14,s.h*2+6)}}X.globalAlpha=1}
const litHome=s=>s.home&&!s.gone&&(s.on||(s.site?G.used[s.site]:s.c.lamp&&G.lamps[s.c.lamp.k]));
function thing(s){if(s.gone){if(!s.brk)put(rubble((s.r||s.w)>30?1:0),s.x,s.y);return}const t=THINGS[s.a],im=look(s.a,litHome(s)?1:0),x=s.x-t.ox,y=s.y-t.oy;
  const hide=t.H>60&&G.y+10<s.y&&G.y+34>y&&G.x>x-8&&G.x<x+t.W+8,to=hide?.4:1;s.f=calm?to:Math.abs(to-s.f)<.03?to:s.f+(to-s.f)*.16;X.globalAlpha=s.f;X.drawImage(im,R(x),R(y),t.W,t.H);X.globalAlpha=1}
// What drifts through the air: fireflies, drizzle, leaves, snow or ash.
function air(cx,cy){const m=(v,n)=>((v%n)+n)%n,k=P.id,t=clock,n=Math.round({marsh:18,town:46,wood:22,ice:60,shore:30,yard:26,vault:40,cinder:44,glass:34,throne:30}[k]*({low:.3,medium:.6}[save.set.particles]||1));
  for(let i=0;i<n;i++){const a=hash(i,1)*4000,b=hash(i,2)*4000,f=hash(i,3);let x,y,w=2,h=2,c=P.sky,o=.75;
    if(k==='marsh'){if(Math.sin(t*1.8+i*1.7)<=.1)continue;x=a+Math.sin(t*.5+i)*40;y=b+Math.cos(t*.4+i*2)*30;if(i%3===0)c='#ffdf94'}
    else if(k==='town'){x=a-t*70;y=b+t*(420+f*160);h=10;o=.28}
    else if(k==='wood'){x=a+Math.sin(t*.9+i)*50+t*14;y=b+t*(26+f*20);w=Math.sin(t*3+i)>0?6:2;h=4;c=['#e9a23b','#c9702e','#8fc46a'][i%3]}
    else if(k==='ice'){x=a+Math.sin(t*.7+i)*24-t*22;y=b+t*(50+f*50);w=h=f>.7?4:2}
    else if(k==='yard'){x=a+Math.sin(t*.3+i)*60+t*(8+f*8);y=b+Math.sin(t*.5+i*2)*12;w=R(26+f*40);h=4+R(f*4);o=.09+.05*Math.sin(t+i)}
    else if(k==='vault'){x=a+Math.sin(t*.4+i)*20;y=b-t*(8+f*14);w=h=f>.75?4:2;o=.35+.5*Math.abs(Math.sin(t*1.5+i*2.1));if(i%4===0)c='#9fe8ff'}
    else if(k==='cinder'){const hot=i%4===0;x=a+Math.sin(t*.6+i)*34+t*16;y=b+(hot?-1:1)*t*(22+f*30);w=h=f>.6?4:2;c=hot?'#ff9a5c':'#9a8a80';o=hot?.85:.4}
    else if(k==='glass'){x=a+t*(34+f*30);y=b+Math.sin(t*.7+i)*14+t*6;w=h=f>.8?4:2;c=i%3?'#cfe8ff':'#ffffff';o=.15+.6*Math.abs(Math.sin(t*1.9+i*2.3))}
    else if(k==='throne'){x=a+Math.sin(t*1.1+i)*16;y=b-t*(24+f*30);w=h=f>.6?4:2;c=i%3?'#7fd4e8':'#cfd8e2';o=.4}
    else{x=a+Math.sin(t*.8+i)*30+t*10;y=b-t*(18+f*26);w=h=f>.6?4:2;c=i%3?'#8d82a6':'#ff8f6a';o=i%3?.5:.85}
    X.fillStyle=c;X.globalAlpha=o;X.fillRect(R(cx+m(x-cx,VW)),R(cy+m(y-cy,VH)),w,h)}X.globalAlpha=1}
// The small map: one dot is 40 steps of the world.
let chartAt=0;
function chart(){const e=$('#chart'),c=e.getContext('2d'),n=64,S=40,ox=G.x-n*S/2,oy=G.y-n*S/2,at=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round((x-ox)/S-w/2),Math.round((y-oy)/S-h/2),w,h)};c.globalAlpha=1;c.fillStyle=P.map[0];c.fillRect(0,0,n,n);
  const all=[];eachLand(n*S/2,n*S/2,k=>all.push(k));if(P.yard)for(const k of all)if(k.yard){c.fillStyle=P.map[1];c.fillRect(Math.round((k.x+62-ox)/S),Math.round((k.y+62-oy)/S),13,13)}
  for(const k of all)for(const f of k.flat)for(let y=-1;y<=1;y++)at(f.x,f.y+y*f.ry*.55,Math.max(1,Math.round(f.rx*2/S*(y?.6:1))),Math.max(1,Math.round(f.ry*.7/S)),FLAT[f.k][1]);
  if(P.road)for(let i=0;i<n;i++)P.road.along==='x'?at(ox+(i+.5)*S,P.road.f(ox+i*S),1,2,P.map[1]):at(P.road.f(oy+i*S),oy+(i+.5)*S,2,1,P.map[1]);
  for(const k of all)for(const s of k.solid)if(!s.gone&&!s.brk)s.w>30||s.r>30?at(s.x,s.y,Math.max(2,Math.round(s.w*2/S||2)),2,litHome(s)?'#ffdf94':'#e0c9a0'):at(s.x,s.y,1,1,'#0c1c1c');
  c.fillStyle='#04101066';c.fillRect(0,0,n,n);for(const k of all){for(const v of k.vents)at(v.x,v.y,1,1,'#b4ff9a');if(k.lamp)G.lamps[k.lamp.k]?at(k.lamp.x,k.lamp.y,2,2,'#ffdf94'):at(k.lamp.x,k.lamp.y,1,1,'#b7cfca')}
  const on=(clock*3|0)%2||calm;for(const s of G.sites.values()){const sec=s.type==='secret';if(sec&&!G.known&&!save.n['secret.'+MAPS[P.id].secret.id]||G.used[s.key])continue;if(sec||s.type==='ritual'&&G.glass>=RITUAL_GLASS){const q=n*S/2-60;if(on)at(clamp(s.x,G.x-q,G.x+q),clamp(s.y,G.y-q,G.y+q),3,3,sec?'#c3a0ff':'#ff8f6a')}else at(s.x,s.y,s.type==='ritual'?3:2,s.type==='ritual'?3:2,s.type==='ritual'?'#8f9cbf':'#7dffd8')}if(G.ev?.x!==undefined&&on)at(G.ev.x,G.ev.y,3,3,'#fff2b8');for(const p of G.drops)if(p.k==='light')at(p.x,p.y,2,2,'#ff7a6e');else if(p.k==='chest'&&on){const q=n*S/2-60;at(clamp(p.x,G.x-q,G.x+q),clamp(p.y,G.y-q,G.y+q),3,3,'#ffcf5c')}for(const f of G.foes)if(f.elite)at(f.x,f.y,2,2,'#ff6fa8');for(const w of[G.wasp,G.fairy])if(w?.at&&on){const q=n*S/2-60,o=w.at.o;at(clamp(o.x,G.x-q,G.x+q),clamp(o.y,G.y-q,G.y+q),3,3,w.kind==='fairy'?'#ff8fc0':'#ffc23c')}if(G.boss)at(G.boss.x,G.boss.y,4,4,on?'#ff6258':'#fff');at(G.x,G.y,3,3,INK);at(G.x,G.y,2,2,'#fff')}

