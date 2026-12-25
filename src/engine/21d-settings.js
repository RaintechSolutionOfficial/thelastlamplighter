/* ---------- settings ---------- */
// What a setting does the moment it is changed. Everything else reads save.set when it needs it.
const ON_SET={
  master:()=>{if(master)master.gain.value=volume();muteUI()},mute:()=>{if(master)master.gain.value=volume();muteUI()},music:()=>{if(musBus)musBus.gain.value=save.set.music/100},effects:()=>{if(fxBus)fxBus.gain.value=2.3*save.set.effects/80},ambient:()=>airVolume(),
  pixels:()=>resize(),scale:()=>{document.documentElement.style.setProperty('--ui',save.set.scale/100);resize()},calm:()=>{calm=still||save.set.calm;document.body.classList.toggle('still',calm)},flash:()=>document.body.classList.toggle('soft',save.set.flash),colours:()=>{document.body.dataset.colours=save.set.colours;recolour()},language:()=>{document.documentElement.lang=save.set.language==='tl'?'fil':'en';translate(document.body);titleUI()},battery:()=>{},
  stick:()=>stickUI(),fullscreen:()=>{const on=!!document.fullscreenElement;if(save.set.fullscreen&&!on)document.documentElement.requestFullscreen?.().catch(()=>{save.set.fullscreen=false;store();if($('#panel [data-set=fullscreen]'))settings('graphics',setBack)});if(!save.set.fullscreen&&on)document.exitFullscreen?.().catch(()=>{})}
};
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;if(save.set.fullscreen!==on){save.set.fullscreen=on;store();const e=$('#panel [data-set=fullscreen]');if(e)e.setAttribute('aria-checked',on)}resize()});
const setTo=(id,v)=>{save.set[id]=allowed(settingOf(id),v);store();ON_SET[id]?.()};
// A page may only fill the screen after a click or a key.
for(const t of['click','keydown'])addEventListener(t,()=>{if(save.set.fullscreen&&!document.fullscreenElement)ON_SET.fullscreen()},{once:true});
let setBack=null;
function settings(tab='audio',back=leave){setBack=back;const a={back,...Object.fromEntries(Object.keys(SETTINGS).map(k=>[k,()=>settings(k,back)]))},G0=SETTINGS[tab];
  a.reset=()=>{for(const[k,s]of Object.entries(G0.items))if(k!=='fullscreen')setTo(k,s.def);settings(tab,back)};
  a.gsign=async()=>{if(await signInGoogle()){settings(tab,back);dial()}else{const n=$('#accNote');if(n)n.textContent='Sign-in did not work. Try again in a moment.'}};
  a.gout=async()=>{await signOutGoogle();net.db=null;net.uid=null;net.sub=false;net.rows=[];net.state='off';settings(tab,back);dial()};
  a.glead=()=>scores('all',()=>settings(tab,back));
  const row=([k,s])=>{const v=k==='fullscreen'?!!document.fullscreenElement:save.set[k],id='set-'+k;let ctl='';if(s.k==='slider')ctl=`<input type="range" id="${id}" data-set="${k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}"><output>${v}%</output>`;if(s.k==='toggle')ctl=`<button role="switch" id="${id}" data-a="t-${k}" data-set="${k}" class="switch" aria-checked="${v}" aria-label="${s.name}"><i></i></button>`;if(s.k==='choice')ctl=`<div class="seg" role="group" aria-label="${s.name}">${s.of.map(([q,n])=>`<button data-a="c-${k}-${q}" aria-pressed="${q===v}">${n}</button>`).join('')}</div>`;
    if(s.k==='toggle')a['t-'+k]=()=>{setTo(k,k==='fullscreen'?!document.fullscreenElement:!save.set[k]);$('#'+id)?.setAttribute('aria-checked',save.set[k]);sfx('ui')};if(s.k==='choice')for(const[q]of s.of)a[`c-${k}-${q}`]=()=>{setTo(k,q);settings(tab,back);$(`#panel [data-a="c-${k}-${q}"]`)?.focus({preventScroll:true})};
    return`<div class="set"><label for="${id}"><b>${s.name}</b>${s.note?`<small>${s.note}</small>`:''}</label><span class="${s.k}">${ctl}</span></div>`};
  swap(`<div class="head"><h2>Settings</h2></div>${tabs(Object.entries(SETTINGS).map(([k,g])=>[k,g.name]),tab)}<div class="sets">${Object.entries(G0.items).map(row).join('')}</div>${cloudConfigured()||cloudUser()?`<div class="set"><label><b>Account</b><small id="accNote">${cloudUser()?`Signed in as ${esc(cloudUser().name||cloudUser().email)}. Your save is kept in the cloud.`:'Sign in to keep your save in the cloud and join the shared board.'}</small></label><span>${cloudUser()?'<button data-a="glead">Leaderboard</button><button data-a="gout">Sign out</button>':'<button class="go" data-a="gsign">Sign in with Google</button>'}</span></div>`:''}${tab==='play'?'<small class="keys">Move with WASD or the arrows. Space or E uses the ultimate. P pauses, M mutes.</small>':''}<div class="row"><button class="go" data-a="back">Done</button><button data-a="reset">Put these back</button></div>`,a,'Settings',tab)}
$('#panel').addEventListener('input',e=>{const k=e.target.dataset?.set;if(!k||e.target.type!=='range')return;setTo(k,+e.target.value);if(e.target.nextElementSibling)e.target.nextElementSibling.textContent=save.set[k]+'%';if(k==='effects'||k==='master')sfx('gem',.12)});
// Colours that mean something change together: danger, health, rarity.
const PALETTES={normal:{danger:'#ff6258',good:'#8fe0a0'},redgreen:{danger:'#ffb000',good:'#648fff'},blueyellow:{danger:'#ff4a5c',good:'#40e0c0'}};
const tone=k=>(PALETTES[save.set.colours]||PALETTES.normal)[k];
const RARE0=Object.fromEntries(RARITIES.map(r=>[r,RARITY[r].col])),RARE_SAFE={common:'#c8d0d0',uncommon:'#7fd0ff',rare:'#3f7fff',epic:'#b05cff',legendary:'#ffb000',mythic:'#ff5cb8'};
function recolour(){const p=PALETTES[save.set.colours]||PALETTES.normal,s=document.documentElement.style;s.setProperty('--danger',p.danger);s.setProperty('--good',p.good);for(const r of RARITIES)RARITY[r].col=(save.set.colours==='normal'?RARE0:RARE_SAFE)[r]}
function applyAll(){for(const k in ON_SET)if(k!=='fullscreen'&&k!=='language')ON_SET[k]();if(save.set.language!=='en')ON_SET.language()}
