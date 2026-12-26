/* ---------- input ---------- */
addEventListener('keydown',e=>{
  // In a text field every key belongs to the text: W, A, S and D are letters there. Only Escape and Tab still leave it.
  if(e.target.matches?.('input:not([type=range]),textarea')){if(e.key==='Enter'&&e.target.id==='who')acts.name?.();if(e.key!=='Escape'&&e.key!=='Tab')return}
  if(mode==='play'){if(/^(Arrow|Space)/.test(e.code))e.preventDefault();keys[e.code]=true;if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat)pause();if(e.code==='KeyM'&&!e.repeat)$('#mute').click();if((e.code==='Space'||e.code==='KeyE')&&!e.repeat)ultimate();return}
  if(e.repeat&&(e.key==='Enter'||e.key===' ')&&!$('#veil').hidden){e.preventDefault();return}
  if(!$('#arrive').hidden){if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)($('#arrive [data-next]')||$('#arrive')).click()}return}
  if($('#veil').hidden&&mode==='title'){const d={ArrowDown:1,KeyS:1,ArrowUp:-1,KeyW:-1}[e.code];if(d){const b=[...document.querySelectorAll('#menu button')];e.preventDefault();const i=b.indexOf(document.activeElement);b[i<0?0:(i+d+b.length)%b.length]?.focus()}return}
  if($('#veil').hidden)return;
  // Page keys scroll what there is to read. So do the arrows, on a screen with nothing to choose from.
  if(e.target.type!=='range'){const s=scroller(),page={PageDown:.85,PageUp:-.85,Home:-99,End:99}[e.code],line={ArrowDown:90,ArrowUp:-90,KeyS:90,KeyW:-90}[e.code],long=s&&s.scrollHeight>s.clientHeight+8;if(long&&(page||line&&s.matches('.body')&&s.querySelectorAll('[data-a]:not(:disabled),input,summary').length<2)){e.preventDefault();s.scrollBy({top:page?page*s.clientHeight:line,behavior:e.repeat||calm?'auto':'smooth'});return}}
  if(e.repeat&&!/^Arrow/.test(e.code))return;
  if(mode==='pause'&&(e.code==='KeyP'||e.code==='Escape'&&!acts.back)){resume();return}
  if(e.code==='Escape'&&acts.back){acts.back();return}
  const n=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(n&&mode==='level'&&performance.now()>lockT){acts[n[1]-1]?.();return}
  if(e.target.type==='range'&&/^Arrow(Left|Right)$/.test(e.code))return;
  const d={ArrowDown:1,ArrowRight:1,KeyS:1,KeyD:1,ArrowUp:-1,ArrowLeft:-1,KeyW:-1,KeyA:-1,Tab:e.shiftKey?-1:1}[e.code];
  // Up and down go to the tile above or below, not to the next one in line.
  if(/^(Arrow(Up|Down)|Key[WS])$/.test(e.code)&&document.activeElement?.matches('.tile')){const at=document.activeElement.getBoundingClientRect(),next=[...document.querySelectorAll('#panel .tile')].map(t=>[t,t.getBoundingClientRect()]).filter(([,r])=>d>0?r.top>at.top+8:r.top<at.top-8).sort((p,q)=>d*(p[1].top-q[1].top)||Math.abs(p[1].left-at.left)-Math.abs(q[1].left-at.left))[0];if(next){e.preventDefault();next[0].focus();return}}
  if(d){const b=[...document.querySelectorAll('#panel [data-a]:not(:disabled),#panel input,#panel summary')].filter(e=>e.offsetParent);if(b.length<2&&e.code!=='Tab')return;e.preventDefault();b[(b.indexOf(document.activeElement)+d+b.length)%b.length]?.focus()}});
addEventListener('keyup',e=>{keys[e.code]=false});
const lift=()=>{stick.on=false;stick.dx=stick.dy=0};
// The stick floats to where you touch, or stays in a corner. A finger on the other half does nothing then.
const stickAt=()=>{const q=save.set.stick;return q==='float'?null:[q==='left'?104+INSET.l:cw-104-INSET.r,ch-112-INSET.b]};
const stickUI=()=>{document.body.dataset.stick=save.set.stick};
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||stick.on)return;const at=stickAt(),touch=e.pointerType!=='mouse';if(touch&&at&&(e.clientX<cw/2)!==(at[0]<cw/2))return;stick.on=true;stick.id=e.pointerId;stick.touch=touch;[stick.x,stick.y]=touch?at||[e.clientX,e.clientY]:[cw/2,ch/2];stick.dx=stick.dy=0;try{cv.setPointerCapture(e.pointerId)}catch{}drag(e)});
$('#ult').addEventListener('pointerdown',e=>{e.preventDefault();ultimate()});$('#ult').addEventListener('click',e=>{if(!e.detail)ultimate();$('#ult').blur()});
function drag(e){if(!stick.on||e.pointerId!==stick.id)return;let x=e.clientX-stick.x,y=e.clientY-stick.y;const l=Math.hypot(x,y);if(l>46){x*=46/l;y*=46/l}stick.dx=x;stick.dy=y}
cv.addEventListener('pointermove',drag);for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{if(e.pointerId===stick.id)lift()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;lift();pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();saveNight()}});

