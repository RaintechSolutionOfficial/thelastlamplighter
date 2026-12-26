/* ---------- run state ---------- */
const cv=$('#game'),X=cv.getContext('2d',{alpha:false}),light=canvas(8),LX=light.getContext('2d');
let cw=1,ch=1,VW=1,VH=1,AW=1,AH=1,WIDE=1,dpr=1,mode='title',G=null,clock=0;
let shownAt=-9,scrolledAt=-9e3; // when the picture behind a dialog was last drawn, and when somebody last scrolled
const keys={},stick={on:false,x:0,y:0,dx:0,dy:0};
let readMove=()=>{let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  if(!x&&!y&&stick.on){const f=save.set.feel/4600;x=stick.dx*f;y=stick.dy*f}const l=Math.hypot(x,y);return l<.15?[0,0]:l>1?[x/l,y/l]:[x,y]};
let PX=2; // one art pixel, in screen pixels: always a whole number, so pixels stay square
const ZOOM=2,WIDER=.4; // how big that pixel wants to be on an ordinary screen, and the share of it given up to show more of the road. The game was balanced for WIDER=0
// A dialog scrolls, so it takes any text size. What shows during a night does not: on a small screen it grows only as far as it fits.
const hudSize=ui=>Math.min(ui,Math.max(1,ch<=480?Math.min(cw/560,ch/355):cw<=760?Math.min(cw/340,ch/560):cw<=1100?cw/760:9));
function resize(){shownAt=-9;cw=innerWidth||1;ch=innerHeight||1;document.documentElement.style.setProperty('--hud',hudSize((save?.set?.scale||100)/100));dpr=devicePixelRatio||1;const k=dpr*clamp(Math.sqrt(cw*ch/640000),.55,2),size=w=>{const z=Math.max(2,Math.round(ZOOM*k)),a=Math.max(2,z-Math.round(z*w)),s=Math.max(1,Math.round(a*.3));return Math.max(2,a+({fine:-s,chunky:s}[save.set.pixels]||0))},was=size(0);PX=Math.max(1,Math.round(size(WIDER)*(save?.set?.view||100)/100)); // View setting: 100 is the usual pixel size, lower is wider
  cv.width=Math.max(1,Math.ceil(cw*dpr/PX));cv.height=Math.max(1,Math.ceil(ch*dpr/PX));cv.style.width=cv.width*PX/dpr+'px';cv.style.height=cv.height*PX/dpr+'px';VW=cv.width*2;VH=cv.height*2;WIDE=was/PX;AW=VW/2/WIDE+20;AH=VH/2/WIDE+20; // tools and creatures aim as far as they did in the narrower view
  light.width=Math.max(1,Math.ceil(cv.width/2));light.height=Math.max(1,Math.ceil(cv.height/2))}
// How far the notch, the round corners and the bar at the foot of a phone reach into the page.
const INSET={l:0,r:0,b:0},touch1=()=>matchMedia('(pointer:coarse)').matches;
function safe1(){const s=getComputedStyle(document.documentElement),v=k=>parseFloat(s.getPropertyValue(k))||0;INSET.l=v('--sl');INSET.r=v('--sr');INSET.b=v('--sb')}
addEventListener('resize',()=>{safe1();resize()});addEventListener('orientationchange',()=>setTimeout(()=>{safe1();resize()},300));safe1();resize(); // some phones tell their new size only a moment after they are turned

