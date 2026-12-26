// Checks how the game sits on a phone or tablet, run inside the page after ui and checks-new: await checkPhones(). `phoneScreens` opens each screen by name, for pictures.
window.phoneScreens={
  quiet(){stickUI();for(const s of['#toast','#badge','#shout','#intro','#say'])$(s).classList.remove('on')},
  menu(){this.quiet();save.due=[];closePanel();$('#arrive').hidden=true;home()},
  // a night with everything on the screen at once: five weapons, five charms, a task, a boss, words
  night(){this.quiet();closePanel();quietNight();$('#title').hidden=true;$('#hud').hidden=false;document.body.classList.add('out');G.t=431;G.lv=38;G.xp=30;G.kills=12874;G.coins=1346;G.pts=1248600;G.chain=412;G.chainT=9;G.hp=64;G.lag=70;G.ult=1;G.glass=9;
    G.weps=['ember','globe','vane','spark','puck'].map((id,i)=>({id,lv:6-i,cd:9,mods:{}}));for(const k of Object.keys(PASSIVES).slice(0,5))G.pas[k]=2;stats();
    const b=foe('king',G.x+90,G.y-130);b.boss=1;b.rise=0;b.hp=b.max*.7;G.boss=b;for(let i=0;i<14;i++)foe(['moth','mud','bat','rat'][i%4],G.x+Math.cos(i*1.3)*(130+i*9),G.y+Math.sin(i*1.3)*(150+i*14)).rise=0;G.combo={a:1,b:1,c:1};hudFace();hudSlots();hud();mode='hold';render();
    const w=(s,t)=>{const e=$(s);if(e){e.hidden=false;e.textContent=t}};w('#task','Light 3 lamps before dawn 1/3');w('#glass','9');w('#near','The circle is cold. It wants 5 pieces of lamp glass, and you have 3');w('#say','The reeds are listening tonight, little light');$('#say').classList.add('on')},
  level(){this.night();G.owed=1;levelUp()},
  pause(){this.night();mode='play';pause()},chest(){this.night();openChest();chestStep(9)},won(){this.night();win()},
  // news with the longest name a medal has
  news(){const e=$('#badge'),name=MEDALS.map(m=>m.name).sort((a,b)=>b.length-a.length)[0];e.innerHTML=`<img src="${ICO.coin}" alt=""><span><small>Medal earned, 120 coins</small><b>${name}</b></span>`;e.classList.remove('tr');e.classList.add('on')},
  words(){this.night();const e=$('#toast');e.textContent='The causeway floods';e.classList.add('on');this.news()},
  entrance(){this.night();shout('Cinder Volley');intro('king');this.news()},
  // the walking circle on the right, the ultimate button on the left
  lefty(){this.words();document.body.dataset.stick='right'},
  lefty2(){this.night();document.body.dataset.stick='right'},
  results(){this.night();G.by={ember:9000,globe:4200,vane:2100};const a=arrive;arrive=f=>f?.();try{finish()}finally{arrive=a}},
  signin(){this.menu();accountModal?.(()=>home(),()=>home())},
  heroes(){this.menu();heroes('wren')},weapons(){this.menu();tools('ember')},maps(){this.menu();atlas()},settings(){this.menu();settings('play')},scores(){this.menu();scores()},medals(){this.menu();medals()},tonight(){this.menu();ready1()},
  motts(){this.menu();motts(MOTTS[0].id)},tricks(){this.menu();book('tricks')},story(){this.menu();book('story')},world(){this.menu();codex()},relics(){this.menu();relics()},found(){this.menu();save.due=['!bram'];arrive(home)},mott(){this.menu();save.due=['?'+MOTTS[0].id];arrive(home)}
};

