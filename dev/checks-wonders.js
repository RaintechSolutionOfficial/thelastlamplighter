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
      // the wasp: every task has something it can find, it leads the way there, and it leaves when that is done
      {const T=MAPS[map].tasks;for(let i=0;i<3;i++){const t=T[i],c=t.count;G.foes.length=0;G.drops.length=0;G.wasp=null;G.waspAt=0;G.task=i;G.from=G.cnt[c]||0;G.taskAt=0;G.boss=null;Object.assign(G,{x:0,y:0});
        let o=null;if(c==='lamp'||c==='barrel'){for(let n=2;n<14&&!o;n++){const q=square(n,3);o=c==='lamp'?q.lamp&&!G.lamps[q.lamp.k]&&q.lamp:q.solid.find(s=>s.brk&&!s.gone)}}else if(c==='shrine'){o=siteOf('shrine').find(s=>!G.used[s.key])}else if(c==='salvage'){drop('glass',400,0);o=G.drops[0]}else{o=foe(c.startsWith('kill:')?c.slice(5):'moth',400,0);if(c==='elite')o.elite=true;if(c==='miniboss')o.mini=true}
        ok(!!o,`${map}: there is something for ${c}`);if(!o)continue;if(o.x!==400)Object.assign(G,{x:o.x-400,y:o.y});waspStep(1/60);const w=G.wasp;ok(!!w?.at,`${map}: a wasp comes for ${c}`);if(!w?.at)continue;
        const at=w.at.o,d=()=>Math.hypot(at.x-G.x,at.y-G.y),far=d();ok(far<=WASP.near&&w.at.ok(),`${map}: it chose something near for ${c}`);for(let n=0;n<90;n++){G.waspAt=9;waspStep(1/60)}render();
        if(far>WASP.there)ok(Math.hypot(at.x-w.x,at.y-w.at.up-w.y)<Math.hypot(at.x-G.x,at.y-w.at.up-G.y),`${map}: it flies ahead for ${c}`);
        Object.assign(G,{x:at.x-60,y:at.y});for(let n=0;n<90;n++){G.waspAt=9;waspStep(1/60)}render();ok(Math.hypot(at.x-w.x,at.y-w.at.up-w.y)<45,`${map}: it circles over ${c}`);
        G.task=3;for(let n=0;n<60;n++)waspStep(1/60);ok(!G.wasp,`${map}: it leaves after ${c}`)}
        G.task=0;G.from=0;G.foes.length=0;G.drops.length=0}
      // the list beside the night, on the pause screen and on the map
      {const T=MAPS[map].tasks;for(let i=0;i<4;i++){G.task=i;G.taskAt=0;shown={};hud();const l=[...document.querySelectorAll('#todo>:is(.done,.now,.next)')];ok(l.length===3&&T.every((t,j)=>l[j].textContent.includes(t.text)),map+': all three tasks show');ok(l.filter(e=>e.className==='done').length===i&&l.filter(e=>e.className==='now').length===(i<3?1:0),`${map}: ${i} are ticked`)}G.task=0;
        pause();ok(document.querySelectorAll('#panel .job li').length===3,map+': the pause screen lists them');closePanel();mode='play';const k0=save.map;atlas(leave,map);ok(T.every(t=>$('#panel .sheet').textContent.includes(t.text)&&$('#panel .sheet').textContent.includes(taskHow(map,t))),map+': the map lists them and says how');save.map=k0;closePanel();mode='play';
        for(const t of T)if(t.count.startsWith('kill:'))ok(PLACES[map].waves.some(w=>w[t.count.slice(5)]),`${map}: ${t.count} walks here`)}
      // closed places say what opens them, and a fairy leads to what is hidden
      {const n0=save.n,m0=save.maps;save.n={};save.maps={};G.task=0;G.used={};G.glass=0;G.known=0;G.arena=null;atlas(leave,map);const t=$('#panel .sheet').textContent;ok(opened(map)||MAPS[map].open.every(g=>t.includes(g.text))&&/\d of \d/.test(t),map+': says how to open it');closePanel();mode='play';
        const s=siteOf('secret')[0];Object.assign(G,{x:s.x+1500,y:s.y});G.fairy=null;G.fairyAt=0;waspStep(1/60);ok(!G.fairy,map+': no fairy while it is far and there are tasks');G.task=3;G.fairyAt=0;waspStep(1/60);ok(G.fairy?.at?.o===s,map+': the fairy knows the door');for(let i=0;i<60;i++)waspStep(1/60);render();chart();
        ok(Math.hypot(G.fairy.x-G.x,G.fairy.y-G.y)<260&&G.fairy.x<G.x,map+': she flies ahead');G.used[s.key]=1;for(let i=0;i<60;i++)waspStep(1/60);ok(!G.fairy,map+': she leaves');G.glass=RITUAL_GLASS;save.n['secret.'+MAPS[map].secret.id]=1;G.fairyAt=0;waspStep(1/60);ok(G.fairy?.at?.o.type==='ritual',map+': she knows the circle');
        save.n=n0;save.maps=m0;G.task=0;G.used={};G.glass=0;G.fairy=null}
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
