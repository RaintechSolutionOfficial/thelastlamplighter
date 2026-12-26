/* ---------- what each place is made of ---------- */
// land: the ground (a is the common one, a2 a patchwork over it, b a ledge you step up on), what runs through it, and its footpaths.
// quarters: a place falls into neighbourhoods about three squares wide, each with its own idea and one landmark at its heart.
// traps: what waits there, and how often a square has one.
const rowsOf=(o,a,xs,ys,p=.85,j=10)=>{for(const y of ys)for(const x of xs)if(o.q()<p)o.set(Array.isArray(a)?a[o.q(a.length)|0]:a,x+o.q(j,-j),y+o.q(j,-j))};
const ringOf=(o,a,n,r,x=320,y=320,p=.9)=>{for(let i=0;i<n;i++)if(o.q()<p)o.set(Array.isArray(a)?a[i%a.length]:a,x+Math.cos(i/n*TAU)*r,y+Math.sin(i/n*TAU)*r*.86)};
const groveOf=(o,l,n,r=150)=>{const x=o.q(450,190),y=o.q(450,190);for(let i=0;i<n;i++){const a=i*2.4+o.q(.5),d=r*Math.sqrt((i+.4)/n);o.set(l[o.q(l.length)|0],x+Math.cos(a)*d,y+Math.sin(a)*d)}};
// A lamp beside the road where the road crosses this square, or now and then one out in the open.
const lampBy=(o,p)=>{const r=P.road,{q,c}=o;if(r){const t=q(470,170),al=r.along==='x',m=al?r.f(c.x+t)-r.half-20:r.f(c.y+t)+r.half+18;if(Math.floor(m/CH)===(al?c.j:c.i))return al?o.lamp(t,m-c.y):o.lamp(m-c.x,t)}if(q()<p)for(let n=0;n<6&&!c.lamp;n++)o.lamp(q(540,100),q(540,100))};
const COUNTRY={
  marsh:{land:{soil:{a:turf(['#1f5150','#1a4546','#28605a'],[['#33756a','#4f9a80'],['#17403f','#33756a']]),a2:earth(['#2d4a3c','#243d35','#3a5a45'],[['#6d8d8b','#22343a'],['#4a6c6d','#1b2c30']],[[150,[['#5a7a4a','#8aa860']],TUFT]]),b:turf(['#35705a','#2c6050','#458466'],[['#5fa878','#8ed08a'],['#285a4a','#5fa878']],[[36,[['#ffdf94','#e9a23b'],['#ff8f86','#ffdf94']],LEAF]],700),trail:earth(['#6a5540','#574433','#7f6850'],[['#9a8464','#443426']])},
      a2:{s:420,at:.56},b:{s:560,at:.6},trail:{s:1450,w:19},wall:['#5a4a38','#33291f'],rim:'#8ed08a',wet:[{k:'water',run:1,s:1900,w:42,n:7},{k:'water',s:700,at:.765,n:8}],afloat:{water:[12,12,13]},bank:[3,13,3,1]},deco:[0,1,2,3,3,4,22],
    kit:['hut','deadtree','boulder','cart','stub','barrel','crate','fence','log','mill','jetty','stilts','willow'],traps:[['snare',.26],['spikes',.12]],lamps:.5,common:[['deadtree','boulder','stub','log'],1.6],
    quarters:[
      o=>{o.heart?o.set('mill',320,250):o.set('hut',o.q(430,210),o.q(300,200));rowsOf(o,'fence',[170,320,470],[500],.7,14);o.lots(['cart','barrel','crate','barrel'],3);o.lots(['hut','stub'],o.q(2))},
      o=>{o.lots(['jetty','stilts','jetty'],o.heart?3:1+o.q(2));o.flat('water');o.lots(['log','stub','willow'],2+o.q(3));o.lots(['crate','barrel'],1+o.q(2))},
      o=>{groveOf(o,['deadtree','willow','deadtree','stub'],o.heart?8:5,190);if(o.q()<.6)o.flat('water');o.lots(['log','boulder'],1+o.q(3));o.lots(['barrel'],o.q(2))},
      o=>{o.heart?ringOf(o,'boulder',6,190):groveOf(o,['boulder','boulder','deadtree','log'],5,170);o.lots(['cart','stub','deadtree'],1+o.q(2));o.lots(['crate','barrel'],o.q(3))}]},
  town:{yard:1,land:{soil:{a:turf(['#2c5244','#25473b','#386350'],[['#3f7a5c','#6aa878'],['#1f4036','#3f7a5c']],[[40,[['#ffdf94','#ff8f86'],['#f0f7fa','#ffdf94']],LEAF]]),a2:earth(['#57483a','#4a3c30','#685746'],[['#8d7f6c','#372c23']]),street:courses(16,8,'#2b363f','#73828c','#3d4a54',['#55646f','#5d6c76','#4e5c67','#647079'],{wear:.03}),plaza:courses(32,32,'#39454f','#8d9a9f','#4d5a64',['#6a7780','#74818a','#62707a','#7f8a8c'],{crack:'#46525c'})},
      a2:{s:300,at:.55},wall:['#4a5862','#2b363f'],rim:'#9aa8a8',wet:[{k:'water',canal:4,w:36,n:7}],hue:{water:['#8d9a9f','#2c5566','#1d3f52','#7fb0c0']},afloat:{water:[12]},bank:[]},deco:[4,4,5,0,2],
    kit:['houseA','houseB','houseC','hall','well','stall','barrel','crate','fence','oak','clock','fountain','tavern','hedge'],traps:[['jet',.34],['spikes',.2]],common:[['barrel','crate','fence'],1],
    quarters:[
      o=>{o.c.yard=true;const h=['houseA','houseB','houseC','houseA','tavern'],k=()=>h[o.q(h.length)|0];o.set(k(),o.q(210,180),200);o.set(k(),o.q(460,430),200);if(o.q()<.6)o.set(k(),o.q(230,180),455);if(o.q()<.6)o.set(k(),o.q(460,420),455);o.lots(['fence','barrel','crate','oak'],3)},
      o=>{if(!o.heart&&o.q()<.6)return P.quarters[0](o);o.c.yard=o.c.plaza=true;o.set(o.heart?'clock':o.q()<.5?'fountain':'well',320,320);rowsOf(o,'stall',[160,480],[170,480],.85,18);o.lots(['barrel','crate','crate'],3+o.q(2))},
      o=>{o.c.yard=true;if(o.heart){o.set('fountain',320,320);ringOf(o,'hedge',4,170)}else rowsOf(o,'hedge',[190,450],[180,330,480],.6,8);o.lots(['oak','oak','fence','oak'],3+o.q(3));if(o.q()<.6)o.flat('mud',70);o.lots(['barrel'],1)},
      o=>{o.c.yard=true;o.heart||o.q()<.12?o.set('hall',320,300):(o.set('houseB',o.q(300,200),250),o.set('houseC',o.q(500,460),o.q(440,260)));if(o.q()<.7)o.flat('mud');o.lots(['stall','oak','fence'],2);o.lots(['barrel','crate'],1+o.q(3))}],always:o=>{if(o.q()<.88)o.lamp(40,40)}},
  wood:{land:{soil:{a:turf(['#1d4433','#183a2c','#26543e'],[['#33694a','#55925c'],['#153427','#33694a']],[[70,[['#a8702e','#6b4426'],['#c9702e','#8a5a2e']],LEAF]],760),a2:earth(['#4a3b28','#3d3020','#5c4a32'],[['#7a6a4a','#2c2217']],[[330,[['#c9702e','#8a4a22'],['#e9a23b','#a8702e'],['#8a5a2e','#5c3a1e']],LEAF]],60),b:turf(['#2f6242','#27543a','#3d7650'],[['#5a9a5c','#8fc46a'],['#234a34','#5a9a5c']],[],800),trail:earth(['#54492f','#453b27','#685a3c'],[['#8a7450','#372e1e']])},
      a2:{s:380,at:.52},b:{s:480,at:.58},trail:{s:1450,w:20},wall:['#4a3b28','#271e14'],rim:'#8fc46a',wet:[{k:'water',run:1,s:2100,w:32,n:7},{k:'water',s:600,at:.79,n:8}],hue:{water:['#4a8a6a','#1d4f48','#143b3a','#6fb89a']},afloat:{water:[12,12,5]},bank:[0,3,0]},deco:[0,2,5,5,6,0,2,22],
    kit:['oak','pine','stub','log','cabin','stone','shroom','crate','barrel','deadtree','elder','treehouse','totem'],traps:[['snare',.32],['dart',.2],['fall',.16]],lamps:.55,common:[['oak','pine','pine','deadtree','stub'],3.6],
    quarters:[
      o=>{if(o.heart)o.set('elder',320,300);groveOf(o,['oak','pine','oak','pine','stub'],8,230);if(o.q()<.7)o.flat('thorn');o.lots(['oak','shroom','log'],3);o.lots(['crate'],o.q(2))},
      o=>{if(o.heart)o.set('treehouse',320,300);else if(o.q()<.6)o.set('cabin',o.q(420,220),o.q(400,240));o.lots(['log','stub','crate','barrel'],4);o.lots(['pine','oak'],3+o.q(2))},
      o=>{ringOf(o,['shroom','shroom','stub'],o.heart?9:6,170);if(o.heart)o.set('stone',320,320);o.lots(['oak','deadtree','pine'],2+o.q(3));if(o.q()<.6)o.flat('water');if(o.q()<.6)o.flat('thorn')},
      o=>{o.set('totem',o.q(420,220),o.q(420,220));if(o.heart)ringOf(o,'stone',5,200);o.lots(['deadtree','stone','oak','log'],4+o.q(3));o.flat('thorn');if(o.q()<.5)o.flat('thorn')}]},
  ice:{land:{soil:{a:drift(['#7d9fb4','#6f93a8','#93b5c6'],'#ffffff'),a2:drift(['#a9c3d3','#93b2c4','#c4d8e4'],'#ffffff'),b:drift(['#dcebf2','#c0d6e2','#f4fafc'],'#ffffff'),trail:earth(['#8a9aa4','#74858f','#a4b4bd'],[['#c4d2da','#5f707a']])},
      a2:{s:420,at:.5},b:{s:520,at:.6},trail:{s:1450,w:17},wall:['#a9c9da','#6a93ac'],rim:'#ffffff',wet:[{k:'ice',s:820,at:.68,n:7},{k:'water',run:1,s:1900,w:17,n:9}],hue:{water:['#cfe6f0','#2f6a86','#1c4a66','#9fd0e4']},afloat:{ice:[23,19],water:[]},bank:[7]},deco:[7,7,8,6,7],
    kit:['snowpine','crystal','boat','fishhut','lighthouse','snowman','crate','barrel','boulder','igloo','wreck','icearch'],traps:[['fall',.36],['spikes',.2]],lamps:.6,common:[['snowpine','snowpine','boulder','crystal'],2.6],
    quarters:[
      o=>{groveOf(o,['snowpine','snowpine','snowpine','boulder'],o.heart?9:6,210);if(o.q()<.7)o.flat('snow');if(o.q()<.3)o.set('snowman',o.q(540,100),o.q(540,100));o.lots(['crate','barrel'],o.q(2))},
      o=>{if(o.heart)o.set('lighthouse',320,320);o.set(o.q()<.5?'fishhut':'igloo',o.q(200,160),o.q(460,180));o.set(o.q()<.5?'igloo':'fishhut',o.q(480,440),o.q(460,180));o.lots(['crate','barrel','barrel','snowpine'],3+o.q(2));if(o.q()<.6)o.flat('snow')},
      o=>{o.set(o.heart?'wreck':o.q()<.35?'boat':'boulder',320,320);o.flat('ice',o.heart?0:210);o.lots(['crystal','crate','barrel','boulder'],2+o.q(3))},
      o=>{o.heart||o.q()<.22?o.set('icearch',320,300):o.lots(['crystal'],1);ringOf(o,'crystal',o.heart?6:4,200,320,330,.8);o.lots(['snowpine','crystal'],2+o.q(2));if(o.q()<.6)o.flat('snow')}]},
  shore:{land:{soil:{a:drift(['#3d3454','#362d4b','#4a4066'],'#8d7fa8'),a2:earth(['#453a56','#392f49','#554968'],[['#8d82a6','#2a2238'],['#d8cfe0','#5c5078']]),b:courses(32,16,'#2e2642','#756a90','#403658',['#574c70','#615580','#4f4568'],{gone:.1,bare:'#3a3150',crack:'#2e2642'}),trail:earth(['#6a5f80','#584e6c','#7f7496'],[['#a99bc4','#3a3150']])},
      a2:{s:460,at:.52},b:{s:560,at:.6},trail:{s:1450,w:18},wall:['#5c5078','#2a2238'],rim:'#a99bc4',wet:[{k:'water',s:1050,at:.74,n:7},{k:'tar',s:460,at:.84,n:8}],hue:{water:['#c9a0b8','#574a80','#3a3062','#ff9a8a']},afloat:{water:[20],tar:[20]},bank:[9,24,24,11]},deco:[9,10,11,11,1,20],
    kit:['column','broken','ruin','graveA','graveB','crypt','angel','abbey','urn','deadtree','ribs','gallows','brazier'],traps:[['dart',.3],['blade',.26]],lamps:.6,common:[['column','broken','graveB','deadtree'],2.8],vents:[1,.6,.3],
    quarters:[
      o=>{o.set(o.heart?'crypt':'angel',320,150);rowsOf(o,['graveA','graveB','graveA'],[140,260,380,500],[290,400,510],.75,9);o.lots(['urn'],2)},
      o=>{if(o.heart){o.set('abbey',320,190);rowsOf(o,['column','broken'],[190,450],[330,440,540],.85,6)}else{rowsOf(o,['column','broken','ruin'],[150,320,490],[170,470],.75,18)}o.set('brazier',320,o.heart?440:320);o.lots(['urn'],1+o.q(3))},
      o=>{o.set('ribs',320,o.q(350,280));if(o.heart)o.set('ribs',320,500);if(o.q()<.7)o.flat('tar');o.lots(['broken','urn','deadtree','urn'],3+o.q(3))},
      o=>{o.set('gallows',o.q(420,220),o.q(400,220));if(o.heart)o.set('brazier',320,500);o.lots(['deadtree','ruin','broken','graveB','angel'],4+o.q(3));if(o.q()<.6)o.flat('tar');o.lots(['urn'],1+o.q(2))}]},
  yard:{land:{soil:{a:turf(['#33473f','#2b3d36','#40564c'],[['#4f6a5a','#7f9a84'],['#26362f','#4f6a5a']]),a2:earth(['#4a4238','#3c352d','#5b5246'],[['#8a8f7a','#2c2620']],[[120,[['#5a6a4a','#7f8f64']],TUFT]]),b:turf(['#42594b','#374d41','#52695a'],[['#6a8a70','#a0b890'],['#2f4338','#6a8a70']],[[50,[['#f0f7fa','#b9c9d8']],LEAF]]),trail:earth(['#6f7872','#5d6660','#868f88'],[['#a4aca4','#414a45']],[],420)},
      a2:{s:340,at:.54},b:{s:460,at:.57},trail:{s:1450,w:21},wall:['#5a5044','#2c2620'],rim:'#a0b890',wet:[{k:'water',run:1,s:1500,w:24,n:7},{k:'mud',s:430,at:.8,n:8}],hue:{water:['#6f8f86','#2a4a4a','#1c3538','#8fb0a8']},afloat:{water:[12]},bank:[3,11]},deco:[9,10,6,4,1,20],
    kit:['graveA','graveB','tomb','chapel','railing','willow','deadtree','angel','wreath','crate','belfry','mausoleum'],traps:[['hands',.4],['spikes',.2]],lamps:.55,common:[['graveA','graveB','deadtree','tomb'],3.2],
    quarters:[
      o=>{rowsOf(o,['graveA','graveA','graveB'],[110,248,386,524],[120,246,372,498],.72,11);if(o.q()<.5)o.set('railing',200,585);if(o.q()<.5)o.set('railing',440,585);o.lots(['wreath','wreath'],2)},
      o=>{o.heart?o.set('mausoleum',320,240):o.set('tomb',o.q(420,220),o.q(300,200));rowsOf(o,'tomb',[170,470],[430,540],.7,16);o.lots(['angel','willow','wreath'],3);o.set('railing',320,585)},
      o=>{if(o.heart)o.set('belfry',320,300);groveOf(o,['willow','deadtree','willow'],o.heart?5:4,200);o.lots(['graveA','graveB','wreath','crate'],4);if(o.q()<.6)o.flat('mud')},
      o=>{o.heart||o.q()<.35?o.set('chapel',320,220):o.set('angel',320,260);ringOf(o,['graveB','railing','graveA'],7,220,320,340,.7);o.lots(['wreath','crate','crate'],1+o.q(3))}]},
  vault:{land:{soil:{a:tileInk(marble),a2:courses(32,32,'#141c36','#3f4f80','#1c2747',['#28345c','#222d52','#2f3c68'],{gone:.12,bare:'#1a2340',crack:'#141c36'}),b:courses(64,32,'#1c1a30','#8f9ac8','#33406a',['#4a5888','#526092','#43507c'],{crack:'#2c3760'}),trail:courses(16,16,'#5c4318','#e8c878','#8a6a28',['#a88838','#b89644','#987a30'])},
      a2:{s:380,at:.5},b:{s:520,at:.59},trail:{s:1450,w:15},wall:['#6a78ac','#1c2442'],rim:'#c4d0f4',wet:[{k:'water',s:700,at:.715,n:7}],hue:{water:['#8fb4e8','#2a4a8a','#1b3268','#9fe8ff']},afloat:{water:[17,12]},bank:[8]},deco:[1,8,8,6,17,16],
    kit:['pillar','telescope','armillary','shelf','starjar','broken','angel','dome','globe','books'],traps:[['blade',.26],['dart',.22],['whirl',.28]],lamps:.75,common:[['broken','pillar','starjar'],1.8],
    quarters:[
      o=>{rowsOf(o,'pillar',[130,510],[140,320,500],.85,4);o.set(o.heart?'dome':o.q()<.5?'armillary':'globe',320,320);o.lots(['starjar'],2)},
      o=>{rowsOf(o,'shelf',[180,440],[150,300,450],.8,4);o.lots(['books','books','starjar'],3+o.q(2));if(o.heart)o.set('globe',320,540)},
      o=>{o.flat('water');rowsOf(o,['broken','pillar','broken'],[140,320,500],[150,330,510],.6,26);o.lots(['angel','starjar'],1+o.q(2))},
      o=>{o.set('telescope',320,310);ringOf(o,['pillar','books','starjar'],o.heart?8:6,210,320,325,.8);o.lots(['starjar','broken'],1+o.q(2))}]},
  cinder:{land:{soil:{a:earth(['#33231d','#2a1c17','#3f2c23'],[['#6b4a34','#1c120e'],['#59331c','#1c120e']],[[60,[['#ffb45c','#ff7a3c'],['#8a5a34','#59331c']],LEAF]]),a2:earth(['#4a4039','#3c332d','#5a4f46'],[['#8a7a6a','#2a221d']],[[90,[['#6b5f54','#8a7a6a']],TUFT]]),b:earth(['#4f3227','#3f271e','#613f31'],[['#8a5a44','#2a1812']],[[40,[['#1c120e','#241610']],CRACK]]),trail:earth(['#6b5a4a','#58493b','#80705c'],[['#a08a70','#3c3027']])},
      a2:{s:360,at:.54},b:{s:470,at:.57},trail:{s:1450,w:18},wall:['#7a3a22','#1c0f0a'],rim:'#a8704a',wet:[{k:'ember',run:1,s:2000,w:28,n:7},{k:'tar',s:520,at:.8,n:8}],hue:{ember:['#ff8f4d','#4a2114','#2a120b','#ffd27a']},afloat:{ember:[],tar:[20]},bank:[18],bridge:['#a08a80','#5c4a44','#1c120e']},deco:[5,8,6,2,18,20],
    kit:['hut','cart','ruin','broken','boulder','barrel','crate','deadtree','stub','urn','fence','forge','burnt','kiln'],traps:[['jet',.36],['fall',.26]],lamps:.45,common:[['deadtree','stub','boulder','broken'],2.4],vents:[1,.5,.25],
    quarters:[
      o=>{o.set(o.heart?'forge':'burnt',o.q(400,240),o.q(300,220));o.lots(['burnt','cart','fence','fence'],2+o.q(2));o.lots(['barrel','crate','urn'],3)},
      o=>{rowsOf(o,['broken','ruin','broken'],[150,320,490],[160,480],.85,12);if(o.heart)o.set('kiln',320,320);o.lots(['urn','barrel'],2);if(o.q()<.6)o.flat('ember')},
      o=>{rowsOf(o,'fence',[130,300,470],[180,480],.6,30);o.set(o.heart?'hut':'cart',320,320);o.lots(['stub','boulder','deadtree','barrel'],3+o.q(3));if(o.q()<.6)o.flat('ember')},
      o=>{ringOf(o,'kiln',o.heart?4:2,180);groveOf(o,['deadtree','boulder','stub'],5,190);o.flat('ember');if(o.q()<.5)o.flat('tar');o.lots(['urn'],o.q(2))}]},
  glass:{land:{soil:{a:drift(['#5a6f86','#4f637a','#6c829a'],'#ffffff'),a2:courses(32,32,'#22344e','#8fb0cc','#33496a',['#3f5878','#486384','#38506e'],{gone:.16,bare:'#5a6f86',crack:'#cfe8ff'}),b:drift(['#8ba4b8','#7a94aa','#a4bccd'],'#ffffff'),trail:courses(16,16,'#4a5c78','#eaf6ff','#7f97b0',['#a4c0d4','#b4cede','#94b0c6'])},
      a2:{s:400,at:.5},b:{s:500,at:.58},trail:{s:1450,w:15},wall:['#6f8aa2','#2c3f58'],rim:'#eaf6ff',wet:[{k:'shards',s:760,at:.665,n:7}],afloat:{shards:[19]},bank:[19]},deco:[8,1,19,8,16],
    kit:['pillar','shelf','telescope','armillary','starjar','broken','crystal','angel','boulder','prism','mirror','skylight'],traps:[['blade',.26],['fall',.24],['dart',.2]],lamps:.75,common:[['broken','crystal','boulder','pillar'],3],
    quarters:[
      o=>{rowsOf(o,['shelf','pillar'],[140,500],[150,320,490],.8,10);o.set(o.heart?'skylight':o.q()<.5?'armillary':'telescope',320,300);o.lots(['starjar'],2)},
      o=>{ringOf(o,'mirror',o.heart?6:4,190,320,325,.9);if(o.heart)o.set('prism',320,325);o.lots(['starjar','crystal'],2+o.q(2));o.flat('shards',130)},
      o=>{groveOf(o,['crystal','crystal','boulder','crystal'],6,210);o.set('prism',o.q(500,140),o.q(500,140));if(o.q()<.7)o.flat('snow');o.lots(['starjar'],1)},
      o=>{rowsOf(o,['broken','pillar','broken','angel'],[150,320,490],[160,330,500],.6,26);o.flat('shards');if(o.q()<.5)o.flat('snow');o.lots(['starjar','boulder'],1+o.q(3))}]},
  throne:{land:{soil:{a:courses(32,16,'#16223a','#4a6484','#1f2f4a',['#2a3d5a','#304562','#253652','#2c4260'],{gone:.05,bare:'#1c2c46',crack:'#16223a'}),a2:turf(['#24485a','#1d3c4e','#2f586a'],[['#3d8a86','#7fd4c0'],['#2a6a70','#3d8a86']],[[44,[['#ff8fa0','#c94f6a'],['#ffdf94','#c98a4a']],LEAF]],700),b:courses(64,32,'#1c2338','#b4c0dc','#4a5676',['#66749a','#7080a6','#5c6a8e'],{crack:'#3a4664'}),trail:courses(16,8,'#3a1420','#d86a6a','#6a2030',['#8a2c3c','#983444','#7c2636'],{wear:.08})},
      a2:{s:360,at:.56},b:{s:500,at:.57},trail:{s:1450,w:22},wall:['#8a97bc','#232c46'],rim:'#dfe8fa',wet:[{k:'water',s:800,at:.68,n:7},{k:'tar',s:460,at:.8,n:8}],hue:{water:['#7fe0e8','#1f5a7c','#143f5e','#b4f4ff']},afloat:{water:[14,12],tar:[20]},bank:[14,15],bridge:['#dfe8fa','#66749a','#1c2338']},deco:[9,10,14,11,15,14],
    kit:['column','broken','crypt','abbey','angel','pillar','urn','graveB','tomb','seat','colossus','anchorstone','wreck'],traps:[['whirl',.3],['blade',.26],['dart',.24]],lamps:.75,common:[['column','broken','graveB','tomb'],3.4],vents:[.8,.4],
    quarters:[
      o=>{o.set(o.heart?'seat':'abbey',320,190);rowsOf(o,['column','broken','column'],[130,250,390,510],[340,450,550],.8,8);o.lots(['urn','tomb'],2)},
      o=>{o.set(o.heart?'colossus':'crypt',320,190);rowsOf(o,['graveB','tomb'],[150,265,380,495],[310,430,545],.75,9);o.lots(['urn'],1)},
      o=>{rowsOf(o,['pillar','column','pillar'],[140,320,500],[150,325,500],.75,14);if(o.heart)o.set('colossus',320,325);o.lots(['broken','angel','urn'],2+o.q(2))},
      o=>{o.set(o.heart?'wreck':'anchorstone',320,o.q(360,280));o.flat('water');o.lots(['broken','graveB','angel','tomb','column'],4+o.q(3));o.lots(['urn'],1+o.q(2))}]}
};
for(const k in COUNTRY)Object.assign(PLACES[k],COUNTRY[k]);
// Which neighbourhood a square is in, and whether it is the heart of it. Next door is always a different one.
function quarterAt(i,j){const a=Math.floor(i/3),b=Math.floor(j/3),S=P.seed*3+landId();let m=1e9,o;for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++){const x=u*3+(hash2(u,v,S)*2.99|0),y=v*3+(hash2(u,v,S+1)*2.99|0),d=(x-i)**2+(y-j)**2+hash2(x,y,S)*.6;if(d<m){m=d;o={n:((u+v*2+S)%4+4)%4,heart:x===i&&y===j}}}return o}
// One square of a place: its lamp, what its neighbourhood puts there, then whatever lies in wait.
function settleLand(o){const k=quarterAt(o.c.i,o.c.j);o.heart=k.heart;P.always?P.always(o):lampBy(o,P.lamps);P.quarters[!k.heart&&o.q()<.22?o.q(4)|0:k.n](o);const[more,n]=P.common;o.lots(more,n*o.q(1.5,.5));for(const p of P.vents||[])if(o.q()<p)o.vent();for(const[t,p]of P.traps)if(o.q()<p)o.trap(t)}