// What is wrong with the screen as it stands: things over the edge, things on top of each other, buttons too small for a thumb, words cut off or too small to read.
window.phoneFaults=(safe={top:0,right:0,bottom:0,left:0})=>{const out=[],W=innerWidth,H=innerHeight,vis=e=>{const s=getComputedStyle(e);return e.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})!==false&&s.visibility!=='hidden'},name=e=>(e.id?'#'+e.id:e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:e.tagName.toLowerCase())+(e.textContent.trim()?` "${e.textContent.trim().replace(/\s+/g,' ').slice(0,26)}"`:''),rect=e=>{const r=e.getBoundingClientRect(),z=e.currentCSSZoom&&!CSS.supports('zoom','1')?e.currentCSSZoom:1;return{l:r.left*z,t:r.top*z,r:r.right*z,b:r.bottom*z,w:r.width*z,h:r.height*z}};
  const met=!$('#arrive').hidden,open=!met&&!$('#veil').hidden,home1=!met&&!$('#title').hidden&&!open,play=!$('#hud').hidden&&!open&&!met,roots=open?['#panel']:met?['#arrive']:home1?['#title']:['#toast.on','#badge.on','#shout.on','#intro.on b','#intro.on span','#life','#slots','#goal','#mid','#right .n','#right .btns','#chart','#place','#boss','#ult','#near','#say'];
  // a line of words can be as wide as the screen: only where the words are counts
  const words=e=>{if(e.children.length||!e.textContent.trim())return rect(e);const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
  const scrolls=e=>{for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/(auto|scroll)/.test(s.overflowX+s.overflowY)&&(p.scrollHeight>p.clientHeight+1||p.scrollWidth>p.clientWidth+1))return p}return null};
  if(document.documentElement.scrollWidth>W+1)out.push(`page is ${document.documentElement.scrollWidth} wide in ${W}`);
  for(const s of roots)for(const top of document.querySelectorAll(s)){if(!vis(top))continue;if(top.scrollWidth>top.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(top).overflowX))out.push(`wider than the screen: ${name(top)} ${top.scrollWidth} in ${top.clientWidth}`);for(const e of[top,...top.querySelectorAll('button,input,summary,b,small,p,h1,h2,h3,span,img,canvas')]){if(!vis(e))continue;const r=rect(e);if(!r.w||!r.h)continue;const inner=scrolls(e);
      if(!inner&&!/^(title|arrive)$/.test(e.id)&&(r.l<safe.left-1||r.r>W-safe.right+1||r.t<safe.top-1||r.b>H-safe.bottom+1))out.push(`over the edge: ${name(e)} ${Math.round(r.l)},${Math.round(r.t)} to ${Math.round(r.r)},${Math.round(r.b)}`);
      if(e.matches('button,input:not([type=range]),summary')&&Math.min(r.w,r.h)<(e.matches('.switch')?34:40))out.push(`small to tap: ${name(e)} ${Math.round(r.w)}x${Math.round(r.h)}`);
      if(!e.children.length&&e.textContent.trim()){const f=parseFloat(getComputedStyle(e).fontSize);if(f<15)out.push(`small words: ${name(e)} ${f}px`);if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='hidden'&&e.clientWidth)out.push(`cut off: ${name(e)}`)}}}
  if(play){const l=roots.flatMap(s=>[...document.querySelectorAll(s)]).filter(e=>vis(e)&&rect(e).w&&(e.textContent.trim()||e.querySelector('img,button')||e.matches('canvas,button'))).map(e=>[e,words(e)]);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const[a,p]=l[i],[b,q]=l[j];if(a.contains(b)||b.contains(a))continue;const w=Math.min(p.r,q.r)-Math.max(p.l,q.l),h=Math.min(p.b,q.b)-Math.max(p.t,q.t);if(w>2&&h>2)out.push(`on top of each other: ${name(a)} and ${name(b)} by ${Math.round(w)}x${Math.round(h)}`)}
    const m={l:W/2-30,r:W/2+30,t:H/2-40,b:H/2+30};for(const[e,p]of l)if(Math.min(p.r,m.r)-Math.max(p.l,m.l)>2&&Math.min(p.b,m.b)-Math.max(p.t,m.t)>2)out.push(`over the hero: ${name(e)}`)}
  return[...new Set(out)]};

// Every screen at the size the page has now. `safe` is how far the notch and the bar at the foot reach in.
window.checkPhones=async safe=>{const out=[];save.set.mute=true;const was=calm,side=save.set.stick,still=document.body.classList.contains('still');calm=true;document.body.classList.add('still');
  for(const k of Object.keys(phoneScreens))if(!/^(quiet|news)$/.test(k)){let bad;try{phoneScreens[k]();await new Promise(r=>setTimeout(r,120));bad=phoneFaults(safe)}catch(e){bad=[e.message]}out.push([bad.length?'BAD':'ok',`${k} fits ${innerWidth} by ${innerHeight}`,bad.slice(0,6).join(' / ')])}
  // the walking circle stays clear of the notch and of the ultimate button, on either side
  for(const q of['left','right']){save.set.stick=q;stickUI();phoneScreens.night();const[x,y]=stickAt(),u=$('#ult').getBoundingClientRect(),s=safe||{left:0,right:0,bottom:0},free=x-46>=s.left&&x+46<=innerWidth-s.right&&y+46<=innerHeight-s.bottom&&(x+46<u.left||x-46>u.right||y+46<u.top);out.push([free?'ok':'BAD',`walking circle on the ${q} is free`,free?'':`${x},${y}`])}
  save.set.stick=side;
  {phoneScreens.night();quietNight();G.hp=G.max=1e6;for(let i=0;i<80&&(badges.length||badgeOn);i++){badges.length=0;await new Promise(r=>setTimeout(r,100))}const e=$('#badge'),now=()=>e.classList.contains('on')&&/Late news/.test(e.textContent);let early=false,late=false;mode='play';intro('king');badge('coin','Late news','Medal earned');for(let i=0;i<120&&!late;i++){if($('#intro').classList.contains('on'))early||=now();else late=now();await new Promise(r=>setTimeout(r,50))}mode='hold';out.push([!early&&late?'ok':'BAD','news waits until the name of the boss has gone',`${early} ${late}`])}
  // small and large letters. Small ones may make a button of the menu small: that is what the player asked for
  const size=save.set.scale,big=async n=>{save.set.scale=n;document.documentElement.style.setProperty('--ui',n/100);resize();await new Promise(r=>setTimeout(r,60))};
  for(const n of[80,150]){await big(n);for(const k of['menu','night','words','lefty','lefty2','entrance']){phoneScreens[k]();await new Promise(r=>setTimeout(r,120));const bad=phoneFaults(safe).filter(f=>n>100||!f.startsWith('small to tap'));out.push([bad.length?'BAD':'ok',`${k} fits with letters of ${n}%`,bad.slice(0,6).join(' / ')])}}await big(size);
  phoneScreens.menu();calm=was;document.body.classList.toggle('still',still);return out};
