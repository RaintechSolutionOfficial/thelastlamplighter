/* ---------- the seven places ---------- */
// hp, dmg and worth scale the creatures. dye recolours them, kit is drawn before the night starts, deco is only for looks.
const PLACES={
  marsh:{name:'The causeway',at:[84,92],em:'hut',note:'Split logs over black water. The road is quick underfoot, the ponds are not.',seed:11,hp:1,dmg:1,worth:1,key:0,dark:'#05141be0',ring:'mud',sky:'#7df0de',
    tile:()=>meadow('#1f5150',['#1b4a4a','#245a55','#1d4d4f','#28625a'],['#33756a','#17403f','#3f8674']),deco:[0,1,2,3,3],map:['#1f5150','#8b6540'],
    road:{along:'x',half:42,step:16,f:x=>Math.sin(x*.0021)*150+Math.sin(x*.0053)*50,art:logs,n:6},
    kit:['hut','deadtree','boulder','cart','stub','barrel','crate','fence','log'],flats:['water'],
    build({q,c,set,lots,flat,lamp}){const x=q(470,170),y=P.road.f(c.x+x)-60;if(Math.floor(y/CH)===c.j)lamp(x,y-c.y);else if(q()<.5)lamp(q(520,120),q(520,120));
      if(q()<.22){set('hut',q(430,210),q(400,220));lots(['fence','barrel','crate'],3)}if(q()<.85)flat('water');if(q()<.45)flat('water');lots(['deadtree','boulder','deadtree','cart','stub','log'],2+q(4));lots(['barrel','crate'],q(3))},
    waves:WAVES,bosses:BOSSES},
  town:{name:'Tallowmere',at:[38,88],em:'houseA',note:'Narrow streets and shut doors. Walls stop whatever is spat at you, so use them.',seed:23,hp:1.08,dmg:1.05,worth:1.2,key:-2,dark:'#0a1020dc',ring:'rat',sky:'#9fb4d8',
    tile:cobbles,yard:()=>meadow('#2c5244',['#284b3f','#33594a','#2a4f45'],['#3f7a5c','#1f4036','#4f8a62']),deco:[4,4,5,0],map:['#55646f','#2c5244'],
    kit:['houseA','houseB','houseC','hall','well','stall','barrel','crate','fence','oak'],flats:['mud'],
    build({q,c,set,lots,flat,lamp}){if(q()<.85)lamp(40,40);const v=q(),homes=['houseA','houseB','houseC'];c.yard=v>=.2;
      if(v<.2){set('well',320,320);for(const[x,y]of[[160,160],[480,160],[160,490],[480,490]])if(q()<.85)set('stall',x+q(24,-24),y+q(20,-20));lots(['barrel','crate'],4)}
      else if(v<.32){set('hall',320,230);set('fence',180,400);set('fence',460,400);lots(['oak'],2);lots(['barrel'],2)}
      else{for(const[x,y]of[[190,170],[450,170],[190,440],[450,440]])if(q()<.84)set(homes[q(3)|0],x+q(12,-12),y+q(18,-18));else set('oak',x,y);if(q()<.35)flat('mud');lots(['barrel','crate','fence','barrel'],2+q(3))}},
    waves:[{rat:3,moth:1},{rat:3,mud:1},{rat:3,mud:2,hollow:1},{hollow:3,rat:2,mud:1},{rat:4,hollow:3,toad:1},{hollow:3,beetle:1,rat:3},{hollow:3,toad:2,beetle:1,shade:.5},{beetle:2,rat:5,hollow:2,singer:.2},{beetle:3,hollow:3,toad:2,shade:1,singer:.3},{hollow:4,beetle:4,rat:4,shade:1.4,singer:.4}],bosses:[[180,'king'],[360,'chorister'],[600,'snuffer']]},
  wood:{name:'The drowned wood',at:[128,34],em:'oak',note:'Old trees standing in water. The brambles catch at your cloak and prick.',seed:37,hp:1.16,dmg:1.1,worth:1.4,key:-4,dark:'#04120ce2',ring:'mud',sky:'#e9a23b',
    tile:()=>meadow('#1d4433',['#193c2e','#234d39','#1b4035','#285540'],['#33694a','#153427','#447d50'],specks(['#8a5a2e','#a8702e','#6b4426'],90,5,3)),deco:[0,2,5,5,6],map:['#1d4433','#54492f'],
    road:{along:'y',half:36,step:16,f:y=>Math.sin(y*.0026)*140+Math.sin(y*.0061)*40,art:dirt,n:6},
    dye:{'#c79374':'#7fae5e','#94614f':'#557a44','#e8c0a0':'#c4e09a','#d9c4f2':'#f2dcb0','#9c7cc9':'#c98a4a','#6a4d8c':'#7a4a34','#ffe3ee':'#ffe9b8','#e06b8b':'#c9702e','#8fc46a':'#a88a4a','#4f8548':'#6b5230'},names:{queen:'The Owl Moth',king:'The Briar King'},
    kit:['oak','pine','stub','log','cabin','stone','shroom','crate','barrel','deadtree'],flats:['water','thorn'],
    build({q,c,set,lots,flat,lamp}){const y=q(470,170),x=P.road.f(c.y+y)+54;if(Math.floor(x/CH)===c.i)lamp(x-c.x,y);else if(q()<.5)lamp(q(520,120),q(520,120));
      if(q()<.5)flat('water');if(q()<.75)flat('thorn');if(q()<.4)flat('thorn');
      if(q()<.2){set('cabin',q(420,220),q(400,240));lots(['log','stub','crate','barrel'],4);lots(['pine'],2)}else{if(q()<.3)set('stone',q(500,140),q(500,140));lots(['oak','pine','oak','pine','shroom','stub','log','deadtree'],9+q(5))}lots(['crate'],q(2))},
    waves:[{moth:2,mud:1},{moth:3,mud:2},{mud:3,stump:.6,moth:2},{mud:3,hollow:2,stump:1},{moth:4,hollow:2,stump:1.4},{hollow:3,stump:2,mud:2},{hollow:3,toad:2,stump:2,singer:.25},{stump:2.4,moth:5,hollow:2,singer:.3},{beetle:2,hollow:3,stump:3,mourner:1,singer:.3},{hollow:4,beetle:3,stump:3,mourner:1.6,singer:.5}],bosses:[[180,'harrower'],[360,'king'],[600,'snuffer']]},
  ice:{name:'The frozen mere',at:[196,40],em:'lighthouse',note:'Black ice under the snow. You will not stop where you mean to.',seed:53,hp:1.22,dmg:1.12,worth:1.7,key:3,dark:'#0a1830d2',ring:'mud',sky:'#ffffff',
    tile:()=>meadow('#6f93a8',['#688ca1','#7a9eb2','#6c90a6','#84a8bb'],['#5f8399','#93b5c6','#a9c8d6'],specks(['#b4cfdc','#cfe3ec'],70,3,2)),deco:[7,7,8,6],map:['#6f93a8','#a4d2e8'],
    dye:{'#c79374':'#dcebf2','#94614f':'#9dbccd','#e8c0a0':'#ffffff','#d9c4f2':'#d8f0fb','#9c7cc9':'#7fb4d8','#6a4d8c':'#3f6f98','#ef9a4d':'#6fb8d8','#b55f35':'#3f7aa0','#ffdcae':'#dcf2fb','#48b0a4':'#5a7ad0','#2d7f7d':'#3a4f9a','#a2ecd9':'#c4d4ff','#2f6a6c':'#33457f','#ffe3ee':'#f4fbff','#e06b8b':'#8fc4e8','#8fc46a':'#8fd0ea','#4f8548':'#4a86ac'},names:{queen:'The Pale Moth',king:'The Frost King'},
    kit:['snowpine','crystal','boat','fishhut','lighthouse','snowman','crate','barrel','boulder'],flats:['ice','snow'],
    build({q,c,set,lots,flat,lamp}){if(q()<.6)lamp(q(560,80),q(560,80));const lake=q()<.7&&flat('ice',210);if(q()<.75)flat('snow');if(q()<.5)flat('snow');
      const v=q();if(v<.09)set('lighthouse',q(420,220),q(420,240));else if(lake&&v<.36)set('boat',lake.x-c.x,lake.y-c.y);else if(v<.62)set('fishhut',q(480,160),q(460,180));if(q()<.16)set('snowman',q(560,80),q(560,80));
      lots(['snowpine','snowpine','crystal','snowpine','boulder'],lake?3+q(3):5+q(4));lots(['crate','barrel'],q(3))},
    waves:[{moth:3,mud:1},{mud:2,moth:3},{mud:3,moth:2},{hound:.35,hollow:1,mud:3},{hound:.7,hollow:2,moth:3},{hollow:3,hound:.9,beetle:1},{hound:1.1,toad:2,hollow:3},{beetle:2,hound:1.4,hollow:3,mourner:.8},{beetle:3,hollow:3,toad:2,hound:1.4,mourner:1},{hollow:4,beetle:4,hound:2,mourner:1.4,orrery:.6}],bosses:[[180,'cinder'],[360,'queen'],[600,'snuffer']]},
  shore:{name:'The far shore',at:[250,96],em:'crypt',note:'Where the road comes out. Marsh gas burns here by itself, and does not care who stands in it.',seed:71,hp:1.38,dmg:1.22,worth:2,key:-5,dark:'#0c0618e2',ring:'hollow',sky:'#ff8f6a',vents:1,
    tile:()=>meadow('#3d3454',['#382f4d','#443a5d','#3a3150','#4a4066'],['#584c74','#2e2642','#6a5d88'],specks(['#2a2238','#5c5078'],60,4,2)),deco:[9,10,11,11,1],map:['#3d3454','#756a90'],
    road:{along:'x',half:44,step:32,f:()=>0,art:flags,n:6},
    dye:{'#c79374':'#8d82a6','#94614f':'#5c5078','#e8c0a0':'#c4bbd6','#d9c4f2':'#c9b0b8','#9c7cc9':'#8a5a70','#6a4d8c':'#4a2f44','#ef9a4d':'#c9705e','#b55f35':'#84404a','#48b0a4':'#8f6ab0','#2d7f7d':'#5c4080','#a2ecd9':'#e0c4f4','#2f6a6c':'#46306a','#ffe3ee':'#e8d8d0','#e06b8b':'#8a5a5c','#8fc46a':'#e0d6c4','#4f8548':'#9a8c80'},names:{queen:'The Ash Moth',king:'The Bone King'},
    kit:['column','broken','ruin','graveA','graveB','crypt','angel','abbey','urn','deadtree'],flats:['tar'],
    build({q,c,set,lots,flat,vent,lamp}){const x=q(520,120);if(c.j===-1&&q()<.8)lamp(x,CH-60);else if(c.j!==-1&&q()<.55)lamp(q(560,80),q(560,80));const v=q();
      if(v<.26){set('crypt',320,150);for(let a=0;a<4;a++)for(let b=0;b<3;b++)if(q()<.8)set(q()<.6?'graveA':'graveB',140+a*120+q(10,-10),290+b*110+q(8,-8));lots(['urn'],2)}
      else if(v<.42){set('abbey',320,170);for(const y of[300,420,540])for(const x of[190,450])if(q()<.85)set(q()<.6?'column':'broken',x,y);lots(['urn'],3)}
      else{if(q()<.6)flat('tar');lots(['ruin','column','broken','angel','ruin','deadtree','graveB'],5+q(4));lots(['urn'],1+q(3))}
      vent();if(q()<.7)vent();if(q()<.4)vent()},
    waves:[{moth:4,mud:1},{moth:3,mud:2},{hollow:1,candle:.3,mud:3},{hollow:3,candle:.7,mud:2,toad:.6},{hollow:3,moth:4,candle:1.4},{hollow:3,beetle:1,candle:1.6},{hound:2,toad:2,candle:1.6,hollow:2},{beetle:3,hollow:3,candle:2},{beetle:3,hollow:3,toad:2,hound:2,shade:1.2,singer:.3},{hollow:4,beetle:4,candle:3,hound:2,shade:1.6,singer:.4}],bosses:[[180,'queen'],[360,'drowned'],[600,'snuffer']]},
  yard:{name:'The forgotten cemetery',at:[52,40],em:'chapel',note:'Four hundred years of neighbours. Some of them have stopped lying down.',seed:97,hp:1.14,dmg:1.04,worth:1.6,key:-1,dark:'#0a0f16e0',ring:'hollow',sky:'#b9c9d8',
    tile:()=>meadow('#33473f',['#2e4139','#3a4f46','#304339','#40564c'],['#4f6a5a','#26362f','#64806c'],specks(['#5a6a62','#26342e'],50,3,2)),deco:[9,10,6,4,1],map:['#33473f','#6f7872'],
    road:{along:'y',half:36,step:16,f:y=>Math.sin(y*.0019)*110,art:gravel,n:6},
    dye:{'#e6ecdf':'#cfe0d4','#a9bdb8':'#8fa89c','#c79374':'#8a8f7a','#94614f':'#5f6654','#e8c0a0':'#b4baa0','#2f6a6c':'#3f4a5c','#48b0a4':'#7a8aa0','#2d7f7d':'#4a5a72'},
    kit:['graveA','graveB','tomb','chapel','railing','willow','deadtree','angel','wreath','crate'],flats:['mud'],
    build({q,c,set,lots,flat,lamp}){const y=q(470,170),x=P.road.f(c.y+y)+56;if(Math.floor(x/CH)===c.i)lamp(x-c.x,y);else if(q()<.55)lamp(q(520,120),q(520,120));const v=q();
      if(v<.2){set('chapel',320,210);lots(['railing','willow'],3);lots(['graveA','graveB'],6)}
      else if(v<.62){for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(q()<.72)set(q()<.7?'graveA':'graveB',110+a*138+q(12,-12),120+b*126+q(10,-10));set('railing',200,590);set('railing',440,590);lots(['tomb'],1)}
      else{lots(['tomb','willow','deadtree','angel','willow','graveA','railing'],6+q(4));if(q()<.6)flat('mud')}
      lots(['wreath','wreath','crate'],1+q(3))},
    waves:[{mud:2,moth:2},{hollow:1,moth:3,mud:2},{hollow:2,rat:3,mourner:.4},{hollow:3,mourner:.7,rat:2},{hollow:4,mourner:1,singer:.2},{hollow:3,shade:.6,mourner:1,singer:.25},{hollow:3,beetle:1.4,shade:1,singer:.3},{shade:1.4,mourner:2,hollow:3},{beetle:2,shade:1.6,hollow:3,singer:.4},{hollow:4,beetle:3,shade:2,mourner:2,singer:.5}],bosses:[[180,'queen'],[360,'gloam'],[600,'warden']]},
  vault:{name:'The drowned observatory',at:[262,36],em:'telescope',note:'Orrin put its best roof on the building with the holes in it. Then the sea came, and looked through them too.',seed:131,hp:1.45,dmg:1.25,worth:2.3,key:-7,dark:'#060a20dc',ring:'shade',sky:'#ffe9a8',
    tile:marble,deco:[1,8,8,6],map:['#28345c','#a88838'],
    dye:{'#d9c4f2':'#c4d4ff','#9c7cc9':'#6a7ad0','#6a4d8c':'#3a4490','#e6ecdf':'#c4d4f4','#a9bdb8':'#7a90c4','#ffe3ee':'#e0e8ff','#e06b8b':'#7a8ae0','#8fc46a':'#6ab4c4','#4f8548':'#3a6a90'},names:{queen:'The Star Moth',king:'The Tide King'},
    kit:['pillar','telescope','armillary','shelf','starjar','broken','angel'],flats:['water'],
    build({q,c,set,lots,flat,lamp}){if(q()<.7)lamp(q(560,80),q(560,80));const v=q();
      if(v<.3){for(const[x,y]of[[130,140],[320,120],[510,140],[130,500],[510,500]])if(q()<.88)set('pillar',x,y);set(q()<.5?'armillary':'telescope',320,320)}
      else if(v<.55){for(const y of[150,310,470])for(const x of[180,440])if(q()<.8)set('shelf',x,y);}
      else{flat('water');if(q()<.5)flat('water');lots(['pillar','broken','telescope','armillary','angel','pillar'],4+q(4))}
      lots(['starjar'],1+q(4))},
    waves:[{moth:4,mud:1},{moth:3,shade:.4,mud:2},{shade:.8,orrery:.25,moth:3},{shade:1.2,orrery:.6,hollow:2},{hollow:3,orrery:.9,shade:1.2},{shade:1.6,orrery:1.2,beetle:1,singer:.3},{shade:2,mourner:1.4,orrery:1.3,singer:.3},{beetle:2,shade:2,orrery:1.6,candle:1},{beetle:3,shade:2,orrery:1.8,mourner:2,singer:.4},{shade:3,orrery:2.6,beetle:3,mourner:2,singer:.6}],bosses:[[180,'king'],[360,'warden'],[600,'astrarch']]},
  cinder:{name:'The Cinder Fen',at:[150,126],em:'ruin',note:'A village that burned down and kept burning. The ash does not melt, and neither does the ground.',seed:149,hp:1.62,dmg:1.34,worth:3,key:4,dark:'#140b08e6',ring:'cinderimp',sky:'#ff9a5c',tier:'legendary',vents:1,ventCol:['#59331c','#ffb45c','#ff8f4d'],
    tile:()=>meadow('#33231d',['#2b1d16','#3d2a20','#241610','#463024'],['#6b4a34','#59331c','#7a5a3c'],specks(['#ffb45c','#ff8f4d','#8a5a34'],46,3,2)),deco:[5,8,6,2],map:['#33231d','#8a5a34'],
    road:{along:'x',half:34,step:16,f:x=>Math.sin(x*.0032)*150+Math.sin(x*.0074)*70,art:logs,n:6},
    dye:{'#c79374':'#caa27a','#94614f':'#7a4a34','#e8c0a0':'#e8c9a0','#ef9a4d':'#ff7a3c','#b55f35':'#a83c1e','#ffe3ee':'#ffd9a8','#e06b8b':'#c94f2e','#8fc46a':'#b08a4a','#4f8548':'#6b4a34'},names:{queen:'The Ash Queen'},
    kit:['hut','cart','ruin','broken','boulder','barrel','crate','deadtree','stub','urn','fence'],flats:['ember','tar'],
    build({q,c,set,lots,flat,vent,lamp}){const x=q(470,170),y=P.road.f(c.x+x)-60;if(Math.floor(y/CH)===c.j)lamp(x,y-c.y);else if(q()<.45)lamp(q(520,120),q(520,120));
      const v=q();if(v<.28){set('hut',q(430,210),q(400,220));lots(['barrel','crate','urn','fence'],4);lots(['fence'],2)}
      else if(v<.52){for(const[gx,gy]of[[150,160],[320,160],[490,160],[150,480],[320,480],[490,480]])if(q()<.88)set(q()<.5?'broken':'ruin',gx+q(12,-12),gy+q(12,-12));lots(['urn','barrel'],2)}
      else if(v<.72){for(const gx of[120,260,400,540]){set('fence',gx,q(500,140));if(q()<.5)set('fence',gx+80,q(500,140))}lots(['cart','stub','boulder'],3)}
      else lots(['ruin','broken','cart','deadtree','boulder','stub'],6+q(4));
      if(q()<.9)flat('ember');if(q()<.75)flat('ember');if(q()<.6)flat('tar');if(q()<.4)flat('tar');
      vent();if(q()<.8)vent();if(q()<.5)vent();lots(['stub','urn','barrel','boulder'],q(4))},
    waves:[{cinderimp:3,moth:2,mud:1},{cinderimp:4,mud:2,ashfang:.8,sparkimp:.6},{cinderimp:4,sparkimp:1.2,hollow:2,beetle:.8},{ashfang:1.8,cinderimp:4,sparkimp:1,hollow:2,beetle:1.2},{sparkimp:1.6,ashspitter:1.2,cinderimp:5,beetle:1.4,hound:.8},{ashfang:2.2,sparkimp:2,beetle:2,hollow:2,candle:1.2,singer:.3},{cinderimp:6,ashspitter:1.8,hound:1.8,beetle:2.2,singer:.4},{ashfang:2.6,sparkimp:2.4,cinderimp:5,beetle:2.4,hound:2,singer:.5},{ashspitter:2.2,cinderimp:6,beetle:3,mourner:1.6,singer:.6},{cinderimp:7,ashfang:3,sparkimp:2.6,ashspitter:2.4,beetle:3.4,singer:.8}],bosses:[[180,'cinder'],[360,'queen'],[600,'snuffer']]},
  glass:{name:'The Glass Wastes',at:[105,16],em:'armillary',note:'A desert paved with the observatory’s broken sky. It is slippery, and it cuts.',seed:167,hp:1.78,dmg:1.43,worth:3.6,key:-10,dark:'#0a1420dc',ring:'orrery',sky:'#cfe8ff',tier:'legendary',
    tile:marble,deco:[8,1,6,8],map:['#28345c','#cfd8e2'],
    dye:{'#d9c4f2':'#e8f2fa','#9c7cc9':'#a4c8dd','#6a4d8c':'#5f7f9e','#e6ecdf':'#f4fdff','#a9bdb8':'#bcd2e2','#ffe3ee':'#ffffff','#e0e8ff':'#eaf6ff','#e06b8b':'#9fc4e8','#8fc46a':'#b8d4e8','#4f8548':'#6f9eb8'},names:{warden:'The Mirror Warden'},
    kit:['pillar','shelf','telescope','armillary','starjar','broken','crystal','angel','boulder'],flats:['shards','snow'],
    build({q,c,set,lots,flat,lamp}){if(q()<.75)lamp(q(560,80),q(560,80));const lake=q()<.75&&flat('shards',210);if(q()<.7)flat('shards',150);if(q()<.5)flat('shards');const v=q();
      if(v<.45){for(const gy of[140,320,500])for(const gx of[140,320,500]){if(gx===320&&gy===320)continue;if(q()<.86)set(q()<.5?'shelf':'pillar',gx+q(10,-10),gy+q(10,-10))}set(q()<.5?'armillary':'telescope',320,320);if(q()<.5)set('boulder',q(500,140),q(500,140))}
      else if(v<.72){for(const[px,py]of[[140,140],[500,140],[140,500],[500,500],[320,140],[320,500]])if(q()<.85)set(q()<.6?'pillar':'crystal',px+q(16,-16),py+q(16,-16));lots(['broken','angel'],3)}
      else lots(['pillar','broken','telescope','crystal','shelf','boulder'],6+q(4));
      if(q()<.65)flat('snow');if(q()<.35)flat('snow');lots(['starjar','crystal'],1+q(4))},
    waves:[{shade:.8,orrery:.4,moth:3,mud:1},{shade:1.4,orrery:.8,moth:3,starspitter:.4},{shade:1.8,orrery:1.2,hollow:2,starspitter:.8},{orrery:1.6,shade:2,hound:1.4,hollow:2,starspitter:1},{shade:2.4,orrery:1.8,beetle:1.6,hollow:2,starspitter:1.4},{orrery:2.2,shade:2.6,mourner:1.6,singer:.4,starspitter:1.8},{shade:3,orrery:2.6,beetle:2.4,candle:1.4,singer:.5,starspitter:2.2},{orrery:3,shade:3.4,mourner:2,hound:2,singer:.6,starspitter:2.4},{shade:3.8,orrery:3.4,beetle:3,mourner:2.4,singer:.8,starspitter:2.8},{shade:4.6,orrery:4,beetle:3.4,mourner:2.8,singer:1,starspitter:3.2}],bosses:[[180,'chorister'],[360,'warden'],[600,'astrarch']]},
  throne:{name:'The Sunken Throne',at:[282,68],em:'abbey',note:'A cathedral with the sea inside it. The tide moves the furniture, and old kings.',seed:179,hp:1.95,dmg:1.55,worth:4.4,key:5,dark:'#060d18e6',ring:'shade',sky:'#7fd4e8',tier:'mythic',vents:1,ventCol:['#2a4a6b','#9fe8ff','#5fb0e8'],
    tile:()=>meadow('#24344d',['#1d2c42','#2c3f5c','#182638','#33486b'],['#4f7a8a','#3d6b7a','#5f8a96'],specks(['#9fe8ff','#5fb0e8','#cfd8e2'],54,3,2)),deco:[9,10,1,11],map:['#24344d','#5fb0e8'],
    road:{along:'x',half:38,step:32,f:x=>Math.sin(x*.0022)*110+Math.sin(x*.0055)*40,art:flags,n:6},
    dye:{'#c79374':'#9fb4c4','#94614f':'#5f7f9e','#e8c0a0':'#d9e8f2','#d9c4f2':'#9fc4dd','#9c7cc9':'#7aa8c4','#6a4d8c':'#4a6f92','#ef9a4d':'#6fb8d8','#b55f35':'#3f7aa0','#ffe3ee':'#eaf6ff','#e06b8b':'#7fb4d8','#8fc46a':'#6fa8b8','#4f8548':'#3a6f7a'},names:{snuffer:'The Drowned Snuffer',astrarch:'The Tide Astrarch'},
    kit:['column','broken','crypt','abbey','angel','pillar','urn','graveB','tomb'],flats:['water','tar'],
    build({q,c,set,lots,flat,vent,lamp}){const x=q(520,120);if(c.j===-1&&q()<.9)lamp(x,CH-60);else if(c.j!==-1&&q()<.65)lamp(q(560,80),q(560,80));const v=q();
      if(v<.34){set('abbey',320,190);for(const gy of[330,440,550])for(const gx of[130,240,400,510])if(q()<.86)set(q()<.6?'column':'broken',gx+q(10,-10),gy+q(10,-10));lots(['urn','tomb'],2)}
      else if(v<.6){set('crypt',320,180);for(let a=0;a<4;a++)for(let b=0;b<3;b++)if(q()<.84)set(q()<.6?'graveB':'tomb',150+a*115+q(10,-10),300+b*120+q(8,-8));lots(['urn'],1)}
      else{for(const[px,py]of[[140,150],[320,150],[500,150],[140,320],[320,320],[500,320],[140,500],[320,500],[500,500]])if(q()<.8)set(q()<.5?'pillar':'column',px+q(14,-14),py+q(14,-14));lots(['broken','angel','tomb','graveB'],4+q(4))}
      flat('water');if(q()<.75)flat('water');if(q()<.5)flat('water');if(q()<.65)flat('tar');if(q()<.35)flat('tar');vent();if(q()<.8)vent();if(q()<.45)vent();lots(['urn','graveB'],1+q(3))},
    waves:[{shade:1.2,moth:2,hollow:2,mud:1},{shade:1.8,candle:1.2,mud:2,hollow:2,singer:.2},{shade:2.2,orrery:1,hollow:3,candle:1.6,singer:.4},{hound:1.8,shade:2.4,beetle:1.6,hollow:3,singer:.5,gloomspitter:.8},{orrery:1.6,mourner:2,shade:2.8,hollow:3,candle:1.8,gloomspitter:1.2},{beetle:2.4,shade:3.2,singer:.8,hound:2.2,hollow:3,gloomspitter:1.6,starspitter:.8},{gloomspitter:1.8,starspitter:1.4,shade:3.4,orrery:2.2,mourner:2.2,singer:.8},{shade:3.8,beetle:3.4,orrery:2.8,singer:1,hound:2.8,gloomspitter:2.2,starspitter:1.6},{gloomspitter:2.6,starspitter:2,graveimp:2.4,mourner:2.8,shade:4,singer:1,beetle:3},{shade:5,orrery:3.6,gloomspitter:3,starspitter:2.4,beetle:3.8,mourner:3,singer:1.2,hound:2.4}],bosses:[[180,'warden'],[360,'astrarch'],[600,'snuffer']]}
};
// The newer creatures join the procession partway through each night (minute index, weight).
const WAVEADD={marsh:[['reedling',3,1.2],['cinderimp',4,.8],['ashspitter',8,.5],['goblin',2,1.2],['zombie',5,.8]],town:[['ashfang',5,1.5],['sparkimp',7,1],['ashspitter',9,.8],['goblin',3,1.4],['skarcher',6,.7],['zombie',7,.8]],wood:[['mirefrog',5,1],['reedling',6,1.2],['brambletoad',7,.8],['goblin',4,1],['wyvern',8,.35]],ice:[['rimebat',4,2],['frostling',5,1.5],['frostspitter',6,.8],['zombie',4,1],['troll',8,.25]],shore:[['sparkimp',4,1.2],['ashfang',6,1.5],['ashspitter',8,1],['zombie',3,1.2],['skarcher',7,.8],['troll',9,.3]],yard:[['graveimp',4,2],['brambletoad',6,.7],['gloomspitter',8,.8],['zombie',2,1.4],['skarcher',5,.9],['mage',8,.5]],vault:[['duskbat',4,2],['starspitter',4,.5],['gloomspitter',6,.8],['mage',5,.8],['skarcher',7,.8],['wyvern',9,.35]],cinder:[['ashfang',3,1.5],['sparkimp',5,1.2],['ashspitter',7,.8],['goblin',4,1],['mage',7,.7],['troll',9,.35]],glass:[['starspitter',4,1.2],['duskbat',5,1.5],['gloomspitter',8,.8],['skarcher',5,.9],['mage',6,.8],['wyvern',8,.4]],throne:[['gloomspitter',3,1.2],['starspitter',5,1],['graveimp',6,1],['ashspitter',8,.7],['zombie',2,1.2],['mage',5,.9],['troll',7,.45],['wyvern',8,.4]]};
for(const k in WAVEADD)for(const[kind,from,w]of WAVEADD[k])for(let i=from;i<PLACES[k].waves.length;i++)PLACES[k].waves[i][kind]=(PLACES[k].waves[i][kind]||0)+w;
// Early pressure: every map gets a bomber and a ranged threat from minute 0.
const EARLY={marsh:[['candle',.7],['toad',.5]],town:[['candle',.7],['toad',.6]],wood:[['candle',.6],['toad',.5]],yard:[['candle',.6],['toad',.4]],ice:[['candle',.6],['frostspitter',.5]],shore:[['candle',.8],['ashspitter',.6]],vault:[['candle',.5],['orrery',.5]],cinder:[['candle',.8],['ashspitter',.7]],glass:[['candle',.6],['starspitter',.6]],throne:[['candle',.8],['gloomspitter',.6]]};
for(const k in EARLY)for(const[kind,w]of EARLY[k])for(let i=0;i<3&&i<PLACES[k].waves.length;i++)PLACES[k].waves[i][kind]=(PLACES[k].waves[i][kind]||0)+w;
const ROUTE=Object.keys(PLACES);let P=PLACES.marsh; // the place being walked
for(const k in PLACES){PLACES[k].id=k;ICO['@'+k]=emblem(PLACES[k].em).toDataURL()}for(const a of['barrel','houseA'])ICO[a]=emblem(a).toDataURL();ICO.beam=emblem('lighthouse').toDataURL();
const opened=k=>goalsMet(MAPS[k].open,save.n)||(save.maps[k]?.best||0)>0;
const opens=k=>MAPS[k].open.map(g=>goalState(g,save.n)).map(s=>s.text+(s.goal>1&&!s.done?` (${s.goal>=300?mmss(s.now):N(s.now)+' of '+N(s.goal)})`:'')).join('. ');
const bossName=k=>(G&&P.names?.[k])||FOES[k].name;
// Creatures wear the colours of the place.
const spr=k=>P.dye?once('s-'+P.id+k,()=>{const el=k.endsWith('+'),b=el?k.slice(0,-1):k;return dyed(P.dye,()=>castOf(b,el))}):SPR[k];
const ground0=()=>once('g-'+P.id,P.tile),yard0=()=>once('y-'+P.id,P.yard),slab=n=>once('r-'+P.id+n,()=>P.road.art(n));
function prep(id){P=PLACES[id]||PLACES.marsh;LAND.clear();wayAt=-9;ground0();if(P.yard)yard0();if(P.road)for(let n=0;n<P.road.n;n++)slab(n);for(const a of[...P.kit,'shrine','menhir']){look(a);if(THINGS[a].home)look(a,1)}rubble(0);rubble(1);
  for(const k of P.flats)for(const r of SIZES[k])for(const s of[1,2,3])blobArt(k,r,s);const seen=new Set(P.waves.flatMap(w=>Object.keys(w)));for(const k of[...seen,'bat',P.ring,MINI_AT[P.id],...P.bosses.map(b=>b[1])])spr(k)}
