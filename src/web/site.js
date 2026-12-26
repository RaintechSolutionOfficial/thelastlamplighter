const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],box=$('#window'),now=$('#now'),choice={hero:'wren',map:'marsh'};
document.documentElement.classList.add('js');
// The window: the game itself, in a frame that cannot be clicked or focused. It rests while nobody can see it.
let frame=null,ready=false,seen=true;
const tell=m=>{if(ready)frame.contentWindow.postMessage(m,location.origin)},rest=()=>tell(seen&&!document.hidden?'go':'hold');
function watch(){if(frame)return;$('#run').hidden=true;now.textContent='This is the real game, playing itself. Pick who walks, and where.';frame=document.createElement('iframe');frame.title='The game playing itself';frame.inert=true;frame.tabIndex=-1;frame.src='/play?watch&'+new URLSearchParams(choice);
  frame.addEventListener('load',()=>{ready=true;frame.classList.add('on');rest()});box.append(frame)}
const name=(k,v)=>$(`.pick [data-${k}="${v}"]`).title;
const whoName=$('#whoName'),whereName=$('#whereName'),label=()=>{whoName.textContent=name('hero',choice.hero);whereName.textContent=name('map',choice.map)};label();
function choose(k,v){choice[k]=v;if(!frame)watch();else if(ready)tell(new URLSearchParams(choice).toString());else frame.src='/play?watch&'+new URLSearchParams(choice);for(const b of all(`.pick [data-${k}]`))b.setAttribute('aria-pressed',b.dataset[k]===v);const place=name('map',choice.map).replace(/^The /,'the ');now.textContent=`${name('hero',choice.hero)} in ${place}. The game is playing itself.`;label()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hero],[data-map]');if(!b)return;const k=b.dataset.hero?'hero':'map';choose(k,b.dataset[k]);if(!b.closest('.pick'))box.scrollIntoView({block:'center'})});
$('#run').addEventListener('click',watch);
// Nothing moves by itself for people who asked for that, or who pay for every megabyte.
// Otherwise the self-playing window only starts when it is near the screen: no iframe, no game download, until then.
if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData)$('#run').hidden=false;
else{let started=false;const start=()=>{if(started)return;started=true;watch()};new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){o.disconnect();start()}},{rootMargin:'600px'}).observe(box);setTimeout(start,3000)}
new IntersectionObserver(l=>{seen=l.at(-1).isIntersecting;rest()}).observe(box);document.addEventListener('visibilitychange',rest);
// Lamps are lit as you reach them, and stay lit.
const lamps=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){e.target.classList.add('lit');lamps.unobserve(e.target)}},{rootMargin:'0px 0px -30% 0px'});for(const s of all('section'))lamps.observe(s);
// The modules bar keeps the section you are reading lit.
const modLinks=all('.modules a'),modObs=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting)for(const a of modLinks)a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)},{rootMargin:'-40% 0px -55% 0px'});
for(const a of modLinks){const t=$(a.getAttribute('href'));if(t)modObs.observe(t)}
// Installing: a button where the browser offers it, and otherwise the way to do it by hand.
let offer=null;const how=$('#how'),add=$('#add'),apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
how.textContent=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches?'You have it already.':apple?'In Safari, press Share, then Add to Home Screen.':'Open your browser’s menu and choose Install or Add to Home screen.';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;add.hidden=false;how.textContent=''});
add.addEventListener('click',async()=>{if(!offer)return;offer.prompt();const r=await offer.userChoice;offer=null;add.hidden=true;how.textContent=r.outcome==='accepted'?'Look for the lantern among your apps.':'Another time, then. It is in your browser’s menu whenever you want it.'});
addEventListener('appinstalled',()=>{add.hidden=true;how.textContent='Look for the lantern among your apps.'});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
// Embers drifting up behind the first screen. Still air for people who asked for calm or save data.
const ec=$('#embers');
if(ec&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData){const c=ec.getContext('2d');let W=0,H=0,parts=[],run=true;
  const size=()=>{W=ec.width=ec.clientWidth||1;H=ec.height=ec.clientHeight||1;const n=Math.min(54,Math.max(14,Math.round(W*H/28000)));parts=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,r:.8+Math.random()*2.1,v:.14+Math.random()*.42,ph:Math.random()*6.28,c:Math.random()<.68?'#ffdf94':'#ff9a4d'}))};
  size();addEventListener('resize',size);
  new IntersectionObserver(l=>{run=l[0].isIntersecting&&!document.hidden}).observe(ec);
  document.addEventListener('visibilitychange',()=>{run=!document.hidden});
  let last=performance.now();
  (function tick(now){requestAnimationFrame(tick);const dt=Math.min(50,now-last)/16.7;last=now;if(!run||!W)return;c.clearRect(0,0,W,H);for(const p of parts){p.y-=p.v*dt;p.x+=Math.sin(now/900+p.ph)*.3*dt;if(p.y<-4){p.y=H+4;p.x=Math.random()*W}c.globalAlpha=.22+.42*Math.abs(Math.sin(now/720+p.ph));c.fillStyle=p.c;c.fillRect(p.x,p.y,p.r*2,p.r*2)}c.globalAlpha=1})(performance.now())}
// A gentle lean with the pointer over the first screen: text and game window drift in opposite,
 // a few pixels only. Fine pointers only, and never for people who asked for calm.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!matchMedia('(pointer:coarse)').matches){const say=$('header .say'),show=$('header .show'),head=$('header');document.documentElement.classList.add('para');let raf=0;
  head.addEventListener('pointermove',e=>{const px=e.clientX/innerWidth-.5,py=e.clientY/innerHeight-.5;if(!raf)raf=requestAnimationFrame(()=>{raf=0;show.style.transform=`translate3d(${px*-10}px,${py*-6}px,0)`;say.style.transform=`translate3d(${px*6}px,${py*4}px,0)`})});
  head.addEventListener('pointerleave',()=>{show.style.transform='';say.style.transform=''})}
