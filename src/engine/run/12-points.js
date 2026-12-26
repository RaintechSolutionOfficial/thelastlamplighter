/* ---------- points, ranks and medals ---------- */
const N=n=>Math.floor(n).toLocaleString('en');
const WORTH={moth:10,mud:15,bat:12,rat:13,hound:30,candle:30,stump:55,hollow:20,toad:35,beetle:50,singer:70,mourner:45,shade:50,orrery:65,widow:1500,crier:1600,stag:1700,digger:1800,bear:2000,abbot:2000,sentry:2200,warden:12000,astrarch:14000,queen:3000,king:8000,snuffer:25000,chorister:6000,cinder:6000,drowned:7000,harrower:5000,gloam:5500,unlit:60000,cinderimp:14,mirefrog:38,rimebat:12,ashfang:16,thornling:60,duskbat:15,reedling:18,frostling:20,sparkimp:34,graveimp:44,brambletoad:72,frostspitter:64,starspitter:78,ashspitter:46,gloomspitter:62,skarcher:45,mage:70,wyvern:120,zombie:55,goblin:18,troll:180};
const STEPS=[0,75,250,700,1500]; // creatures put down before the streak is worth x2, x3, x4, x5
const mult=()=>{let m=1;while(m<5&&G.chain>=STEPS[m])m++;return m};
const worth=n=>n*mult()*grim().points,score=n=>{G.pts+=worth(n)}; // the difficulty counts as well as the streak
const RANKS=[[0,'Kindling'],[25e3,'Wick trimmer'],[1e5,'Oil carrier'],[3e5,'Pole bearer'],[8e5,'Lamplighter'],[2e6,'Causeway warden'],[5e6,'Keeper of names'],[1e7,'The last lamplighter']];
const rank=p=>{let i=0;while(RANKS[i+1]&&p>=RANKS[i+1][0])i++;return i};
const kills=k=>save.st.kills[k]||0,lit=()=>G?Object.keys(G.lamps).length:0;
// id, name, task, icon, coins, progress, goal, and whether it has to happen within one night
const wonAs=()=>Object.keys(HEROES).filter(k=>save.st.wins[k]>0).length;
const MEDALS=[
  ['secrets','Knock first','Find a hidden place','lens',30,()=>save.n.secrets,1],
  ['secrets7','Every door','Find all ten hidden places','lens',250,()=>save.n.secrets,10],
  ['rites','Twelve pieces, politely','Call something out of a circle','ember',50,()=>save.n.rituals,1],
  ['relics','A heavy pocket','Bring home 7 relics','relic',150,()=>save.relics.length,7],
  ['tasks','A job for every night','Finish 20 tasks','lure',80,()=>save.n.objectives,20],
  ['kneel','A word at the wayside','Kneel at 12 shrines','salve',50,()=>save.n.shrines,12],
  ['motts','Never alone','Be found by 12 Motts','light',150,()=>save.motts.length,12],
  ['first','First light','Light a street lamp','glow',5,()=>save.st.lamps,1],
  ['ten','Down the causeway','Light 10 lamps in one night','pole',20,lit,10,1],
  ['hundred','A hundred names','Light 100 lamps','lens',100,()=>save.st.lamps,100],
  ['moths','Drawn to it','Put down 300 marsh moths','wick',15,()=>kills('moth'),300],
  ['crowd','Crowded road','Put down 3,000 creatures in one night','flask',40,()=>G?.kills,3000,1],
  ['many','The marsh remembers','Put down 25,000 creatures','bomb',150,()=>Object.values(save.st.kills).reduce((a,b)=>a+b,0),25000],
  ['queen','A saucer of oil','Defeat Mother Moth','ring',20,()=>kills('queen'),1],
  ['king','Off with the crown','Defeat the Toad King','coin',40,()=>kills('king'),1],
  ['snuffer','An end to waiting','Defeat the Snuffer','ember',100,()=>kills('snuffer'),1],
  ['unlit','Who put out the first one','Defeat the Unlit King','snuff',300,()=>kills('unlit'),1],
  ['wren','The name on the base','Win a night as Wren','heart',50,()=>save.st.wins.wren,1],
  ['bram','The last crossing','Win a night as Bram','boots',50,()=>save.st.wins.bram,1],
  ['odile','Noted and correct','Win a night as Odile','storm',50,()=>save.st.wins.odile,1],
  ['evo','Better than new','Evolve a tool','chest',15,()=>Object.keys(save.st.evos).length,1],
  ['evo3','Master of the workshop','Evolve three tools in one night','bellows',50,()=>G?.weps.filter(w=>w.evo).length,3,1],
  ['evo7','All forty boxes','Evolve thirteen different tools','chest',200,()=>Object.keys(save.st.evos).length,13],
  ['evo33','The whole workshop','Evolve all thirty-three tools','wish',600,()=>Object.keys(save.st.evos).length,33],
  ['join1','Two into one','Join two tools','church',40,()=>save.n.joins,1],
  ['join17','Nothing left to join','Make all seventeen joined tools','festival',700,()=>save.n.joins,17],
  ['kin4','A family of four','Carry four tools of one element','ivy',80,()=>G?Math.max(...Object.keys(ELEMENTS).map(e=>WEAPON_IDS.filter(w=>WEAPONS[w].el===e&&held(w)).length)):0,4,1],
  ['s180','Light on your feet','Reach a streak of 250','boots',15,()=>G?.topChain,250,1],
  ['s800','Nothing touches you','Reach a streak of 1,500','coat',60,()=>G?.topChain,1500,1],
  ['dry','Dry cloak','Reach 3:00 without being hit','coat',40,()=>G&&!G.hits?G.t:0,180,1],
  ['dark','Walking dark','Reach 4:00 without lighting a lamp','moon',40,()=>G&&!lit()?G.t:0,240,1],
  ['five','Half the night','Survive 5:00','wick',10,()=>save.best,300],
  ['late','The marsh keeps its own time','Survive 15:00','lens',80,()=>save.best,900],
  ['match','Second match','Get back up with a spare match','ember',15,()=>save.st.relit,1],
  ['rich','Heavy pockets','Gather 200 coins in one night','coin',30,()=>G?.coins,200,1],
  ['p1','A night worth telling','Score 100,000 in one night','twin',25,()=>Math.max(G?.pts||0,save.runs[0]?.pts||0),1e5],
  ['p2','They will cut you a post','Score 500,000 in one night','twin',120,()=>Math.max(G?.pts||0,save.runs[0]?.pts||0),5e5]
  ,['t10','Trade secrets','Learn 10 guild tricks','twin',30,()=>Object.keys(save.tricks).length,10],
  ['t12','Everything at once','Have 12 guild tricks working in one night','bellows',60,()=>G?Object.keys(G.tr).length:0,12,1],
  ['t50','Forty lids','Learn all 50 guild tricks','chest',300,()=>Object.keys(save.tricks).length,50],
  ['spin','Somebody left this for you','Take 60 prizes out of chests','star',50,()=>save.st.spins,60],
  ['mythic','Once in forty boxes','Find a mythic prize in a chest','star',150,()=>save.n['chest.mythic'],1],
  ['mercy','Small mercies','Pick up 40 small lanterns','light',25,()=>save.st.lights,40],
  ['sharp','Kept sharp','Sharpen a tool to rank 5','pole',50,()=>Math.max(...WEAPON_IDS.map(forged)),5],
  ['cooper','The cooper’s despair','Walk into 60 barrels, crates and urns','barrel',30,()=>save.st.barrels,60],
  ['roads','Every road','Open every place on the map','houseA',80,()=>ROUTE.filter(opened).length,10],
  ['alight','The whole map, lit','Defeat the last boss in all ten places','beam',400,()=>ROUTE.filter(k=>save.maps[k]?.won>0).length,10],
  ['h4','Four lanterns','Win a night as four different lamplighters','glow',120,()=>wonAs(),4],
  ['h10','The whole guild','Win a night as all twelve lamplighters','twin',500,()=>wonAs(),12]
].map(([id,name,desc,ic,coins,val,goal,night])=>({id,name,desc,ic,coins,val,goal,night}));
// Runs once a second during a night, and whenever a night or the page opens.
let mapsOpen=null;
function notice(quiet){if(!mapsOpen)mapsOpen=ROUTE.filter(opened);let hit=false;
  if(G){const m=save.maps[G.map]||={best:0,won:0},open=ROUTE.filter(opened);m.best=Math.max(m.best||0,Math.floor(G.t));if(!mapsOpen)mapsOpen=open;for(const k of open)if(!mapsOpen.includes(k)){hit=true;badge('@'+k,PLACES[k].name,'New on the map')}mapsOpen=open}
  for(const m of MEDALS)if(!save.ach[m.id]&&(m.val()||0)>=m.goal){save.ach[m.id]=Date.now();save.coins+=m.coins;hit=true;badge(m.ic,m.name,`Medal earned, ${m.coins} coins`)}
  for(const p of PAGES)if(!save.pages[p.id]&&p.ok()){save.pages[p.id]=1;tell({t:'page',id:p.id});hit=true;if(!quiet)badge('lure',p.t,'New page in the marsh book','book')}
  earn();if(hit)store()}
