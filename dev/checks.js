// Direct checks of every new rule. Returns [name, pass, detail].
window.checks=()=>{save.map='marsh';const out=[],ok=(n,p,d='')=>out.push([p?'ok':'FAIL',n,d]);const old=readMove;readMove=()=>[0,0];
  const fresh=(hero='wren',weps=[],pas={})=>{newRun(hero);mode='play';G.elite=G.swarm=G.ringAt=1e9;G.bossN=99;G.spawn=-1e9;if(weps.length)G.weps=weps;G.pas=pas;stats();G.hp=G.max;regrid()};
  const dummy=(x,y,k='beetle')=>{const e=foe(k,G.x+x,G.y+y);e.hp=e.max=1e6;e.spd=0;return e};const run=n=>{for(let i=0;i<n;i++){G.inv=1;if(mode!=='play')break;step(1/60)}};
  // --- score: only kills count
  fresh();run(600);ok('10 seconds alive gives no points',G.pts===0,G.pts);take({k:'coin'});take({k:'chest'});G.chests=0;ok('coins and chests give no points',G.pts===0);
  G.gems.push({x:G.x,y:G.y,v:50,s:0,b:0});run(3);if(mode==='level')resume();ok('sparks give no points',G.pts===0);const lk=[];for(let i=-9;i<9&&!lk.length;i++)for(let j=-9;j<9;j++){const l=square(i,j).lamp;if(l){lk.push(l);break}}G.x=lk[0].x;G.y=lk[0].y;lampStep();ok('street lamps give no points',G.pts===0&&lit()===1);
  fresh();for(const k of['moth','beetle','toad']){const e=foe(k,G.x+500,G.y);kill(e,'ember')}{const e=foe('mud',G.x+500,G.y,{elite:true});kill(e,'ember')}ok('kills give points by creature',G.pts===10+50+35+150,G.pts);ok('tally adds up to the score',Object.values(G.tally).reduce((a,b)=>a+b[1],0)===G.pts,JSON.stringify(G.tally));
  G.chain=74;kill(foe('moth',0,0),'ember');ok('streak multiplier applies to kills',G.pts===245+20,G.pts);
  // --- lanterns
  let drops=0,bright=0;fresh();G.hp=G.max;for(let i=0;i<40000;i++){G.drops=[];G.kills=0;G.chain=0;G.fx=[];G.bits=[];G.gems=[];kill({kind:'moth',x:0,y:0,kx:0,ky:0,r:12,xp:1},'ember');const l=G.drops.find(p=>p.k==='light');if(l){drops++;bright+=l.big}}ok('lantern drop rate about 0.8% at full health',drops>260&&drops<380,drops/400+'%, bright '+Math.round(bright/drops*100)+'%');
  let low=0;G.hp=1;for(let i=0;i<20000;i++){G.drops=[];G.fx=[];G.bits=[];G.gems=[];kill({kind:'moth',x:0,y:0,kx:0,ky:0,r:12,xp:1},'ember');low+=G.drops.some(p=>p.k==='light')}ok('about 2% when nearly out',low>330&&low<470,low/200+'%');mode='play';
  fresh();lantern(G.x+5,G.y,false);run(5);ok('lantern waits at full health',G.drops.length===1);G.hp=50;G.regen=0;run(10);ok('small lantern heals 20',Math.abs(G.hp-70)<.5,G.hp);G.hp=10;lantern(G.x,G.y,true);run(2);ok('bright lantern heals 50',Math.abs(G.hp-60)<.5,G.hp);for(let i=0;i<9;i++)lantern(G.x+900,G.y+i);ok('never more than six waiting',G.drops.filter(p=>p.k==='light'&&!p.got).length===6);
  fresh('posy');G.hp=10;G.regen=0;take({k:'light',x:0,y:0});ok('Posy heals half again',Math.abs(G.hp-40)<.5,G.hp);
  // --- heroes
  for(const k in HEROES){fresh(k);newRun(k);const h=HEROES[k];ok('hero '+k,G.weps[0].id===h.wep&&G.max===100+h.hp+(save.up.hp||0)*10&&!!FACE[k]&&!!WON[k]&&PAGES.some(p=>p.id===k),G.weps.map(w=>w.id)+' hp'+G.max)}
  newRun('hollis');ok('Hollis has a third firefly',wstat({id:'ring',lv:1}).n===3);newRun('alder');ok('Alder: two tools, one spare life',G.weps.length===2&&G.lives===1+(save.up.life||0));newRun('ines');ok('Ines reaches 15% further',Math.abs(G.area-1.15)<1e-9);newRun('tock');ok('Tock is 14% faster',Math.abs(G.rush-.14)<1e-9);
  fresh('fenn');let dodge=0;for(let i=0;i<8000;i++){G.inv=0;const h=G.hp=90;strike(5);dodge+=G.hp===h;G.fx=[];G.bits=[]}ok('Fenn slips past one in eight',dodge>850&&dodge<1150,(dodge/80).toFixed(1)+'%');
  // --- tool powers
  fresh('wren',[{id:'ember',lv:3,cd:0,shot:2}]);dummy(200,0);run(1);ok('ember 3: great ember',G.shots.some(s=>s.r>12));
  fresh('wren',[{id:'ember',lv:5,cd:0}]);let e=dummy(120,0);run(40);ok('ember 5: sets alight',e.burn>0&&e.bs==='ember');
  fresh('wren',[{id:'pole',lv:3,cd:0}]);G.dir='e';dummy(60,0);G.bad.push({x:G.x+90,y:G.y,vx:0,vy:0,r:7,dmg:1,t:5});run(2);ok('pole 3: knocks shots away',G.bad.length===0);fresh('wren',[{id:'pole',lv:2,cd:0}]);G.dir='e';G.bad.push({x:G.x+90,y:G.y,vx:0,vy:0,r:7,dmg:1,t:5});run(2);ok('pole 2: does not',G.bad.length===1);
  fresh('wren',[{id:'pole',lv:5,cd:0,sw:2}]);run(2);ok('pole 5: heavy swing',G.fx.some(f=>f.hv));
  fresh('wren',[{id:'ring',lv:3,cd:0}]);const rr=[];for(let i=0;i<180;i++){G.ang+=1/60;const[x,y]=flies(G.weps[0],wstat(G.weps[0]))[0];rr.push(Math.hypot(x-G.x,y-G.y))}ok('ring 3: breathes',Math.max(...rr)/Math.min(...rr)>1.4,(Math.max(...rr)/Math.min(...rr)).toFixed(2));
  fresh('wren',[{id:'ring',lv:5,cd:0,dive:0}]);e=dummy(250,0);run(1);const n0=G.shots.length;const h0=e.hp;run(90);ok('ring 5: dives',n0>0&&e.hp<h0,n0);
  fresh('wren',[{id:'glow',lv:3,cd:0,fl:3}]);e=dummy(105,0);run(1);ok('glow 3: flare reaches further',e.hp<1e6);fresh('wren',[{id:'glow',lv:5,cd:0}]);e=dummy(40,0);run(1);ok('glow 5: marks creatures',e.mk>G.t);
  fresh('wren',[{id:'flask',lv:5,cd:0}]);e=dummy(80,0);run(36);ok('flask 3: bursts',G.fx.some(f=>f.k==='boom'));run(20);ok('flask 5: keeps burning',e.burn>0&&e.bs==='flask');
  fresh('wren',[{id:'storm',lv:3,cd:0}]);e=dummy(80,0);run(12);ok('storm 3: stuns',e.stun>0);fresh('wren',[{id:'storm',lv:5,cd:0}]);G.twin=0;dummy(80,0);dummy(150,0);run(1);G.weps=[];const b0=[];for(let i=0;i<40;i++){run(1);for(const f of G.fx)if(f.k==='bolt'&&!b0.includes(f))b0.push(f)}ok('storm 5: leaps on',b0.length===wstat({id:'storm',lv:5}).n*2,b0.length);
  fresh('wren',[{id:'moon',lv:5,cd:0,th:2}]);dummy(150,0);run(1);ok('moon 5: great crescent',G.shots[0].r>30);const d0=G.shots[0].dmg;for(let i=0;i<60&&!G.shots[0]?.back;i++)run(1);ok('moon 3: deeper on the way back',Math.abs(G.shots[0].dmg/d0-1.5)<.01);
  // --- upgrades after evolving, and the workshop
  fresh('wren',[{id:'ember',lv:6,evo:true,cd:0}],{wick:2});const a=wstat(G.weps[0]).dmg;for(let i=0;i<5;i++){const c=pool().find(c=>c.id==='ember');grant(c)}ok('evolved tools improve five times',G.weps[0].plus===5&&!pool().some(c=>c.id==='ember'),(wstat(G.weps[0]).dmg/a).toFixed(2)+'x');
  const f0=save.forge;save.forge={pole:5};newRun('bram');ok('rank 5 tool starts at level 2',G.weps[0].lv===2);save.forge=f0;
  // --- an evolution is certain, and a chest is never empty
  let evs=0;for(let i=0;i<200;i++){fresh('wren',[{id:'ember',lv:6,cd:0},{id:'moon',lv:6,cd:0}],{wick:1,boots:1});openChest();evs+=G.weps.some(w=>w.evo);chestStep(9);takeAll();closePanel()}ok('a ready tool always evolves in the next chest',evs===200,evs);
  let empty=0;for(let i=0;i<300;i++){fresh('wren',Object.keys(WEAPONS).slice(0,5).map(id=>({id,lv:6,evo:true,plus:5,cd:0})),{wick:5,coat:5,bellows:5,salve:5,lens:5});openChest();if(!crate1.l.length||crate1.l.some(s=>!s.c?.name))empty++;chestStep(9);takeAll();closePanel()}ok('something still comes when nothing is left to learn',!empty,empty);
  readMove=old;home();return out};
