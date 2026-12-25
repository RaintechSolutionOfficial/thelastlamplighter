// Each trick alone in a staged fight, on and off. Reports uses, its own damage, and the change in total damage.
window.staged=(id,on,secs=24,lv=3)=>{const t=TRICK[id];newRun('wren');mode='play';G.t=60;G.elite=G.swarm=G.ringAt=1e9;G.bossN=99;G.spawn=-1e9;G.weps=[];G.pas={};
  for(const k of t.need)WEAPONS[k]?G.weps.push({id:k,lv,cd:.2}):G.pas[k]=2;stats();retrick(true);G.tr=on?{[id]:1}:{};G.by={};G.td={};
  const old=readMove;let a=0;readMove=()=>{a+=.012;return Math.floor(G.t/3)%3===2?[0,0]:[Math.cos(a),Math.sin(a)]};const put=(k,hp,d)=>{const p=rnd(TAU),e=foe(k,G.x+Math.cos(p)*d,G.y+Math.sin(p)*d);if(hp)e.hp=e.max=hp;return e};
  for(let i=0;i<22;i++)put(i%3?'hollow':'mud',1e7,rnd(260,70));let err='',healed=0,hits=0;const start=G.x;
  try{for(let i=0;i<secs*60&&mode==='play';i++){if(i%9===0)put('moth',6,rnd(200,60));if(i%50===0)put('toad',30,200);if(i%7===0)gem(G.x+rnd(60,-60),G.y+rnd(60,-60),1);
      const want=['breath','hold','stubborn','beat'].includes(id)?.3:.6;if(id==='stubborn'&&i%300===0){G.hp=1;G.inv=0}else if(Math.abs(G.hp/G.max-want)>.12)G.hp=G.max*want;G.xp=0;G.owed=0;const h=G.hits;step(1/60);hits+=G.hits-h;if(mode==='dying'){mode='play';G.dead=false;G.hp=G.max*.6}}}catch(e){err=e.stack.split('\n').slice(0,3).join(' | ')}
  readMove=old;const total=Object.values(G.by).reduce((a,b)=>a+b,0);return{uses:G.tu[id]||0,own:Math.round(G.td[id]||0),total,hits,err,kills:G.kills}};
window.testAll=()=>{window.tt=[];const ids=TRICKS.map(t=>t.id);const go=()=>{const id=ids.shift();if(!id){tt.done=1;home();return}const on=staged(id,1),off=staged(id,0);tt.push([id,on.uses,on.own,+(on.total/off.total).toFixed(2),on.hits+'/'+off.hits,on.err||off.err]);setTimeout(go,0)};go()};