const SIZES={water:[90,130,170],mud:[70,100],tar:[80,120],ice:[170,210],snow:[80,120],thorn:[70,100],ember:[80,120],shards:[130,170,210]};

// The land is made in squares of 640 units and comes out the same way every time. Nothing solid stands within 40 units of
// the side of its square, so anything that walks only has to look at the square it is standing in.
const CH=640,LAND=new Map(),GAP=52;
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const onRoad=(x,y,m=0)=>P.road&&(P.road.along==='x'?Math.abs(y-P.road.f(x))<P.road.half+m:Math.abs(x-P.road.f(y))<P.road.half+m);
// Forgetting the whole land at once makes the next steps rebuild it in one hitch: drop only the squares farthest away.
function evictLand(){const px=(G?.x||0)/CH,py=(G?.y||0)/CH,far=[];for(const[k,c]of LAND)far.push([(c.i-px)**2+(c.j-py)**2,k]);far.sort((a,b)=>b[0]-a[0]);for(let n=0;n<120&&far.length;n++)LAND.delete(far[n][1])}
function square(i,j){const key=gk(i,j);let c=LAND.get(key);if(c)return c;if(LAND.size>400)evictLand();if(i>=990){c={i,j,x:i*CH,y:j*CH,solid:[],flat:[],vents:[],lamp:null,yard:false};LAND.set(key,c);if(i===1000&&!j)roomLand(c);return c}
  const r=seeded(hash(i*7+P.seed,j*13-P.seed)*4294967296|0),q=(a=1,b=0)=>b+r()*(a-b);c={i,j,x:i*CH,y:j*CH,solid:[],flat:[],vents:[],lamp:null,yard:false};LAND.set(key,c);
  const set=(a,x,y)=>{const t=THINGS[a],w=t.r||t.w,h=t.r||t.h;if(!(x-w>=40&&x+w<=600&&y-h>=40&&y+h<=600))return null;const X=c.x+x,Y=c.y+y;
    if(Math.hypot(X,Y)<150+w)return null;for(const o of[-w,0,w])if(onRoad(X+o,Y,h+14)||onRoad(X+o,Y-h,14)||onRoad(X+o,Y+h,14))return null;
    const l=c.lamp;if(l&&Math.max(Math.abs(l.x-X)-w,Math.abs(l.y-Y)-h)<36)return null;for(const s of c.solid)if(Math.max(Math.abs(s.x-X)-w-(s.r||s.w),Math.abs(s.y-Y)-h-(s.r||s.h))<GAP)return null;for(const v of c.vents)if(Math.hypot(v.x-X,v.y-Y)<w+60)return null;
    const k=i+','+j+','+c.solid.length,s={k,a,c,x:X,y:Y,r:t.r,w:t.w,h:t.h,tall:t.tall,home:t.home,brk:t.brk,f:1,gone:!!G?.broke[k]};c.solid.push(s);return s};
  const lots=(l,n)=>{for(let i=0;i<Math.floor(n);i++){const a=l[q(l.length)|0];for(let t=0;t<5&&!set(a,q(590,50),q(590,50));t++);}};
  const flat=(k,R)=>{const l=SIZES[k],rx=R||l[q(l.length)|0],s=1+(q(3)|0),x=c.x+q(CH-rx*1.18,rx*1.18),y=c.y+q(CH-rx*.82,rx*.82);if(Math.hypot(x,y)<rx+130||c.yard&&(rx>120))return null;const f={k,x,y,rx,ry:rx*.68,s};c.flat.push(f);return f};
  const lamp=(x,y)=>{if(i||j)c.lamp={k:i+','+j,x:c.x+x,y:c.y+y}};
  const vent=()=>{for(let t=0;t<6;t++){const x=c.x+q(560,80),y=c.y+q(560,80);if(Math.hypot(x,y)>220&&!onRoad(x,y,20)&&c.solid.every(s=>Math.max(Math.abs(s.x-x)-(s.r||s.w),Math.abs(s.y-y)-(s.r||s.h))>26)&&c.vents.every(v=>Math.hypot(v.x-x,v.y-y)>170)){c.vents.push({x,y,ph:q(GAS)});return}}};
  const site=G?.sites?.get(key);if(site)layout(site,{q,c,set,lots,lamp});else P.build({q,c,set,lots,flat,vent,lamp});return c}
