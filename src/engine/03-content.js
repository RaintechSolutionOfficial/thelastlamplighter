/* ---------- content ---------- */
// Colours in play: plain, from level 3, from level 5, evolved. Pink stays reserved for enemy shots.
const HUE={
  ember:[['#ff7a4d','#fff2b8'],['#ffab2e','#fffbe0'],['#ffe27a','#ffffff'],['#4fb8ff','#ffffff']],
  pole:[['#ffdf94','#ffffff'],['#8fe0a0','#ffffff'],['#6fd8ff','#ffffff'],['#ff9a4d','#fff2b8']],
  ring:[['#ffdf94','#ffffff'],['#a8f070','#f6ffe0'],['#5fe4d4','#e6fffb'],['#b9a0f0','#ffffff']],
  glow:[['#ffdf94','#ffdf94'],['#ffc46a','#ffe9b0'],['#ff9f5a','#ffdf94'],['#dfe8ff','#ffffff']],
  flask:[['#d8432f','#ff9a4d'],['#e0701f','#ffcf5c'],['#2f62d8','#8fd0ff'],['#2f9a4a','#c4ff7a']],
  storm:[['#9fe8ff','#58b7d8'],['#d0c0ff','#7a5ce0'],['#a8ffd8','#2fb88a'],['#fff2b8','#ffb02e']],
  moon:[['#e6ecdf'],['#a8e6ff'],['#d0b4ff'],['#ffb45c']],
  broth:[['#8fc46a','#d8ff9a'],['#a4e05c','#eaffb0'],['#5fd48a','#d8ffe0'],['#d05cc0','#ffc4f0']],
  hand:[['#ffe08a','#ffffff'],['#ffd05c','#ffffff'],['#9fe8ff','#ffffff'],['#ffb0e0','#ffffff']],
  spark:[['#ffdf94','#ffffff'],['#ffc46a','#ffffff'],['#ff9a6a','#ffffff'],['#ff5c6a','#fff2b8']],
  thorn:[['#a8dcff','#ffffff'],['#8fc8ff','#ffffff'],['#b8b0ff','#ffffff'],['#7fffe0','#ffffff']],
  scythe:[['#d8e0e4','#e04a5c'],['#ffd0d8','#ff5c7a'],['#c8a0e8','#b44af0'],['#ff5c6a','#ffffff']],
  snuff:[['#5c4a8a','#b9a0f0'],['#4a3a9a','#9f8cff'],['#3a2a6a','#e08cff'],['#2c1d52','#ffe08a']],
  rocket:[['#ff6a4d','#ffe27a'],['#ffb02e','#fff2b8'],['#8fe0a0','#f6ffe0'],['#6fb8ff','#ffffff']],
  pipe:[['#ff8a3d','#ffe27a'],['#ff7a2e','#fff2b8'],['#ffb02e','#ffffff'],['#a86cff','#ffe0ff']],
  coil:[['#ffb07a','#fff2b8'],['#8fe0ff','#ffffff'],['#6fb8ff','#ffffff'],['#a8ffd8','#ffffff']],
  kite:[['#9fe8ff','#ffffff'],['#8fd0ff','#ffffff'],['#c0b0ff','#ffffff'],['#ffe27a','#ffffff']],
  vane:[['#c8e0e8','#ffffff'],['#a8e0d8','#ffffff'],['#8fd0ff','#ffffff'],['#8fa8ff','#ffffff']],
  globe:[['#cfeaff','#ffffff'],['#b8e0ff','#ffffff'],['#a8d0ff','#ffffff'],['#d8d0ff','#ffffff']],
  icicle:[['#a8dcff','#ffffff'],['#8fd0ff','#ffffff'],['#a8c0ff','#ffffff'],['#7fffe0','#ffffff']],
  puck:[['#9fb8c8','#dff4fb'],['#8fb0d0','#dff4fb'],['#7fd0e0','#ffffff'],['#c0d0ff','#ffffff']],
  wasp:[['#ffcf3c','#fff8d8'],['#d8e04a','#ffffe0'],['#a8e05c','#f6ffd8'],['#ff9a3c','#fff2b8']],
  spore:[['#d8c49a','#fff6e0'],['#b8e07a','#f6ffd8'],['#8fd46a','#eaffd0'],['#c88ae0','#ffe8ff']],
  ivy:[['#5fae5a','#c8f0a0'],['#6fc85a','#d8ffb0'],['#4fbf7a','#d0ffe0'],['#3f9f8a','#ffdf94']],
  adder:[['#8fae4a','#e0f0a0'],['#a8c84a','#f0ffb0'],['#6fd05a','#e0ffc0'],['#d0a03c','#fff2b8']],
  wish:[['#ffe8a0','#ffffff'],['#ffdf7a','#ffffff'],['#fff2b8','#ffffff'],['#b9d8ff','#ffffff']],
  post:[['#ffdf94','#ffffff'],['#ffd06a','#ffffff'],['#ffb84a','#fff8e0'],['#a8e0ff','#ffffff']],
  beacon:[['#fff0b0','#ffffff'],['#ffe27a','#ffffff'],['#ffd05c','#ffffff'],['#fff8e0','#ffffff']],
  rook:[['#6a5c9a','#b9a0f0'],['#7a5cc0','#d0b8ff'],['#8a4ad0','#e0c8ff'],['#4a3a7a','#ff8a80']],
  grave:[['#8a7a9a','#d8e0c8'],['#7a9a8a','#e0f0d0'],['#8fb08a','#f0ffe0'],['#b08ce0','#f0e0ff']],
  bell:[['#e0b04a','#fff2b8'],['#ffcf5c','#fff8e0'],['#ffb84a','#ffffff'],['#9fe0d0','#ffffff']],
  saw:[['#c4ced6','#ffffff'],['#ffb45c','#ffffff'],['#ff8a5c','#fff2b8'],['#ff5c6a','#ffffff']],
  anchor:[['#8fa8b8','#dfe8ea'],['#7fb8c8','#e6fffb'],['#5fc4c4','#e6fffb'],['#ffb45c','#fff2b8']]
};
// A joined tool has no stages, only its own two colours.
const JOINED={festival:['#ffb02e','#ff5c4d'],galaxy:['#b9c8ff','#ffffff'],gale:['#ff7a2e','#ffe27a'],hail:['#8fdcff','#ffffff'],curling:['#cfe4ec','#ffdf94'],dynamo:['#ffe27a','#9fe8ff'],kettle:['#cfe8f0','#ffffff'],hive:['#ffcf5c','#fff8d8'],church:['#7fd0c0','#e6fffb'],hunt:['#b05cff','#ff5c6a'],oldwood:['#7fd06a','#e0c07a'],basilisk:['#9fe04a','#e8ffb0'],garden:['#c88ae0','#c4ff9a'],eye:['#c8b0ff','#ffffff'],lighthouse:['#ffe8a0','#ffffff'],threshing:['#ffb45c','#e6ecdf'],opengrave:['#8f6ae0','#e6ecdf']};
for(const k in JOINED)HUE[k]=[0,1,2,3].map(()=>JOINED[k]);
const SHOP={
  might:{name:'Sharper tools',desc:'+6% damage',max:5,cost:30,ic:'wick'},hp:{name:'Hot supper',desc:'+10 health',max:5,cost:25,ic:'heart'},
  spd:{name:'Dry socks',desc:'+3% move speed',max:3,cost:40,ic:'boots'},greed:{name:'Deep pockets',desc:'+20% coins',max:3,cost:40,ic:'coin'},
  roll:{name:'Second thoughts',desc:'+1 reroll each night',max:3,cost:35,ic:'lens'},life:{name:'Spare match',desc:'Relight once when you fall',max:1,cost:200,ic:'ember'}
};
// One entry a minute: which creatures come, and how likely each is.
const WAVES=[{moth:1},{moth:3,mud:2},{moth:2,mud:3,hollow:1},{mud:3,hollow:2,toad:1},{moth:4,hollow:3,toad:1.2},{hollow:3,beetle:1.2,mud:2,singer:.15},{hollow:3,toad:2,beetle:1.2,shade:.5,singer:.2},{beetle:2,moth:4,hollow:2,shade:1,singer:.25},{beetle:3,hollow:3,toad:2,shade:1,hound:.8,singer:.3},{hollow:4,beetle:4,toad:2,shade:1.6,hound:1.2,singer:.4}];
const BOSSES=[[180,'queen'],[360,'king'],[600,'snuffer']];