// How many sparks the next level costs. The first ones are cheap, because they decide whether you live; from the ninth on the price climbs.
// A strong night reaches level 60 shortly before the ten minutes are up, an ordinary one stays a little under it.
const need=l=>Math.floor(3+l*3.6+l**1.55+.18*Math.max(0,l-6)**2+.04*Math.max(0,l-12)**2.4);
const forged=id=>clamp(save.forge[id]|0,0,5),first=id=>forged(id)>4?2:1; // workshop rank, and the level a tool starts at
function newRun(hero,from){const map=from?from.map:save.map;prep(PLACES[map]?map:'marsh');
  G={hero,map:P.id,broke:{},vx:0,vy:0,gr:'',barrels:0,t:0,lv:1,xp:0,kills:0,coins:0,weps:[HEROES[hero].wep,HEROES[hero].also].filter(Boolean).map(id=>({id,lv:first(id),cd:.3,mods:{}})),pas:{},by:{},bossN:0,rolls:1+(save.up.roll||0),lives:(save.up.life||0)+(HEROES[hero].lives||0),lamps:{},won:false,owed:0,
    x:0,y:0,face:1,walk:0,inv:0,hp:1,foes:[],shots:[],zones:[],bad:[],gems:[],drops:[],fx:[],bits:[],nums:[],timers:[],
    spawn:0,elite:75,swarm:95,ringAt:270,bandAt:50,miniAt:265,rite:null,mires:[],hold:0,kick:0,moonlit:0,born:0,boss:null,shake:0,snuff:0,redT:0,ang:0,banked:0,chests:0,winShown:false,veryWarned:0,endless:0,endlessAt:0,endlessBaseT:0,endlessTier:0,
    wait:0,stop:0,slow:0,atk:0,lag:0,beatT:0,foot:0,dieT:0,lampT:{},
    tr:{},tu:{},tc:{},td:{},S:{},surge:0,oil:0,hatch:0,quick:0,slip:0,bolts:0,buzz:0,dew:0,seeds:0,ward:0,stub:0,tally:{},
    id:Date.now(),pts:0,ptsB:0,chain:0,topChain:0,hits:0,said:0,look:1,prev:save.runs[0]?.pts||0,rank0:rank(save.st.pts),
    dir:'s',anim:'idle',animT:0,cheer:0,aside:0,still:0,ult:0,ults:0,sip:0,sparked:0,combo:{},procs:{},chants:[],gifts:[],boon:{},charge:0,gift:{},safe:0,clean:true,arts:RELIC.get(save.relic)?.gift||{},cnt:{},task:0,from:0,taskAt:0,glass:0,used:{},known:0,asked:{},room:null,arena:null,bless:null,vigil:0,ev:null,evAt:62,lastEv:'',hush:0,trAt:40,trSaid:0,gold:0,pal:null,nurse:0};
  if(from)for(const k of KEPT)if(k!=='map'&&k!=='hero'&&k!=='hp'&&from[k]!==undefined)G[k]=from[k];
  G.sites=plotSites();if(from){
    for(const p of G.drops){if(!ICON[p.k])p.k='light';Object.assign(p,free(p.x,p.y))}
    if(G.won&&!G.winShown)after(1.6,win);
    // a boss that was on the field when the page reloaded comes back
    if(from.bossUp&&G.bossN>0)G.bossN--}
  for(const w of G.weps)w.mods=settle(w.id,w.mods||{});Object.assign(G,free(G.x,G.y));stats();retrick(true);G.hp=from?.hp??G.max;hudSlots()}
// A hero's numbers: who they are, what they carry, what the workshop sold them, and who came along.
function stats(){const p=G.pas,h=HEROES[G.hero],u=save.up,g=G.gift=MOTT.get(save.mott)?.gift||{},n=k=>p[k]||0,q=k=>g[k]||0,z=k=>G.arts[k]||0,b=G.bless?.id;
  G.might=(1+n('wick')*.1)*(1+(u.might||0)*.06)*(1+q('might')+(h.might||0)+z('might'));G.rush=n('bellows')*.08+(h.cdr?1-h.cdr:0)+q('cdr')+z('cdr');G.area=1+n('lens')*.1+(h.area||0)+q('area')+z('area');G.spd=150*h.spd*(1+n('boots')*.08)*(1+(u.spd||0)*.03)*(1+q('spd')+z('spd'));
  G.armor=n('coat')+q('armor')+z('armor');G.regen=n('salve')*.3+(h.regen||0)+q('regen')+z('regen');G.learn=(h.xp||1)+q('learn')+z('learn');G.max=100+h.hp+n('heart')*20+(u.hp||0)*10+q('hp')+z('hp');G.mag=82*(1+n('lure')*.35+(h.mag||0)+q('mag')+z('mag'));G.twin=n('twin');G.greed=1+(u.greed||0)*.2+(h.coins||0)+q('greed')+z('greed');
  G.crit=n('whet')*.05+(h.crit||0)+q('crit')+z('crit');G.cruel=n('whet')*.1+z('critDamage');G.element=n('resin')*.12+q('element')+z('element');G.nails=n('nail');G.leech=n('leech')*.006+(h.leech||0)+q('leech')+z('leech');G.leap=n('chain')*.06;G.lucky=(h.luck||0)+q('luck')+z('luck');if(b==='flame')G.might*=1.35;if(b==='hare'){G.spd*=1.25;G.rush+=.15}if(b==='scales'){G.greed*=2;G.learn*=2}if(b==='moss')G.regen+=2.5}