const landAt=(x,y)=>square(Math.floor(x/CH),Math.floor(y/CH));
function eachLand(mx,my,fn){for(let j=Math.floor((G.y-my)/CH);j<=(G.y+my)/CH;j++)for(let i=Math.floor((G.x-mx)/CH);i<=(G.x+mx)/CH;i++)fn(square(i,j))}
const inYard=(c,x,y)=>c.yard&&x>c.x+62&&x<c.x+578&&y>c.y+62&&y<c.y+578;
function groundAt(x,y){if(onRoad(x,y))return'road';const c=landAt(x,y);if(x>=990*640)return'';if(P.yard&&!inYard(c,x,y))return'road';
  for(let i=c.flat.length;i--;){const p=c.flat[i],dx=(x-p.x)/p.rx,dy=(y-p.y)/p.ry,d=dx*dx+dy*dy;if(d<1.45&&d<wob(Math.atan2(dy,dx),p.s)**2*.95)return p.k}return''}

// Moves a round thing out of whatever solid it stands in. Gives back what it met; NX and NY point the way out.
let NX=0,NY=0;
function shove(o,dy,r){const c=landAt(o.x,o.y+dy);let hit=null;
  for(const s of c.solid){if(s.gone)continue;const dx=o.x-s.x,ey=o.y+dy-s.y;let nx,ny,p;
    if(s.r){const R=s.r+r,d=dx*dx+ey*ey;if(d>=R*R)continue;const l=Math.sqrt(d);nx=l>.01?dx/l:1;ny=l>.01?ey/l:0;p=R-l}
    else{const ax=dx-clamp(dx,-s.w,s.w),ay=ey-clamp(ey,-s.h,s.h),d=ax*ax+ay*ay;if(d>=r*r)continue;
      if(d>.0001){const l=Math.sqrt(d);nx=ax/l;ny=ay/l;p=r-l}else{const px=s.w+r-Math.abs(dx),py=s.h+r-Math.abs(ey);if(px<py){nx=dx<0?-1:1;ny=0;p=px}else{nx=0;ny=ey<0?-1:1;p=py}}}
    if(o===G&&s.brk){smash(s);continue}o.x+=nx*p;o.y+=ny*p;NX=nx;NY=ny;hit=s}
  return hit}
