// How smoothly things move: no jumps between two pictures, easing in and out, and enough poses. Run in the page after ui and checks-new: checkFluid()
window.checkFluid=()=>{const out=[],ok=(n,v,x='')=>out.push([v?'ok':'FAILED',n,x]),old=readMove,was=JSON.stringify(save);let mv=[0,0];readMove=()=>mv;
  try{quietNight('wren');G.foes.length=0;const go=(s,f)=>{for(let i=0;i<s*60;i++){G.hp=G.max;G.owed=0;G.trAt=G.evAt=1e9;step(1/60);f?.(i)}};
    G.gr='';go(.5);mv=[1,0];const v=[];go(.4,()=>v.push(G.vx));ok('the hero eases into a walk',v[0]>0&&v[0]<v.at(-1)*.5&&v[11]>v.at(-1)*.9,v.slice(0,4).map(x=>x|0));
    ok('and leans into it',G.lean>.04&&G.lean<.2,G.lean.toFixed(3));mv=[0,0];const x0=G.x;let back=0;go(1,()=>{back=Math.min(back,G.lean)});ok('stopping is quick',G.vx===0&&G.x-x0<16,(G.x-x0).toFixed(1));ok('and rocks back a little',back<-.002&&Math.abs(G.lean)<.01,back.toFixed(3));
    // The hero stays put in the picture while the road goes by.
    {const seen=new Set,d=drawFig;mv=[.7,.3];const tr=X.setTransform.bind(X);let cx=0;X.setTransform=(...a)=>{if(a.length===6&&a[0]===.5)cx=-a[4]*2;return tr(...a)};go(1,()=>{render();seen.add(R(G.x)-Math.round(cx))});delete X.setTransform;ok('the hero does not shiver in the picture',seen.size===1,[...seen]);mv=[0,0]}
    for(const a of['idle','walk','run'])ok(`${a} has at least 12 drawings`,ANIMS[a].frames>=12,ANIMS[a].frames);
    for(const id of HERO_IDS)for(const a of['idle','walk']){const s=new Set;for(let f=0;f<ANIMS[a].frames;f++)s.add(walker(id,'s',a,f).toDataURL());ok(`${id}: ${a} really moves`,s.size>=5,s.size)}
    // Creatures turn in a curve instead of on the spot.
    {G.foes.length=0;const e=foe('hollow',G.x+200,G.y);e.rise=0;G.foes=[e];go(.5,()=>{G.foes=[e]});e.x=G.x-200;e.hp=1e9;const h0=e.hx;step(1/60);ok('a creature turns in a curve',Math.abs(e.hx-h0)<.6,[h0.toFixed(2),e.hx.toFixed(2)]);go(.6,()=>{G.foes=[e]});ok('and still comes for you',e.hx>.6,e.hx.toFixed(2))}
    for(const k in ART){const s=SPR[k];ok(`${k} has all its poses`,s.n.length===(k==='unlit'?KINGP:POSES).length&&s.f.length===s.n.length&&s.d.length===4&&!!s.n[3]&&!!s.f[4]&&!!s.d[3])}
    for(const m of MOTTS.slice(0,3)){save.mott=m.id;G.pal=null;mv=[1,0];let hops=0,lastF=0;go(.6);const a=G.pal.mv;go(1);ok(`${m.id} hops two to four times a second`,G.pal.mv-a>1.8&&G.pal.mv-a<4,(G.pal.mv-a).toFixed(1));mv=[0,0];go(.5);render()}
    // From east to west a hero turns through the front, for a few pictures only, and the lantern goes along.
    for(const id of['bram','wren']){quietNight(id);G.gr='';mv=[1,0];go(.6);mv=[-1,0];const d=[];go(.4,()=>d.push(faceNow()));const front=d.filter(x=>x==='s').length;ok(`${id} turns through the front`,front>2&&front<8&&/^e*s+w+$/.test(d.join('')),d.join(''));const[lx]=lampPos();ok(`${id} holds the lantern out in front`,lx<G.x-8,(lx-G.x).toFixed(1))}
    // The guides are a small round light.
    for(const k in SPECK)for(const im of SPECK[k]){const q=im.getContext('2d').getImageData(0,0,im.width,im.height).data,at=(x,y)=>q[(y*im.width+x)*4+3]>0,n=im.width;ok(`the ${k} is a small round speck`,n<=7&&im.height===n&&!at(0,0)&&!at(n-1,n-1)&&at(n>>1,0)&&at(0,n>>1)&&at(n>>1,n>>1),n)}
    // Less movement stops the shaking, but the characters still walk and breathe.
    {setTo('calm',true);mv=[1,0];go(.5);ok('less movement keeps the lean of the hero',calm&&G.lean>.04,G.lean.toFixed(3));mv=[0,0];setTo('calm',false)}
    // A big word is taken down by a clock, not only by its animation.
    {const real=setTimeout;let t=0;window.setTimeout=(f,n,...a)=>{t=n;return real(f,n,...a)};try{shout('Test')}finally{window.setTimeout=real}ok('a shout is taken down after a second and a half',t===1500&&$('#shout').classList.contains('on'),t);noWords();ok('and at once when the night ends',!$('#shout').classList.contains('on'))}
  }catch(e){ok('ran to the end',false,e.stack.slice(0,400))}finally{readMove=old;Object.assign(save,JSON.parse(was));home()}return out};
