// The trailer, shot by shot. dev/trailer.ts loads this into the running game, steps the game's clock by hand and films every step.
// Everything on screen is drawn by the game itself; what is staged is who stands where, and where the camera looks.
(()=>{
const W=1920,H=1080,FPS=60,BEAT=.55;
const out=document.createElement('canvas');out.width=W;out.height=H;const O=out.getContext('2d',{alpha:false});
const big=document.createElement('canvas');big.width=W*2;big.height=H*2;const B=big.getContext('2d',{alpha:false}); // the picture at twice the size, so that a slow zoom stays sharp
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u),mixN=(a,b,u)=>a+(b-a)*u,pics={};

/* ---- the clocks and the dice belong to the film ---- */
let vt=0,tape=null,loud=1;
const nap=setTimeout.bind(window),realNow=performance.now.bind(performance);
function seed(s){Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const note0=note,hiss0=hiss;
function takeOver(){
  requestAnimationFrame=()=>0;performance.now=()=>vt*1000;AC={currentTime:0};save.set.mute=false;
  note=(f,d,o={})=>{tape?.push(['n',vt,f,d,{...o,v:(o.v||.1)*loud}])};hiss=(d,o={})=>{tape?.push(['h',vt,d,{...o,v:(o.v||.1)*loud}])};
  // The camera can leave the hero, and the small bar under the hero can be left out.
  window.CAM={x:0,y:0,bar:0,light:1,boss:1,dawn:0};
  const swaps=[['cx=R(G.x-VW/2','cx=R(G.x+CAM.x-VW/2'],['cy=R(G.y-VH/2','cy=R(G.y+CAM.y-VH/2'],['by=R(G.y+30)','by=R(G.y+30+CAM.bar)'],['*dim+(calm','*dim*CAM.light+(calm'],['Math.abs(e.x-G.x)<VW/2+90','Math.abs(e.x-G.x-CAM.x)<VW/2+90'],['Math.abs(e.y-G.y)<VH/2+200','Math.abs(e.y-G.y-CAM.y)<VH/2+200'],['hole(G.boss.x,G.boss.y,190)','hole(G.boss.x,G.boss.y,190*CAM.boss)'],['X.drawImage(light,cx,cy,','X.globalAlpha=1-CAM.dawn;X.drawImage(light,cx,cy,'],['// light sources','X.globalAlpha=1;// light sources']];
  let src=render.toString();for(const[a,b]of swaps){if(!src.includes(a))throw new Error('the picture code has changed: '+a);src=src.replace(a,b)}render=(0,eval)('('+src+')')}
// How big one art pixel is on the screen: 2 is the game's own view, 4 is a close-up.
function lens(p){const k=Math.sqrt(W*H/640000),was=Math.max(2,Math.round(ZOOM*k));PX=p;cv.width=Math.ceil(W/p);cv.height=Math.ceil(H/p);VW=cv.width*2;VH=cv.height*2;WIDE=was/p;AW=VW/2/WIDE+20;AH=VH/2/WIDE+20;light.width=Math.ceil(cv.width/2);light.height=Math.ceil(cv.height/2)}

/* ---- staging ---- */
const hero0=hero,strike0=strike,lampStep0=lampStep;
function stage(map,who,o={}){closePanel();$('#title').hidden=true;$('#hud').hidden=true;save.map=map;save.mott=o.mott||null;LAND.clear();newRun(who);mode='play';
  Object.assign(G,{t:o.t??240,elite:1e9,swarm:1e9,ringAt:1e9,miniAt:1e9,bandAt:o.bands?0:1e9,evAt:1e9,trAt:1e9,bossN:99,said:99,spawn:o.crowd?0:-1e9,xp:-1e9,lv:o.lv??16,taskAt:1e9});
  if(o.weps)G.weps=o.weps.map(w=>typeof w==='string'?{id:w,lv:6,evo:true,cd:0,mods:{}}:{lv:6,evo:true,cd:0,mods:{},...w});G.pas=o.pas||{};if(o.at)Object.assign(G,free(...o.at));stats();retrick(true);G.hp=G.max*(o.hp??1);
  hero=o.nobody?()=>{}:hero0;strike=o.hurts?strike0:()=>{};lampStep=o.nolamps?()=>{}:lampStep0;Object.assign(CAM,{x:0,y:0,bar:o.bar?0:9999,light:o.light??1,boss:1,dawn:0});lens(o.px||2);readMove=()=>[0,0]}
// Plays on without filming, so that a shot opens in the middle of things.
function ahead(secs,each){const t=tape;tape=null;for(let i=0;i<secs*60;i++){clock+=1/60;each?.(i/60);tick(1/60)}tape=t}
function tick(dt){G.stop-=dt;if(G.stop<=0){if(mode!=='play')mode='play';step(dt)}}
const crowd=(kinds,n,r0,r1,o={})=>{for(let i=0;i<n;i++){const a=rnd(TAU),r=rnd(r1,r0);foe(pick(kinds),G.x+Math.cos(a)*r,G.y+Math.sin(a)*r*.75,o)}};
const stroll=(sp=.55,k=1,a0=0)=>{let t=0;readMove=()=>{t+=1/60;return[Math.cos(a0+t*sp)*k,Math.sin(a0+t*sp)*k]}};
// Street lamps, exactly where the shot wants them.
const LAMPS=[];
function lamps(list,clear=0){LAMPS.length=0;const lo=-3,hi=3,i0=Math.floor(G.x/CH),j0=Math.floor(G.y/CH);for(let j=lo;j<=hi;j++)for(let i=lo;i<=hi;i++){const c=square(i0+i,j0+j);c.lamp=null;if(clear)c.solid=c.solid.filter(s=>!list.some(([x,y])=>Math.abs(s.x-x)<clear+(s.r||s.w)&&Math.abs(s.y-y)<clear*.8+(s.r||s.h)))}
  list.forEach(([x,y],i)=>{const l={k:'film'+i,x,y};square(Math.floor(x/CH),Math.floor(y/CH)).lamp=l;LAMPS.push(l);G.lamps[l.k]=0;G.lampT[l.k]=-99})}
const lit1=(i,on)=>{const l=LAMPS[i];G.lamps[l.k]=on?1:0;G.lampT[l.k]=on?G.t:-99};

/* ---- the picture that is filmed ---- */
function shootGame(z=1,x=0,y=0){const w=cv.width,h=cv.height,k=W/w;
  if(z===1&&!x&&!y){O.imageSmoothingEnabled=false;O.drawImage(cv,0,0,w,h,0,0,W,Math.round(h*k));return}
  B.imageSmoothingEnabled=false;B.drawImage(cv,0,0,w,h,0,0,W*2,Math.round(h*k*2));O.imageSmoothingEnabled=true;O.imageSmoothingQuality='high';const vw=W*2/z,vh=H*2/z;O.drawImage(big,clamp((W*2-vw)/2+x*2,0,W*2-vw),clamp((H*2-vh)/2+y*2,0,H*2-vh),vw,vh,0,0,W,H)}
const black=a=>{if(a>0){O.globalAlpha=Math.min(1,a);O.fillStyle='#05070f';O.fillRect(0,0,W,H);O.globalAlpha=1}};
const white=(a,col='#fff2c8')=>{if(a>0){O.globalAlpha=Math.min(1,a);O.fillStyle=col;O.fillRect(0,0,W,H);O.globalAlpha=1}};
// The edges go dark, so that words can be read over a busy night.
let shadeG;function shadeFoot(a=1,top=.52){const g=O.createLinearGradient(0,H*top,0,H);g.addColorStop(0,'#05070f00');g.addColorStop(1,'#05070fe0');O.globalAlpha=a;O.fillStyle=g;O.fillRect(0,H*top,W,H*(1-top)+1);O.globalAlpha=1}
// Letters come up one after another, in whole steps, as everything in the game does. `t` is the time since they began, `end` when they go.
function words(s,t,o={}){if(t<0||t>(o.end??99)+.2)return;const size=o.size||92,x=o.x??W/2,y=o.y??H*.84,font=(o.thin?'400 ':'700 ')+size+'px '+(o.thin?'"Jersey 15"':'"Pixelify Sans"'),bye=clamp((t-(o.end??99))/.2,0,1);O.font=font;O.textBaseline='alphabetic';O.textAlign='left';const w=O.measureText(s).width,x0=o.left?x:x-w/2,gap=o.gap??.028;
  for(let i=0;i<s.length;i++){const u=clamp((t-i*gap)/.12,0,1);if(u<=0)break;if(s[i]===' ')continue;const q=Math.ceil(u*3)/3,px=Math.round(x0+O.measureText(s.slice(0,i)).width),py=Math.round(y+(1-q)*size*.2);O.globalAlpha=q*(1-bye);const e=Math.max(4,Math.round(size*.055));
    O.fillStyle='#05070f';for(const[a,b]of[[e,e],[-e/2,0],[e/2,0],[0,-e/2],[0,e/2]])O.fillText(s[i],px+a,py+b);O.fillStyle=o.col||'#f6eeda';O.fillText(s[i],px,py)}O.globalAlpha=1}
// A small picture and a name, low on the left.
function tag(ic,name,t,o={}){if(t<0)return;const u=Math.ceil(clamp(t/.1,0,1)*3)/3,x=96-(1-u)*40,y=H-150;O.globalAlpha=u;let tx=x;if(ic){O.imageSmoothingEnabled=false;O.fillStyle='#05070f';O.fillRect(x-6,y-6,108,108);O.fillStyle='#24405a';O.fillRect(x,y,96,96);const im=typeof ic==='string'?icon(ic,24):ic,k=Math.floor(84/Math.max(im.width,im.height)*2)/2||84/im.width,w=im.width*k,h=im.height*k;O.drawImage(im,Math.round(x+48-w/2),Math.round(y+48-h/2),w,h);tx=x+124}
  O.globalAlpha=1;words(name,t,{left:1,x:tx,y:y+70,size:o.size||68,gap:.012,...o})}

/* ---- the shots ---- */
// `at` and `len` are in beats of .55 s. set() builds the scene, each(t,dt) runs before every step, draw(t,u) makes the picture.
const SHOTS=[
  // Three lamps by a road. Somebody is putting them out.
  {id:'out',at:0,len:9,loud:.9,set(){stage('marsh','wren',{nobody:1,nolamps:1,t:30,px:4,light:.001});const y=0,road=P.road?.along==='x';lamps([[-300,y],[0,y],[300,y]],150);for(let i=0;i<3;i++){G.lamps[LAMPS[i].k]=1;G.lampT[LAMPS[i].k]=-99}CAM.y=-40},
    each(t){[[2,3.4],[0,5],[1,6.6]].forEach(([i,b])=>{const s=t-b*BEAT,l=LAMPS[i];if(s>-.3&&s<0)G.lampT[l.k]=G.t-(Math.sin(s*70)>0?.2:9);if(s>=0&&G.lamps[l.k]){G.lamps[l.k]=0;SFX.snuff();puff(l.x,l.y-73,7,'#8fa8a4')}})},
    draw(t){render();shootGame(1+t*.012);black(1-t/1.1);words('Somebody is putting out the lamps.',t-1.0*BEAT,{end:5.4*BEAT})}},
  // The one who does it, in front of the moon. Then the last light on the road.
  {id:'moon',at:9,len:11,loud:0,set(){G=null;mode='title';lens(2);save.sel='wren';save.mott=null;clock=20;sceneKey='';renderTitle()},
    draw(t,u){renderTitle();const k=ease((t-2.7)/1.5),S=scenery,z=mixN(2.05-t*.03,1.06,k),fx=(S.M.x-W/4)*2,fy=(S.M.y-H/4)*2;shootGame(z,mixN(fx,120,k),mixN(fy-20,0,k));black(1-t/.9);
      words('Every lamp on the road has gone out',t-.5,{end:2.5});words('but yours.',t-4.2,{x:W*.27,y:H*.52,size:150,col:'#ffdf94',gap:.05})}},
];
const byId=id=>SHOTS.find(s=>s.id===id);

/* ---- filming ---- */
const lengthOf=s=>Math.round(s.len*BEAT*FPS),startOf=s=>Math.round(s.at*BEAT*FPS);
async function roll(s,onFrame){const n=lengthOf(s),f0=startOf(s);seed(s.seed||7+s.at);for(const k in last)delete last[k];combo=0;comboAt=0;loud=s.loud??1;tape=null;vt=f0/FPS;await s.set();tape=[];
  for(let f=0;f<n;f++){const t=f/FPS;vt=(f0+f)/FPS;const dt=(s.speed?.(t)??1)/FPS;clock+=dt;s.each?.(t,dt);if(G&&!s.frozen)tick(dt);O.globalAlpha=1;O.globalCompositeOperation='source-over';s.draw(t,f/n);await onFrame(f,f0+f,n)}
  const got=tape;tape=null;return got}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
window.film={W,H,FPS,BEAT,pics,shots:()=>SHOTS.map(s=>({id:s.id,at:s.at,len:s.len,ui:s.ui?Object.keys(s.ui):[]})),
  async ready(){await Promise.all(['700 90px "Pixelify Sans"','400 60px "Jersey 15"'].map(f=>document.fonts.load(f)));takeOver();return 1},
  async pic(k,url){const i=new Image;i.src=url;await i.decode();pics[k]=i;return 1},
  setUi(id,k){seed(5);byId(id).ui[k]();return 1},
  // A sheet of small pictures from one shot, to look at it without making the film.
  async sheet(id,n=8,cols=4,w=640){const s=byId(id),h=w*9/16,c=document.createElement('canvas');c.width=w*cols;c.height=h*Math.ceil(n/cols);const x=c.getContext('2d');x.imageSmoothingQuality='high';let k=0;const total=lengthOf(s),t0=realNow();
    await roll(s,f=>{if(k<n&&f>=Math.floor((k+.5)*total/n)){x.drawImage(out,k%cols*w,(k/cols|0)*h,w,h);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText(id+' '+(f/FPS).toFixed(2)+'s',k%cols*w+6,(k/cols|0)*h+18);k++}});return{url:c.toDataURL('image/jpeg',.88),ms:realNow()-t0,frames:total}},
  async still(id,t){const s=byId(id);let r;const at=Math.round(t*FPS);await roll(s,f=>{if(f===at)r=out.toDataURL('image/png')});return r},
};
})();