const free=(x,y,r=18)=>{const o={x,y};for(let i=0;i<3&&shove(o,0,r);i++);return o}; // the nearest open spot
const blocked=(x,y)=>{for(const s of landAt(x,y).solid)if(s.tall&&!s.gone&&(s.r?(x-s.x)**2+(y-s.y)**2<s.r*s.r:Math.abs(x-s.x)<s.w&&Math.abs(y-s.y)<s.h))return s;return null};
// The way round: steps to the player from every spot nearby, worked out four times a second and shared by everything that walks.
const within=(x,y,m)=>landAt(x,y).solid.some(s=>!s.gone&&(s.r?(x-s.x)**2+(y-s.y)**2<(s.r+m)**2:Math.abs(x-s.x)<s.w+m&&Math.abs(y-s.y)<s.h+m));
const FC=24,FN=96,WAY=new Uint16Array(FN*FN),WAYQ=new Int32Array(FN*FN);let wayX=0,wayY=0,wayAt=-9;
function wayfind(){wayAt=G.t;wayX=Math.floor(G.x/FC)-FN/2;wayY=Math.floor((G.y+8)/FC)-FN/2;WAY.fill(65534);const m=13,span=FN*FC/2;
  eachLand(span,span,c=>{for(const s of c.solid){if(s.gone)continue;const w=(s.r||s.w)+m,h=(s.r||s.h)+m,x0=Math.max(0,Math.ceil((s.x-w)/FC-.5)-wayX),x1=Math.min(FN-1,Math.floor((s.x+w)/FC-.5)-wayX),y0=Math.max(0,Math.ceil((s.y-h)/FC-.5)-wayY),y1=Math.min(FN-1,Math.floor((s.y+h)/FC-.5)-wayY);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(s.r){const dx=(x+wayX+.5)*FC-s.x,dy=(y+wayY+.5)*FC-s.y;if(dx*dx+dy*dy>w*w)continue}WAY[y*FN+x]=65535}}});
  const mid=FN/2*FN+FN/2;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const x=(wayX+FN/2+i+.5)*FC,y=(wayY+FN/2+j+.5)*FC;if(!within(x,y,2))WAY[mid+j*FN+i]=65534} // the player may be leaning on a wall
  let a=0,b=1;WAYQ[0]=mid;WAY[mid]=0;while(a<b){const k=WAYQ[a++],d=WAY[k]+1,x=k%FN;if(x>0&&WAY[k-1]===65534){WAY[k-1]=d;WAYQ[b++]=k-1}if(x<FN-1&&WAY[k+1]===65534){WAY[k+1]=d;WAYQ[b++]=k+1}if(k>=FN&&WAY[k-FN]===65534){WAY[k-FN]=d;WAYQ[b++]=k-FN}if(k<FN*FN-FN&&WAY[k+FN]===65534){WAY[k+FN]=d;WAYQ[b++]=k+FN}}}