// The tool itself, or the joined one it went into.
const held=id=>G.weps.find(w=>w.id===id)||G.weps.find(w=>WEAPONS[w.id].from?.includes(id)),rankOf=id=>Math.max(...(WEAPONS[id].from||[id]).map(forged));
const tier=w=>w.evo?3:w.lv>4?2:w.lv>2?1:0,tierOf=id=>{const w=held(id);return w?tier(w):0};
const MORE=5; // times an evolved tool can still be improved
// What makes a tool faster from outside is added up, never multiplied: charm, hero, Mott, relic, blessing, what is hammered in and what combinations give. The first 60% count in full, then half, and more than two and a quarter times as fast it never gets.
const hurried=r=>1+Math.min(1.25,r<=.6?r:.6+(r-.6)*.5);
// Size tapers off the same way: every bit still helps, but nothing grows until it covers the road. Whatever is a thing and not a blast grows by the root of it.
const broad=a=>a<=1.5?a:1.5+(a-1.5)*.4,bulk=s=>Math.sqrt(s.area);
// What combinations and tricks count as one blow. A tool that acts often hits less hard each time, so its own damage would say nothing about how strong it is.
const BLOW=[40,52,60,68,76,88],BLOW_EVO=125,BLOW_JOINED=190;
function wstat(w){const d=WEAPONS[w.id],s={dmg:0,cd:1,n:1,area:1,spd:0,pierce:0,dur:0,...d.base};
  const add=(u,plain)=>{let hasCd=false;for(const k in u){if(k==='cd'){s.cd*=1-u.cd;hasCd=true}else s[k]+=u[k]}if(plain&&!hasCd)s.cd*=.9}; // every level shaves a little waiting; the floor under (0.05s) stops it reaching nothing
  for(let i=0;i<w.lv-1;i++)if(d.ups[i])add(d.ups[i],true);if(w.evo)add(d.evo.add,true);
  const plain=s.dmg||1;s.dmg*=G.might*(1+.15*(w.plus||0))*(1+.05*rankOf(w.id));{const own=HEROES[G.hero].wep;if(w.id===own||d.from?.includes(own))s.n+=HEROES[G.hero].plus?.[own]||0}s.area*=G.area;
  const a=w.mods||{},b=G.boon[w.id]||{},m=k=>(a[k]||0)+(b[k]||0);
  s.dmg*=1+m('damage')+(d.el==='steel'?0:G.element)+m('element');s.cd/=hurried(G.rush+.03*(w.plus||0)+m('speed')+m('cooldown'));if(TWINS.includes(w.id))s.n+=G.twin+Math.min(TWIN_MOST,m('count'));s.pierce+=m('pierce')+G.nails;s.area*=1+m('blast');s.crit=Math.min(.75,d.crit+G.crit+m('crit'));s.cm=d.cm+G.cruel+m('critDamage');s.leech=G.leech+m('leech');s.chain=Math.min(.4,G.leap+m('chain'));
  if(s.cd<.05)s.cd=.05; // no tool ever fires faster than twenty times a second
  if(w.id==='ring')s.spd/=s.cd;if(w.id==='glow'&&G.oil>0){s.area*=1.35;s.dmg*=1.4}s.area=broad(s.area);if(w.id==='ring'&&G.hatch>0)s.n+=2;s.blow=(d.from?BLOW_JOINED:w.evo?BLOW_EVO:BLOW[w.lv-1]||BLOW[5])*s.dmg/plain;return s}