// Heroes and Motts are given out here, once each, by the goals in their own files. Their entrance waits until the night is over.
function earn(){const l=claim(save);for(const h of l.heroes){save.due.push('!'+h);if(G)badge('!'+h,HEROES[h].name+', '+HEROES[h].title,'A lamplighter joins you')}for(const m of l.motts){save.due.push('?'+m);if(G)badge('?'+m,MOTT.get(m).name,'A Mott has found you')}if(l.heroes.length||l.motts.length)store()}
const badges=[];let badgeOn=false;
function badge(ic,name,sub,face,desc){badges.push({ic:face?BOOK:ICO[ic],name,sub,desc});if(!badgeOn)nextBadge()}
function nextBadge(){const e=$('#badge');if(mode==='title'||mode==='over')while(badges[0]?.desc)badges.shift();
  if(badges[0]?.desc&&mode!=='play'){badgeOn=true;e.classList.remove('on');setTimeout(nextBadge,250);return} // tricks are announced once the menu closes
  if(badges[0]&&mode==='play'&&$('#intro').classList.contains('on')){badgeOn=true;e.classList.remove('on');setTimeout(nextBadge,250);return} // the name of a boss goes first
  const b=badges.shift();e.classList.toggle('tr',!!b?.desc);badgeOn=!!b;e.classList.remove('on');if(!b)return;e.innerHTML=`<img src="${b.ic}" alt=""><span><small>${b.sub}</small><b>${esc(b.name)}</b>${b.desc?`<small>${b.desc}</small>`:''}</span>`;void e.offsetWidth;e.classList.add('on');sfx(b.desc?'trick':'medal');setTimeout(nextBadge,badges.length>3?1500:b.desc?3400:3000)}
const BOOK=pix(24,24,.75,0,0,c=>{P2(c,'M5 4H25Q28 4 28 7V28H8Q5 28 5 25Z','#a8303d',INK);P2(c,'M8 23H27V27H9Q6 26 8 23Z','#f6eeda',INK,1.5);P2(c,'M9 4V22',0,INK,1.5);P2(c,'M14 9H22V18H14Z','#ffdf94',INK,1.5);P2(c,'M16 9V6H20V9',0,'#ffdf94',2)}).toDataURL();
let sayT;function say(s){const e=$('#say');e.textContent=s;e.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>e.classList.remove('on'),6000)}