// Points e.wx, e.wy at the next step of the way. False when there is no way to follow.
function follow(e){if(Math.abs(G.t-wayAt)>.25)wayfind();const ey=e.y+e.r*.5,x=Math.floor(e.x/FC)-wayX,y=Math.floor(ey/FC)-wayY;if(x<1||y<1||x>FN-2||y>FN-2)return false;const k=y*FN+x;let best=WAY[k],bx=0,by=0;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const v=WAY[k+j*FN+i];if(v>=65534||i&&j&&(WAY[k+i]>65534||WAY[k+j*FN]>65534)&&WAY[k]<65534)continue;const q=v+(i&&j?.4:0);if(q<best){best=q;bx=i;by=j}}
  if(!bx&&!by)return false;const dx=(x+wayX+bx+.5)*FC-e.x,dy=(y+wayY+by+.5)*FC-ey,l=Math.hypot(dx,dy)||1;e.wx=dx/l;e.wy=dy/l;e.steps=best;return true}
function fell(s){s.gone=true;G.broke[s.k]=1;const w=s.r||s.w;burst(s.x,s.y-10,s.brk?10:24,s.brk?'#c98d52':'#b3a58f',s.brk?170:260,420);puff(s.x,s.y,s.brk?3:9,'#8a827c');sfx(s.brk?'smash':'crash',.05,s.x);if(w>40){G.shake=Math.max(G.shake,.3);for(let i=0;i<5;i++)puff(s.x+rnd(w,-w),s.y+rnd(10,-30),3,'#8a827c')}}
function smash(s){fell(s);save.st.barrels++;tell({t:'barrel'});if(Math.random()<.4)drop('glass',s.x+10,s.y);const r=Math.random(),n=1+(Math.random()*3|0);if(r<.48)for(let i=0;i<n;i++)drop('coin',s.x+rnd(18,-18),s.y+rnd(12,-12));else if(r<.62)lantern(s.x,s.y,false);else if(r<.66)drop('lure',s.x,s.y);else if(r<.69)drop('bomb',s.x,s.y);else for(let i=0;i<4;i++)gem(s.x+rnd(16,-16),s.y+rnd(12,-12),1+(G.t/150|0))}
function crush(x,y,r){for(let j=Math.floor((y-r)/CH);j<=(y+r)/CH;j++)for(let i=Math.floor((x-r)/CH);i<=(x+r)/CH;i++)for(const s of square(i,j).solid)if(!s.gone&&Math.max(Math.abs(s.x-x)-(s.r||s.w),Math.abs(s.y-y)-(s.r||s.h))<r)fell(s)}
// Marsh gas: quiet, then it hisses, then it burns everyone near it.
const GAS=6.4,ventAt=v=>(G.t+v.ph)%GAS;
function ventStep(dt){eachLand(VW/2+80,VH/2+80,c=>{for(const v of c.vents){const p=ventAt(v);if(p<4.6){v.lit=0;continue}if(p<5.6){if(Math.random()<dt*14)G.bits.push({x:v.x+rnd(26,-26),y:v.y+rnd(12,-12),vx:0,vy:rnd(-30,-70),g:0,t:.5,col:pick(P.ventCol?P.ventCol.slice(1):['#b4ff9a','#8fd0ff'])});continue}
  if(!v.lit){v.lit=1;sfx('gas',.1,v.x);near(v.x,v.y,60,(e,dx,dy)=>hurt(e,16*hpScale(G.t),'gas',dx,dy,140));if(Math.hypot(G.x-v.x,G.y+8-v.y)<62){strike(9);if(mode!=='play')return}}}})}
