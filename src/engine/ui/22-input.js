/* ---------- input ---------- */
function menuStep(dx,dy){const l=[...document.querySelectorAll('#menu button')],at=document.activeElement,i=l.indexOf(at);if(i<0){l[0]?.focus();return}const p=at.getBoundingClientRect(),gap=(a0,a1,b0,b1)=>Math.max(0,b0-a1,a0-b1);let to=null,m=1e9;
  for(const b of l){const q=b.getBoundingClientRect(),along=dx?dx*(q.left+q.width/2-p.left-p.width/2):dy*(q.top+q.height/2-p.top-p.height/2);if(b===at||along<6)continue;const off=dx?gap(p.top,p.bottom,q.top,q.bottom):gap(p.left,p.right,q.left,q.right),lean=dx?0:Math.abs(q.left-p.left)*.1;if(dx&&off>0)continue;const v=along+off*3+lean;if(v<m){m=v;to=b}}
  (to||l[(i+dx+dy+l.length)%l.length]).focus()}
addEventListener('keydown',e=>{
  // In a text field every key belongs to the text: W, A, S and D are letters there. Only Escape and Tab still leave it.
  if(e.target.matches?.('input:not([type=range]),textarea')){if(e.key==='Enter'&&e.target.id==='who')acts.name?.();if(e.key!=='Escape'&&e.key!=='Tab')return}
  if(mode==='play'){if(/^(Arrow|Space)/.test(e.code))e.preventDefault();keys[e.code]=true;if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat)pause();if(e.code==='KeyM'&&!e.repeat)$('#mute').click();if((e.code==='Space'||e.code==='KeyE')&&!e.repeat)ultimate();return}
  if(leaving){if(e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;e.preventDefault();if(!e.repeat)skipLeaving();return}
  if(e.repeat&&(e.key==='Enter'||e.key===' ')&&!$('#veil').hidden){e.preventDefault();return}
  if(!$('#arrive').hidden){if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)($('#arrive [data-next]')||$('#arrive')).click()}return}
  // In the main menu the arrows go to the button on that side, and round to the other end when there is none.
  if($('#veil').hidden&&mode==='title'){const d={ArrowDown:[0,1],KeyS:[0,1],ArrowUp:[0,-1],KeyW:[0,-1],ArrowRight:[1,0],KeyD:[1,0],ArrowLeft:[-1,0],KeyA:[-1,0]}[e.code];if(d&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();menuStep(...d)}return}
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
// The scene ends on the click, not on the touch before it: otherwise the same touch would press whatever comes up under the finger.
cv.addEventListener('click',()=>skipLeaving());
cv.addEventListener('pointerdown',e=>{if(leaving||mode!=='play'||stick.on)return;const at=stickAt(),touch=e.pointerType!=='mouse';if(touch&&at&&(e.clientX<cw/2)!==(at[0]<cw/2))return;stick.on=true;stick.id=e.pointerId;stick.touch=touch;[stick.x,stick.y]=touch?at||[e.clientX,e.clientY]:[cw/2,ch/2];stick.dx=stick.dy=0;try{cv.setPointerCapture(e.pointerId)}catch{}drag(e)});
$('#ult').addEventListener('pointerdown',e=>{e.preventDefault();ultimate()});$('#ult').addEventListener('click',e=>{if(!e.detail)ultimate();$('#ult').blur()});
function drag(e){if(!stick.on||e.pointerId!==stick.id)return;let x=e.clientX-stick.x,y=e.clientY-stick.y;const l=Math.hypot(x,y);if(l>46){x*=46/l;y*=46/l}stick.dx=x;stick.dy=y}
cv.addEventListener('pointermove',drag);for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{if(e.pointerId===stick.id)lift()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;lift();pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();saveNight()}});

