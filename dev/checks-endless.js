// Checks for the Very Boss at ten minutes and the endless night after it, run inside the page after checks-new: checkEndless()
window.checkEndless=()=>{const out=[],ok=(n,v,x='')=>out.push([v?'ok':'FAILED',n,Array.isArray(x)?x.join(' '):x]),old=readMove,was=JSON.stringify(save);let mv=[0,0];readMove=()=>mv;
  // Real steps of the game, with a hero who cannot die unless asked.
  const go=(s,each,safe=true)=>{for(let i=0;i<s*60&&mode==='play';i++){if(safe){G.inv=1;G.hp=G.max}if(each?.(i)===false)return i/60;clock+=1/60;step(1/60)}return s};
  const night=(map='marsh',t=584,hero='wren')=>{closePanel();$('#title').hidden=true;save.map=map;newRun(hero);mode='play';G.t=t;G.bossN=2;G.said=99;for(const k of['elite','swarm','ringAt','bandAt','miniAt','evAt','trAt'])G[k]=1e9;G.weps=[{id:'glow',lv:1,cd:1e9,mods:{}}];stats();retrick(true)};
  const fell1=()=>{const e=G.boss;e.guard=0;hurt(e,1e12,'ember',0,0,0);return e},button=k=>document.querySelector(`#panel [data-a="${k}"]`);
  const again=()=>{const r=checkRun(JSON.parse(JSON.stringify(runNow())));if(!r)return null;closePanel();newRun(r.hero,r);mode='play';return r};
  try{
    // the third boss: a warning, a ring of fire, and winning the night by beating it
    night();const said=[];const T=toast;go(2);ok('a warning comes before the Very Boss',G.veryWarned===1);
    go(30,()=>!(G.boss&&!G.rite));const b=G.boss;ok('the Very Boss comes at ten minutes, in a ring of fire',b&&b.very&&G.bossN===3&&G.arena?.type==='very',[b?.kind,b?.very,G.bossN,G.arena?.type]);
    ok('it is not one of those that are called from a circle',b&&!b.called);
    ok('it is stronger than the boss of ten minutes used to be',b&&Math.abs(b.max/(HARD.last*(1+Math.max(0,b.at-600)/200)*harsh(P.hp)*grim().hp*(HARD.minHp**Math.floor(b.at/60)))-HARD.veryHp)<.03&&HARD.veryHp>1.05,[Math.round(b.max),HARD.last]);
    const wins=save.wins;fell1();ok('beating it wins the night',G.won===true&&save.wins===wins+1);ok('and gives no relic of a circle',!G.drops.some(d=>d.k==='relic'));
    go(6);ok('the victory screen comes, with a way on and a way home',mode==='win'&&!!button('stay')&&!!button('home'),mode);
    {const r=checkRun(JSON.parse(JSON.stringify(runNow())));ok('a page closed on the victory screen shows it again',r&&r.won===true&&r.winShown===false&&!r.bossUp,[r?.won,r?.winShown,r?.bossUp])}
    // the endless night
    if(mode==='win'){lockT=0;button('stay').click();ok('going on starts the endless night',mode==='play'&&G.endless===1&&G.endlessAt===G.t,[mode,G.endless]);go(1);ok('the ring of fire is gone',!G.arena);
      const power=k=>{const l=[];for(let i=0;i<40;i++){const e=foe('mud',G.x+900,G.y);l.push(k(e));G.foes.length=0}return l.reduce((a,b)=>a+b,0)/40},t0=G.t,row=[];for(const m of[0,1,3,6,12,25]){G.t=t0+m*60+1;row.push([m,power(e=>e.max),power(e=>e.dmg),power(e=>e.spd)])}
      ok('creatures get tougher and hit harder every minute',row.every((r,i)=>!i||r[1]>row[i-1][1]*1.05&&r[2]>row[i-1][2]*1.03),row.map(r=>r.slice(1).map(v=>v.toFixed(0)).join('/')).join(' '));
      ok('but never run away from any chance',row.at(-1)[3]<row[0][3]*1.4&&row.every(r=>r.every(Number.isFinite)));
      G.t=t0+61;const w=G.wins,v=save.wins;go(.2);ok('every minute says so',G.endlessTier===1,G.endlessTier);
      G.bossN=3;G.t=Math.max(G.t,721);go(20,()=>!(G.boss&&!G.rite));const c=G.boss;ok('more bosses come, without a ring',c&&!c.very&&!c.called&&!G.arena,[c?.kind,c?.very]);if(c)fell1();go(5);ok('and beating them wins nothing twice',mode==='play'&&save.wins===v);
      const e0=[G.endless,G.endlessAt,G.endlessBaseT,G.endlessTier],r=again();ok('an endless night can be put away and taken up again',r&&G.won&&JSON.stringify(e0)===JSON.stringify([G.endless,G.endlessAt,G.endlessBaseT,G.endlessTier]),e0.map(x=>+x.toFixed?.(1)));go(3);ok('without the victory screen a second time',mode==='play');
      G.lives=0;G.hp=1;G.inv=0;strike(1e9);go(1,null,false);const fell=mode;if(mode==='dying')finish();ok('falling in the endless night still counts as a night won',fell==='dying'&&mode==='over'&&G.won&&!savedNight(),[fell,mode])}
    // killed late, by fire on the ground, with a mini-boss and the next boss overdue: nothing may rise in the ring before the victory screen
    for(const[late,what]of[[100,'a mini-boss'],[130,'the next boss']]){night();go(30,()=>!(G.boss&&!G.rite));G.t=600+late;G.miniAt=late<120?G.t-5:1e9;const e=G.boss;e.guard=0;e.hp=1;e.max=1e9;Object.assign(e,{burn:3,bt:0,bd:50,bs:'ember',rise:0});let rose=0,ring=0;go(6,()=>{if(G.won){if(G.rite||G.boss)rose=1;if(G.arena)ring++}});
      ok(`with ${what} overdue, nothing rises before the victory screen`,G.won&&!rose&&ring<=2&&mode==='win',[G.won,rose,ring,mode]);const r=checkRun(JSON.parse(JSON.stringify(runNow())));ok(`and a page closed then does not bring the Very Boss back (${what})`,r&&!r.bossUp&&r.bossN>=3,[r?.bossUp,r?.bossN]);
      if(mode==='win'){lockT=0;button('stay').click();let at=0,boss=null;go(12,()=>{if(G.arena)at++;if(G.boss)boss=G.boss});ok(`the overdue one comes afterwards, without a ring (${what})`,!at&&boss&&!boss.very,[at,boss?.kind,boss?.very])}}
    // a page closed in the middle of the fight
    night();go(30,()=>!(G.boss&&!G.rite));{const n=G.bossN,r=again();ok('closed in the middle of the fight, the Very Boss comes back',r?.bossUp===1&&G.bossN===n-1);go(20,()=>!(G.boss&&!G.rite));ok('with its ring',G.boss?.very&&!G.boss.called&&G.arena?.type==='very')}
    night();go(30,()=>!G.rite);{const r=again();ok('and also when it was only just arriving',r?.bossUp===1&&G.bossN===2)}
    night();go(30,()=>!(G.boss&&!G.rite));fell1();go(6);if(mode==='win'){lockT=0;button('home').click();ok('ending the night ends it',mode==='over'&&!savedNight(),mode)}else ok('ending the night ends it',false,mode)
    // one that was called from a circle at the same hour wins nothing
    night('marsh',500);{G.arena={key:'x',x:G.x,y:G.y,r:430,t:0};summon(MAPS[P.id].ritual,G.x,G.y-40,'boss',1000,e=>{if(e)e.called=1});go(20,()=>!(G.boss&&!G.rite));ok('one called from a circle is still a called one',G.boss?.called===1&&!G.boss.very);const v=save.wins;fell1();go(4);ok('and wins nothing',!G.won&&save.wins===v)}
    // damaged numbers in a saved night are thrown away
    night();{const r=JSON.parse(JSON.stringify(runNow()));Object.assign(r,{endless:'x',endlessAt:null,endlessBaseT:[],endlessTier:{},veryWarned:'yes'});const c=checkRun(r);ok('wrong numbers in a saved endless night count as missing',c&&!['endless','endlessAt','endlessBaseT','endlessTier','veryWarned'].some(k=>k in c))}
    // every place: the hero walks about in the ring for a while and is never pushed into a wall or out of the fire
    for(const m of ROUTE){night(m);G.lv=99;go(30,()=>!(G.boss&&!G.rite)); // at level 1 one large spark is a whole level, and its window would stop the clock
      const a=G.arena;let inside=0,outside=0,lost=0,ticks=0;const kind=G.boss?.kind;if(a){G.xp=0;go(24,i=>{ticks++;G.gems.length=0;const q=i/60;mv=[Math.cos(q*.9),Math.sin(q*.9)];for(const s of landAt(G.x,G.y+12).solid)if(!s.gone&&(s.r?Math.hypot(G.x-s.x,G.y+12-s.y)<s.r+6:Math.abs(G.x-s.x)<s.w+4&&Math.abs(G.y+12-s.y)<s.h+4))inside++;if(Math.hypot(G.x-a.x,(G.y-a.y)/.8)>a.r+30)outside++;if(G.boss&&Math.hypot(G.boss.x-a.x,(G.boss.y-a.y)/.8)>a.r+30)lost++;G.boss&&(G.boss.hp=G.boss.max*(i<480?.9:i<960?.5:.2))})}mv=[0,0];ok(m+': the ring holds both, and nobody ends up in a wall',a&&ticks>=24*60-1&&!inside&&!outside&&!lost,[kind,ticks,inside,outside,lost])}
    // what a boss warns of never lands before the warning has run out
    const early={},seenMoves=new Set();let unwarned=0;for(const kind in MOVES)for(const ph of[0,1,2]){for(const move of new Set(MOVES[kind][ph])){if(!['leap','charge','pull','vortex'].includes(move))continue;seenMoves.add(move);night('marsh',400);G.bossN=99;const e=foe(kind,G.x+200,G.y);G.boss=e;e.hp=e.max*[.9,.5,.2][ph];e.phase=ph;e.guard=0;e.cd=-1;e.nextMove=move;G.fx.length=0;step(1/60);const warn=G.fx.find(f=>f.k==='mark'||f.k==='lane'),act=e.act;let n=0;while(e.act&&(move!=='charge'||e.act==='aim')&&n++<400){G.inv=1;e.guard=0;step(1/60)}if(!warn)unwarned++;else if(warn.m-n/60>.06)early[move+' '+(ph+1)]=(warn.m-n/60).toFixed(2)+' s'}}
    ok('nothing lands before its warning has run out',!Object.keys(early).length&&!unwarned&&seenMoves.size===4,[JSON.stringify(early),unwarned,seenMoves.size]);
    // the new moves that aim at the ground: a hero who stands still is hurt only once a mark or line has been there for most of a second
    for(const move of['tongue','stones','orbit']){let first=-1,shown=-1;night('marsh',400);G.bossN=99;const e=foe('astrarch',G.x+140,G.y);G.boss=e;e.spd=0;e.cd=99;const s0=strike;MOVE[move](e,Math.PI,0);for(let i=0;i<120&&first<0;i++){const f=G.fx.find(f=>f.k==='mark'||f.k==='lane');if(f&&shown<0)shown=i;G.inv=0;G.hp=G.max;const h=G.hits;G.bad.length=0;e.cd=99;step(1/60);if(G.hits>h)first=i}ok(`${move} warns before it hurts`,shown===0&&(first<0||first>=33),[shown,first])}
    // every move of every boss, in every phase, does something and breaks nothing
    let broke='',idle=[];for(const kind in{...MOVES,...MINI_MOVES})for(const ph of[0,1,2]){const l=MOVES[kind]?.[ph]||(ph?null:MINI_MOVES[kind]);if(!l)continue;for(const move of new Set(l)){night('marsh',400);G.bossN=99;const e=foe(kind,G.x+160,G.y);G.boss=e;e.phase=ph;try{const n0=G.bad.length+G.fx.length+G.foes.length+G.mires.length;MOVE[move](e,Math.PI,ph);let most=0;go(3,()=>{e.hp=e.max*[.9,.5,.2][ph];most=Math.max(most,G.bad.length+G.fx.length+G.foes.length+G.mires.length-n0)});if(!most&&!['pull','dark'].includes(move))idle.push(kind+' '+move)}catch(x){broke+=kind+' '+move+': '+x.message+'; '}}}
    ok('every move of every boss works',!broke&&!idle.length,broke+idle.join());
    // the faster tools: never too fast, never slower with a level
    const bad=[];for(const id of[...WEAPON_IDS,...FUSION_IDS]){quietNight('tock');G.pas={bellows:5};let last=9;for(const[lv,evo]of WEAPONS[id].from?[[6,true]]:[[1],[2],[3],[4],[5],[6],[6,true]]){G.weps=[{id,lv,evo,cd:1,plus:evo?5:0,mods:{speed:.4,cooldown:.4}}];stats();G.S={};const s=wstat(G.weps[0]);if(!(s.cd>=.05)||s.cd>last+1e-9||!Number.isFinite(s.dmg)||!(s.dmg>0))bad.push([id,lv,s.cd.toFixed(3)].join());last=s.cd}}
    ok('no tool is too fast, or slower with a level',!bad.length,bad.join(' '));
    ok('the victory heading reads well in Filipino',toFilipino('Victory! The Snuffer falls')==='Tagumpay! Bumagsak si The Snuffer',toFilipino('Victory! The Snuffer falls'));
    ok('cards say what faster tools gain',WEAPON_IDS.every(id=>[...WEAPONS[id].ups,WEAPONS[id].evo.add].every(u=>!u.cd||/faster/.test(upText(id,u)))));
  }catch(e){ok('ran to the end',false,e.stack.slice(0,500))}finally{readMove=old;mv=[0,0];Object.assign(save,JSON.parse(was));closePanel();home()}return out};