function walked(mx,my,pace,dt){const g=G.gr=groundAt(G.x,G.y+14),v=pace*(PACE[g]||1);
  if(g==='ice'||g==='shards'){const k=1-Math.exp(-2.3*dt);G.vx+=(mx*v*1.1-G.vx)*k;G.vy+=(my*v*1.1-G.vy)*k}else{const k=1-Math.exp(-(mx||my?17:22)*dt);G.vx=(G.vx||0)+(mx*v-(G.vx||0))*k;G.vy=(G.vy||0)+(my*v-(G.vy||0))*k;if(!mx&&!my&&Math.hypot(G.vx,G.vy)<4)G.vx=G.vy=0} // a moment to get going, and a shorter one to stop
  if((g==='thorn'||g==='ember'||g==='shards')&&(mx||my)){const dm=g==='ember'?4:g==='shards'?1.5:2.5;G.hp=Math.max(Math.min(G.hp,1),G.hp-dm*dt);if(Math.random()<dt*7)G.bits.push({x:G.x+rnd(10,-10),y:G.y+16,vx:rnd(50,-50),vy:rnd(-20,-70),g:260,t:.35,col:g==='ember'?'#ffb45c':g==='shards'?'#dfe9f2':pick(['#79bd7c','#ff6f7d'])})}
  G.x+=G.vx*dt;G.y+=G.vy*dt;G.bump=shove(G,12,11);if(G.bump){const n=G.vx*NX+G.vy*NY;if(n<0){G.vx-=n*NX;G.vy-=n*NY}G.wallX=NX;G.wallY=NY}}
const STEPCOL={water:'#8fd6d3',snow:'#f4fafc',ice:'#dff4fb',road:'#8fa8a4',tar:'#5c4a72',mud:'#7f6650',thorn:'#5a9a5c',ember:'#ff9a4d',shards:'#e8f2fa'};

