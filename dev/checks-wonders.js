// Places, shrines, hidden rooms, circles, tasks, events and troubles. Run in the page: checkWonders()
window.checkWonders=()=>{const bad=[];let of=0;const ok=(c,t)=>{of++;if(!c)bad.push(t)},go2=(map,hero='wren')=>{save.map=map;save.sel=hero;begin();G.hp=G.max=1e6;G.regen=0};
  const quiet=()=>{G.spawn=-1e9;G.bandAt=G.elite=G.swarm=G.ringAt=G.miniAt=G.evAt=G.trAt=1e9;G.bossN=0},steps=(s,f)=>{for(let i=0;i<s*60;i++){if(mode!=='play'){if(mode==='chest')wheel=null;closePanel();mode='play';G.owed=0;G.chests=0}step(1/60);if(f?.()===true)return true}return false};
  const keepSave=JSON.stringify(save),rm=readMove;let mv=[0,0];readMove=()=>mv;
  try{for(const map of ROUTE){save.n={};save.relics=[];save.relic='';go2(map);quiet();const S=[...G.sites.values()];
      ok(S.filter(s=>s.type==='secret').length===1&&S.filter(s=>s.type==='ritual').length===1&&S.filter(s=>s.type==='shrine').length===4,map+': sites '+S.map(s=>s.type));
      const sec=siteOf('secret')[0],k1=sec.key;ok(square(Math.floor(sec.x/640),Math.floor(sec.y/640)).solid.some(s=>s.site===sec.key),map+': the hiding place has its door');
      for(const s of siteOf('shrine'))ok(square(Math.floor(s.x/640),Math.floor(s.y/640)).solid.some(o=>o.site===s.key),map+': shrine stands at '+s.key);
      const cir=siteOf('ritual')[0];ok(square(Math.floor(cir.x/640),Math.floor(cir.y/640)).solid.filter(o=>o.site===cir.key).length>3,map+': circle has stones');
      // shrine
      const sh=siteOf('shrine')[0];Object.assign(G,free(sh.x,sh.y+60));steps(2.2,()=>!!G.bless);ok(!!G.bless,map+': shrine blesses');ok(G.used[sh.key]===1&&save.n.shrines===1,map+': shrine counted once');ok(G.known===1,map+': shrine marks the hiding place');const f=G.foes.length;ok(f>=7,map+': shrine has guards '+f);G.foes.length=0;steps(1);
      G.bless.t=.01;steps(.1);ok(!G.bless,map+': blessing ends');
      // hidden room
      G.foes.length=0;const t0=G.t;Object.assign(G,free(sec.x,sec.y+75));steps(2,()=>!!G.room);ok(!!G.room,map+': the door opens');ok(save.n.secrets===1&&save.n['secret.'+MAPS[map].secret.id]===1,map+': secret counted');render();
      const tt=G.t;steps(1.2);ok(G.t===tt,map+': night waits');const rel=G.drops.find(p=>p.k==='relic');ok(!!rel,map+': relic lies there');if(rel){G.x=rel.x;G.y=rel.y;steps(.1)}ok(save.relics.length===1&&!!save.relic,map+': relic taken');ok(Object.keys(G.arts).length>0,map+': relic works');
      G.drops.length=0;mv=[0,1];steps(6,()=>!G.room);mv=[0,0];ok(!G.room&&Math.abs(G.x)<1e4,map+': the stairs lead out');ok(!within(G.x,G.y,5),map+': out in the open');
      // circle
      G.foes.length=0;G.drops.length=0;Object.assign(G,{x:cir.x,y:cir.y});G.glass=5;steps(2);ok(!G.arena&&nearby.includes('5'),map+': circle asks for glass');G.glass=13;steps(2.2,()=>!!G.arena);ok(!!G.arena&&G.glass===1,map+': circle takes the glass');ok(save.n['ritual.'+MAPS[map].ritual]===1,map+': ritual counted');
      steps(5);ok(G.boss?.kind===MAPS[map].ritual&&G.boss.called===1,map+': the called one comes, '+G.boss?.kind);mv=[1,0];steps(5);mv=[0,0];ok(!G.arena||Math.abs(G.x-G.arena.x)<=G.arena.r,map+': the ring holds');
      if(G.boss){const b=G.boss;b.rise=0;kill(b,'ember')}steps(1);ok(!G.won,map+': a called boss does not end the night');{const id=RELICS.find(r=>r.map===map&&r.how==='ritual').id;ok(G.drops.some(p=>p.k==='relic'&&p.id===id)||save.relics.includes(id),map+': called boss leaves its relic')};G.x+=0;steps(2);ok(!G.arena,map+': the ring goes out');
      // tasks
      const T=MAPS[map].tasks;G.foes.length=0;for(let i=0;i<3;i++){G.taskAt=0;const t=T[i],was=G.task;for(let n=0;n<t.goal;n++)noteDown(t.count.startsWith('kill:')?{t:'kill',kind:t.count.slice(5)}:t.count==='elite'?{t:'kill',kind:'moth',elite:true}:{t:t.count});steps(.1);ok(G.task===was+1,`${map}: task ${i+1} ends (${taskDone()}/${t.goal})`)}ok(save.n.objectives===3,map+': tasks counted');
      // troubles
      G.foes.length=0;G.inv=0;G.vigil=0;const h=G.hp;G.trAt=0;steps(4);render();ok(G.trAt<1e9&&G.trSaid===1,map+': trouble comes')}
    // events
    go2('marsh');quiet();for(const id in EVENTS){G.ev=null;G.boss=null;G.foes.length=0;G.ev={id,t:EVENTS[id].secs,m:EVENTS[id].secs};HAPPEN[id](G.ev);render();
      if(id==='peddler'){G.coins=50;const e=G.ev;Object.assign(G,{x:e.x+20,y:e.y});steps(1.5);ok(G.coins<25,'peddler takes 30, '+G.coins);ok(G.weps.some(w=>Object.keys(w.mods).length),'peddler sells a change')}
      if(id==='stray'){const lv=G.lv;G.x=G.ev.x;G.y=G.ev.y;steps(.1);ok(G.lv>lv,'loose spark gives a level')}
      if(id==='moon'){G.gems.length=0;gem(0,0,1);ok(G.gems[0].v===2,'moon doubles sparks')}
      if(id==='lanterns')ok(G.drops.filter(p=>p.vx).length>8,'lanterns drift');if(id==='flight')ok(G.foes.length>30,'moths fly');if(id==='hush')ok(G.hush>10,'hush')}
    // the way every place opens
    save.n={};save.maps={marsh:{best:0,won:0}};ok(opened('marsh')&&!opened('town')&&!opened('yard')&&!opened('vault'),'only the causeway is open at first');save.n['best.marsh']=600;ok(opened('town'),'town opens');save.n['best.shore']=600;ok(opened('yard'),'cemetery opens');save.n['best.yard']=899;ok(!opened('vault'),'observatory still shut');save.n['best.yard']=900;ok(opened('vault'),'observatory opens');ok(opens('ice').includes('10:00'),'says how: '+opens('ice'))
  }catch(e){bad.push('crash: '+e.stack)}
  readMove=rm;Object.assign(save,JSON.parse(keepSave));store();return{passed:of-bad.length,of,bad}};
