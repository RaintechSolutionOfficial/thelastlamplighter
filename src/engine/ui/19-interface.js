/* ---------- interface ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
let shown={};function set(sel,v){if(shown[sel]!==v){shown[sel]=v;$(sel).textContent=v}}
function hud(){const up=G.wait>0&&G.owed>0;$('#xp').classList.toggle('full',up);$('#xp i').style.width=(up?100:Math.min(100,G.xp/need(G.lv)*100))+'%';set('#pts',N(G.pts));const mu=mult();set('#mul',mu>1?`×${mu}  ${say2('streak')} ${G.chain}`:G.chain>9?`${say2('Streak')} ${G.chain}`:'');$('#mul').dataset.m=mu;set('#clock',mmss(G.t));set('#lvl',say2('Level')+' '+G.lv);set('#kills',N(G.kills));set('#coins',N(G.coins));
  const h=Math.max(0,Math.ceil(G.hp)),m=Math.round(G.max);if(shown.hp!==h+'/'+m){shown.hp=h+'/'+m;$('#hpn').textContent=`${h} / ${m}`;$('#life').classList.toggle('low',G.hp<G.max*.25)}const l=Math.round(clamp(G.lag/G.max,0,1)*100),v=Math.round(clamp(G.hp/G.max,0,1)*200)/2;if(shown.bar!==v+'.'+l){shown.bar=v+'.'+l;$('#life .bar2 i').style.width=v+'%';$('#life .bar2 u').style.width=l+'%'}
  if(calm?clock-chartAt>.5:clock-chartAt>.12){chartAt=clock;chart()}
  hudGoal();const u=$('#ult'),q=Math.round(G.ult*100);if(shown.ult!==q){if(q>=100&&shown.ult<100&&!u.classList.contains('on'))sfx('ready');shown.ult=q;u.classList.toggle('on',G.ult>=1);u.style.setProperty('--u',q+'%')}
  const b=G.boss;if(shown.boss!==(b?b.kind:0)){shown.boss=b?b.kind:0;$('#boss').hidden=!b;if(b){$('#boss b').textContent=bossName(b.kind);$('#boss img').src=faceOf(b.kind);$('#boss').className=b.mini?'mini':'';shown.bt=''}}if(b){const t=G.king?.ward?`${G.king.ward.id}${G.king.ward.left}${Math.ceil(G.king.ward.t)}`:b.open>0?'open':'';if(shown.bt!==t){shown.bt=t;const w=G.king?.ward,W=w&&WARDS[w.id];$('#boss').classList.toggle('ward',!!w);$('#boss').classList.toggle('open',b.open>0);$('#boss b').textContent=w?say2(W.name[0].toUpperCase()+W.name.slice(1))+`: ${w.left}  ·  ${Math.ceil(w.t)}`:bossName(b.kind)}const w=Math.max(0,Math.round(b.hp/b.max*200)/2);if(shown.bhp!==w){shown.bhp=w;$('#boss i').style.width=w+'%'}}}
// What does not change during a night: the face, the place, and the picture on the ultimate button.
function hudFace(){$('#mug').src=FACE[G.hero];$('#mug').style.setProperty('--g',HEROES[G.hero].col);$('#place').textContent=PLACES[G.map].name;$('#ult b').style.backgroundImage=`url(${ICO[HEROES[G.hero].wep+'*']})`;$('#ult').setAttribute('aria-label',`Ultimate: ${HEROES[G.hero].ultimate.name}`);stickUI();translate($('#hud'))}
const mark2=(ic,t,m,txt)=>`<span class="buff" title="${txt}"><img src="${ICS[ic]}" alt="${txt}"><i style="height:${Math.round(t/m*100)}%"></i></span>`;
function hudGoal(){const gate=gateNow();const q=taskList().map(({t,is,n})=>`<span class="${is}"${is==='now'?' id="task"':''}>${is==='done'?'✓ ':''}${say2(t.text)}${is==='now'?` <b>${n}/${t.goal}</b>`:''}</span>${is==='now'?`<small>${say2(taskHow(G.map,t))}</small>`:''}`).join(''),todo=`<b class="${G.task>2?'all':''}">${say2(G.task>2?'All tasks done':'To do')} <i>${Math.min(3,G.task)}/3</i></b>${q}${G.task>2&&HIDDEN()?`<span class="hunt">${say2('Find the hidden place')}</span>`:''}${gate?`<span class="gate">${gate.only?'Opens':'Helps open'} ${PLACES[gate.k].name} <b>${mmss(Math.min(G.t,gate.goal))}/${mmss(gate.goal)}</b></span>`:''}`;if(shown.todo!==todo){shown.todo=todo;$('#todo').innerHTML=todo}set('#near',nearby);set('#glass',G.glass?`${G.glass}`:'');$('#glass').hidden=!G.glass;
  const l=[];if(G.bless){const b=BLESSINGS[G.bless.id];l.push(mark2(b.icon,G.bless.t,G.bless.m,b.name))}if(G.moonlit>0)l.push(mark2('moon',G.moonlit,EVENTS.moon.secs,EVENTS.moon.name));if(G.hush>0)l.push(mark2('snuff',G.hush,EVENTS.hush.secs,EVENTS.hush.name));if(G.snuff>0)l.push(mark2('snuff',G.snuff,5,'Your light is low'));if(G.hold>0)l.push(mark2('coat',G.hold,1.3,'Held'));if(G.surge>0)l.push('');const h=l.join('');if(shown.buffs!==h){shown.buffs=h;$('#buffs').innerHTML=h}}
function hudSlots(hot){if(crate1?.quiet)return;const s=(id,n,evo,rdy,mods)=>`<span class="slot${evo?' evo':rdy?' rdy':''}${id===hot?' new':''}" style="--g:${grade(n,evo)}"><img src="${ICS[evo?id+'*':id]}" alt=""><b>${evo?evo>1?'+'+(evo-1):'':n}</b>${mods?'<u></u>':''}</span>`,none=n=>'<span class="slot none"></span>'.repeat(Math.max(0,n));
  const p=Object.keys(G.pas);$('#slots').innerHTML='<div>'+G.weps.map(w=>s(w.id,w.lv,w.evo?1+(w.plus||0):0,canEvolve(w),Object.keys(w.mods||{}).length)).join('')+none(MAXW-G.weps.length)+'</div><div>'+p.map(k=>s(k,G.pas[k])).join('')+none(MAXP-p.length)+'</div>';const n=Object.keys(G.tr).length+Object.keys(G.combo||{}).length;if(n)$('#slots').innerHTML+=`<span class="tn">${n} combination${n>1?'s':''}</span>`}
let toastT;function toast(s,big){const e=$('#toast');e.textContent=say2(s);e.classList.remove('on');e.classList.toggle('big',!!big);e.classList.toggle('long',s.length>20);void e.offsetWidth;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200)}
let acts={},lockT=0;
// A dialog is three pieces: a heading with its tabs, a middle that scrolls, and the buttons. Only the middle ever moves.
// `spots` remembers how far each screen was scrolled, so that coming back, or changing something on it, does not lose your place.
let dialog='',spots={};const scroller=()=>$('#panel.gal .sheet')&&getComputedStyle($('#panel .sheet')).overflowY!=='visible'?$('#panel .sheet'):$('#panel>.body');
function panel(html,a,name){const e=$('#panel'),was=$('#panel>.body');if(dialog&&was)spots[dialog]=was.scrollTop;acts=a;e.innerHTML=html;translate(e);e.setAttribute('aria-label',name);e.className=(/class="(gallery|opts two|cols|sets)/.test(html)?'wide':'')+(html.includes('class="gallery"')?' gal':'');
  const make=t=>document.createElement(t),top=make('header'),mid=make('div'),end=make('footer');mid.className='body';while(e.firstElementChild?.matches(top.firstChild?'.tabs':'h2,.head,.tabs'))top.append(e.firstElementChild);if(e.lastElementChild?.matches('.row'))end.append(e.lastElementChild);mid.append(...e.childNodes);e.append(...[top,mid,end].filter(p=>p.firstElementChild||p===mid));
  $('#veil').hidden=false;document.body.classList.add('dialog');shownAt=-9;dialog=name+'|'+[...top.querySelectorAll('[aria-pressed=true]')].map(b=>b.dataset.a).join();mid.scrollTop=mode==='level'||mode==='chest'?0:spots[dialog]||0;for(const t of top.querySelectorAll('.tabs')){const on=t.querySelector('[aria-pressed=true]');if(on&&t.scrollWidth>t.clientWidth)t.scrollLeft=on.offsetLeft-t.offsetLeft-(t.clientWidth-on.offsetWidth)/2}
  edges();stick.on=false;lockT=performance.now()+280;($('#panel [data-a]:not(:disabled)'))?.focus({preventScroll:true})}
const closePanel=()=>{if(crate1){crate1=null;if(G)hudSlots()}stage=null;$('#veil').hidden=true;document.body.classList.remove('dialog');dialog='';spots={};acts={};shown={};document.activeElement?.blur()};
$('#panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&performance.now()>lockT)acts[b.dataset.a]?.()});
// Shows whether there is more above or below, but only touches the page when that changes.
function edges(){for(const s of document.querySelectorAll('#panel>.body,#panel .tiles,#panel .sheet')){const y=s.scrollHeight-s.clientHeight,x=s.scrollWidth-s.clientWidth;s.classList.toggle('more',s.scrollTop<y-6||s.scrollLeft<x-6);s.classList.toggle('past',s.scrollTop>4)}for(const t of document.querySelectorAll('#panel .tabs'))t.classList.toggle('more',t.scrollLeft<t.scrollWidth-t.clientWidth-6)}
let edging=0;const edgeSoon=()=>{if(!edging)edging=requestAnimationFrame(()=>{edging=0;edges()})};
$('#veil').addEventListener('scroll',()=>{scrolledAt=performance.now();edgeSoon()},{capture:true,passive:true});
$('#veil').addEventListener('toggle',edgeSoon,true);addEventListener('resize',edgeSoon);
// The wheel works wherever the pointer is, beside the dialog and over its heading as well, and turns a sideways row sideways.
$('#veil').addEventListener('wheel',e=>{if(e.ctrlKey)return;const t=e.target.closest?.('.tiles,.tabs');if(t&&t.scrollWidth>t.clientWidth+4&&t.scrollHeight<=t.clientHeight+4){if(!e.deltaX)t.scrollLeft+=e.deltaY}else if(!e.target.closest?.('.body')||e.target.closest('.tiles')&&t.scrollHeight<=t.clientHeight+4)scroller()?.scrollBy(0,e.deltaMode?e.deltaY*30:e.deltaY)},{passive:true});
const resume=()=>{audioOn();for(const k in keys)keys[k]=false;closePanel();mode='play'};

// Each level has its own colour, so you can see a tool climbing towards its evolution.
const GRADE=['#b7cfca','#8fe0a0','#6fc8f0','#c3a0ff','#ffb45c','#ff7a6e','#ffdf94'];
const grade=(l,evo)=>GRADE[evo?6:clamp(l,1,6)-1];
const pips=(l,max,evo)=>`<i class="pips" aria-hidden="true">${Array.from({length:max},(_,i)=>`<u${i<l?` style="background:${evo?GRADE[6]:GRADE[i]}"`:''}></u>`).join('')}</i>`;
const canEvolve=w=>w.lv>=6&&!w.evo&&!!G.pas[WEAPONS[w.id].evo.need];
// A rarity, by its weight. Luck and time make the rare ones likelier.
function rollRarity(luck=0){let s=0;const w=RARITIES.map((r,i)=>{const v=RARITY[r].weight*(1+luck*i*.8);s+=v;return v});s*=Math.random();for(let i=0;i<w.length;i++)if((s-=w[i])<0)return RARITIES[i];return'common'}
const luckNow=()=>(G.lucky||0)+Math.min(.5,G.t/1200);
// A modification for one of the tools in hand.
const roomFor=(w,m)=>m!=='count'?9:TWIN_MOST-(w.mods?.count||0); // how much of it still goes in
function modCard(r=rollRarity(luckNow()),w=pick(G.weps)){if(!w)return null;const m=pick(MOD_IDS.filter(m=>fits(w.id,m)&&roomFor(w,m)>0)),v=Math.min(modValue(m,r),roomFor(w,m)),d=WEAPONS[w.id],q=RARITY[r];return{t:'m',id:w.id,mod:m,v,rar:r,ic:w.id+(w.evo?'*':''),name:`${MODS[m].name} ${(w.evo?d.evo.name:d.name).toLowerCase()}`,desc:MODS[m].text(v)[0].toUpperCase()+MODS[m].text(v).slice(1)+' for this tool',tag:q.name,g:q.col,wt:1.5}}
// The best combination a card would start.
function starts2(c){if(c.t!=='w'&&c.t!=='p')return null;const have=G.weps.find(w=>w.id===c.id),tools=G.weps.map(w=>({id:w.id,lv:w.lv+(w===have&&!w.evo?1:0),evo:!!w.evo})),charms={...G.pas};if(c.t==='w'&&!have)tools.push({id:c.id,lv:first(c.id),evo:false});if(c.t==='p')charms[c.id]=(charms[c.id]||0)+1;
  const l=activeCombos(kitOf(G.hero,tools,charms)).filter(q=>!G.combo[q.id]&&q.tier!=='fitting');return l.length?[l[0],l.length]:null}
const grows=id=>G.weps.filter(w=>!w.evo&&WEAPONS[w.id].evo.need===id); // the tools in hand that a charm would evolve
// "Ember at level 6 + Long wick = Comet", saying what you already have.
function mix(id){const d=WEAPONS[id],n=d.evo.need,w=G?.weps.find(w=>w.id===id),l=w?.lv||0,p=G?.pas[n];
  if(d.from)return joinText(id);return`<small class="mix"><img src="${ICS[id]}" alt=""><span class="${l>5?'ok':''}">${d.name} at level six${G?l>5?' (done)':l?` (now ${l})`:'':''}</span><i>+</i><img src="${ICS[n]}" alt=""><span class="${p?'ok':''}">${PASSIVES[n].name}${p?' (carried)':''}</span><i>=</i><b>${d.evo.name}</b></small>`}
const listed=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]||'';
// Seconds as they are said: whole ones from ten up, otherwise to the tenth.
// How long a round really takes: some tools add a breath or a turn of their own to the wait.
const lasts=(id,s,lv)=>id==='hand'?s.cd/s.spd:id==='pipe'?s.cd+.28*(lv>2?7:5):id==='threshing'?3:s.cd;
const secs=s=>`${s<9.95?+s.toFixed(1):Math.round(s)}s`;
const powers=(id,l)=>[3,5].filter(n=>l>=n).map(n=>WEAPONS[id].perks[n]).join('. ');
const upText=(id,u)=>{const t=Object.entries(u).map(([k,v])=>({dmg:`+${v} damage`,n:`+${v} ${WEAPONS[id].unit}`,cd:`${Math.round(v*100)}% faster`,area:`+${Math.round(v*100)}% area`,spd:id==='ring'||id==='kite'?'circles faster':'turns faster',pierce:id==='coil'?`leaps to ${v} more`:`passes through ${v} more`,dur:`lasts ${v}s longer`}[k])).join(', ');return (t?t+', ':'')+('cd' in u?'':'10% faster')}
const MAXW=5,MAXP=5;
// There are three times as many tools as there used to be, so what you do not have shares one weight between them, and what goes with your own tools comes up more often.
const mates=id=>joinsOf(id).filter(f=>G.weps.some(w=>w.id===WEAPONS[f].from.find(k=>k!==id)));
function newWeight(id,n){return(G.weps.length>2?.55:.8)*Math.min(1,11/n)*(mates(id).length?3.5:1)*(G.weps.some(w=>WEAPONS[w.id].el===WEAPONS[id].el)?1.5:1)}
function pool(){const o=[],n=WEAPON_IDS.filter(id=>!held(id)).length;for(const id of[...WEAPON_IDS,...FUSION_IDS]){const w=G.weps.find(w=>w.id===id),d=WEAPONS[id];if(!w&&(d.from||held(id)))continue;
    if(w?.evo){if((w.plus||0)<MORE)o.push({t:'w',id,ic:id+'*',name:d.evo.name,tag:'+'+((w.plus||0)+1),desc:'+15% damage, 3% faster',wt:1.2,g:GRADE[6],pip:pips((w.plus||0)+1,MORE,1)})}
    else if(w?w.lv<6:G.weps.length<MAXW){const l=w?w.lv+1:first(id);o.push({t:'w',id,ic:id,name:d.name,tag:w?l>5?'Top level':'Level '+l:'New',desc:w?upText(id,d.ups[w.lv-1]):d.desc,perk:w&&d.perks[l],wt:w?1.7:newWeight(id,n),g:grade(l),pip:pips(l,6),mix:mix(id)+mates(id).slice(0,2).map(joinText).join('')})}}
  for(const id in PASSIVES){const l=G.pas[id]||0,d=PASSIVES[id];if(l?l<d.max:Object.keys(G.pas).length<MAXP){const l1=grows(id);const two=id==='twin'?G.weps.filter(w=>TWINS.includes(w.id)):0;o.push({t:'p',id,ic:id,name:d.name,tag:l?'Level '+(l+1):'New',desc:two?two.length?`One more each time from ${listed(two.map(w=>(w.evo?WEAPONS[w.id].evo:WEAPONS[w.id]).name))}`:'One more each time from tools that throw. You carry none yet':d.desc,wt:(l?1.5:.7)*(l1.length&&!l?2.4:1)*(two&&!two.length?.3:1),g:grade(l+1),pip:pips(l+1,d.max),mix:l1.slice(0,2).map(w=>mix(w.id)).join('')})}}
  if(G.lv>3&&G.weps.length)o.push(modCard());
  for(const c of o){c.done=completes(c);c.new=starts2(c);if(c.done.length)c.wt*=1.3}
  return o}
function draw(n){const o=pool(),r=[];while(r.length<n&&o.length){let s=o.reduce((a,c)=>a+c.wt,0)*Math.random(),i=0;while(i<o.length-1&&(s-=o[i].wt)>0)i++;r.push(o.splice(i,1)[0])}return r}
function grant(c){if(c.t==='w'){const w=G.weps.find(w=>w.id===c.id);w?w.evo?w.plus=(w.plus||0)+1:w.lv++:G.weps.push({id:c.id,lv:first(c.id),cd:.2,mods:{}})}
  if(c.t==='m'){const w=G.weps.find(w=>w.id===c.id);if(w)w.mods=addMods(w.mods||{},{[c.mod]:c.v})}
  if(c.t==='p'){G.pas[c.id]=(G.pas[c.id]||0)+1;const m=G.max;stats();if(G.max>m)G.hp+=G.max-m}
  if(c.t==='e'){G.weps.find(w=>w.id===c.id).evo=true;save.st.evos[c.id]=1;tell({t:'evolve',id:c.id});for(let i=badges.length;i--;)if(badges[i].sub==='Ready to evolve'&&badges[i].ic===ICO[c.id])badges.splice(i,1)}if(c.t==='h')mend((c.n||40)*(HEROES[G.hero].heal||1));if(c.t==='c')G.coins+=c.n||25;if(c.t==='g')G.glass+=c.n;if(c.t==='l'){const w=G.weps.find(w=>w.id===c.id);w.lv=Math.min(6,w.lv+c.n)}if(c.t==='a')for(const w of G.weps)if(!w.evo)w.lv=Math.min(6,w.lv+1);if(c.t==='r')takeRelic(c);if(c.t==='f')fuse(c.id);retrick();for(const f of joinable(G.weps))if(G.asked[f]===undefined){G.asked[f]=0;badge(f+'*',WEAPONS[f].name,'Two tools can be joined',0,`Your next level offers to make it out of ${WEAPONS[f].from.map(k=>WEAPONS[k].name).join(' and ')}`)}for(const w of G.weps)if(!w.rdy&&canEvolve(w)){w.rdy=1;badge(w.id,WEAPONS[w.id].name+' is ready','Ready to evolve',0,`The next chest turns it into ${WEAPONS[w.id].evo.name}`)}hudSlots('wpemf'.includes(c.t)?c.id:0)}
const about=c=>{const more=`${c.perk?`<small class="perk">New power: ${c.perk}</small>`:''}${c.done?.length?`<small class="tk">Completes ${c.done.slice(0,2).map(t=>t.name).join(' and ')}${c.done.length>2?`, and ${c.done.length-2} more`:''}</small>`:''}${c.new?`<small class="tk">Starts ${c.new[0].name}: ${c.new[0].text}${c.new[1]>1?` (and ${c.new[1]-1} more)`:''}</small>`:''}${c.ends?.length?`<small>Ends ${c.ends.map(t=>t.name).join(', ')}</small>`:''}${c.mix||''}`;return`<span><b>${c.name}</b>${c.desc}</span><em>${c.tag}${c.pip||''}</em>${more&&`<span class="extra">${more}</span>`}`};
const tint=c=>c.g?` style="--g:${c.g}"`:'';
const card=(c,i)=>`<button data-a="${i}"${tint(c)}><img src="${ICO[c.ic]}" alt="">${about(c)}</button>`;
const item=c=>`<div class="item${c.evo?' evo':''}"${tint(c)}><img src="${ICO[c.ic]}" alt="">${about(c)}</div>`;
// Two tools that can be joined are offered at the next level, and now and then after that. The player decides.
function joinNow(keep){const l=joinable(G.weps);if(!l.length)return null;const f=l.includes(keep)?keep:l.find(f=>!G.asked[f])||(Math.random()<.4?pick(l):0);if(!f)return null;G.asked[f]=1;return joinCard(f)}
function levelUp(again,keep){mode='level';const f=joinNow(keep);let o=draw(f?2:3);if(f)o.unshift(f);if(!o.length)o=[{t:'h',ic:'light',name:'Small lantern',desc:'Heal 40 health',tag:''},{t:'c',ic:'coin',name:'Purse',desc:'25 coins',tag:''}];
  const a={};o.forEach((c,i)=>a[i]=()=>{grant(c);G.owed--;resume();if(G.owed>0)levelUp()});a.roll=()=>{G.rolls--;levelUp(true,f?.id)};
  panel(`<h2 class="up">Level <i>${G.lv-G.owed+1}</i></h2><div class="opts">${o.map(card).join('')}</div><div class="row"><button data-a="roll" ${G.rolls>0?'':'disabled'}>Reroll (${G.rolls} left)</button><small class="keys">Press 1, 2 or 3 to choose</small></div>`,a,'Choose an upgrade')}
