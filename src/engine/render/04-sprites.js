/* ---------- drawing the cast ---------- */
const P2=(c,d,f,l,w=2)=>shapeP(c,d,f||0,l||0,w),El=(c,x,y,a,b,f,l,w=2,r=0)=>shapeE(c,x,y,a,b,f||0,l||0,w,r);
const eyes=(c,x,y,d,r,col='#fff')=>{for(const s of[-1,1]){El(c,x+s*d,y,r,r*1.15,col);El(c,x+s*d+r*.3,y+r*.2,r*.45,r*.55,INK)}};
const ART={
  moth(c,f,a='#d9c4f2',b='#9c7cc9',e='#ff8f86'){
    for(const s of[-1,1]){c.save();c.scale(s*(1-.45*f),1);P2(c,'M2 2Q12 14 15 9Q17 3 3 0Z',b,INK);P2(c,'M2 0Q8 -17 18 -13Q22 -4 13 3Q7 5 2 2Z',a,INK);El(c,13,-6,3.2,3.2,e,INK,1.2);c.restore()}
    P2(c,'M-1 -9Q-4 -16 -8 -16M1 -9Q4 -16 8 -16',0,a,1.6);El(c,0,0,4,9,'#6a4d8c',INK);eyes(c,0,-6,2.4,2.2)},
  mud(c,f){const h=4*f;P2(c,`M-17 14Q-19 ${-2+h} -8 ${-12+h}Q0 ${-17+h} 9 ${-11+h}Q19 ${-2+h} 17 14Q9 11 4 15Q-3 10 -8 15Q-13 11 -17 14Z`,'#c79374',INK);
    P2(c,`M-15 11Q-16 ${-2+h} -7 ${-10+h}Q-10 2 -8 12Z`,'#94614f');El(c,6,-7+h,4,2,'#e8c0a0',0,0,.4);eyes(c,2,-1+h,5.5,3.6);P2(c,`M-2 ${7+h}Q3 ${4+h} 8 ${7+h}`,0,INK,2)},
  bat(c,f){f=Math.round(f*2)/2;for(const s of[-1,1]){c.save();c.scale(s,1);P2(c,['M3 0Q9 -14 21 -13Q17 -6 21 -1Q13 -2 11 4Q7 2 3 5Z','M3 -1Q12 -7 23 -4Q18 0 21 5Q13 1 10 5Q6 3 3 5Z','M3 0Q10 12 20 10Q15 4 19 -1Q11 -5 3 -3Z'][f*2],'#a86fc4',INK);c.restore()}
    P2(c,'M-7 -6L-6 -14L-1 -8L1 -8L6 -14L7 -6Q8 7 0 8Q-8 7 -7 -6Z','#7f4b9e',INK);eyes(c,0,-2,3,2.3,'#ffdf94');P2(c,'M-2 4L-1 7L0 4L1 7L2 4','#fff')},
  hollow(c,f){const k=4*f-2;P2(c,`M-12 15Q-15 -6 -8 -14Q0 -22 8 -14Q15 -6 12 15L${7+k} 10L${3+k} 17L${-2+k} 11L${-7+k} 17Z`,'#e6ecdf',INK);
    P2(c,'M-11 12Q-13 -6 -6 -13Q-9 0 -7 13Z','#a9bdb8');El(c,-3,-6,3,4.5,INK);El(c,5,-6,3,4.5,INK);El(c,1,4,3,2.5+1.5*f,INK)},
  beetle(c,f){const k=4*f-2;P2(c,`M-14 6L-21 ${10+k}M-15 0L-23 ${-k}M14 6L21 ${10-k}M15 0L23 ${k}`,0,INK,3.5);
    P2(c,'M-5 -14Q-12 -20 -6 -25Q-6 -19 0 -18Q6 -19 6 -25Q12 -20 5 -14Z','#f2dcb0',INK);El(c,0,-11,9,7,'#2f6a6c',INK);
    El(c,0,3,16,15,'#48b0a4',INK,2.5);P2(c,'M-14 8Q-14 -9 -2 -12Q-10 2 -4 17Q-12 15 -14 8Z','#2d7f7d');P2(c,'M0 -12V18',0,INK,2);El(c,8,-3,3,5,'#a2ecd9',0,0,-.4);eyes(c,0,-13,4,2.4)},
  toad(c,f,a='#ef9a4d',b='#b55f35'){const h=3*f;El(c,-13,12,6,5,b,INK);El(c,13,12,6,5,b,INK);
    P2(c,`M-18 8Q-19 ${-8+h} 0 ${-10+h}Q19 ${-8+h} 18 8Q12 17 0 17Q-12 17 -18 8Z`,a,INK,2.5);El(c,0,10,11,5+h/2,'#ffdcae');
    for(const s of[-1,1]){El(c,s*9,-10+h,6,6,a,INK);El(c,s*9,-10+h,3.6,3.8,'#fff');El(c,s*9,-10+h,2.6,1.4,INK)}
    P2(c,`M-13 ${1+h}Q0 ${8+h} 13 ${1+h}`,0,INK,2.2);El(c,-6,-4+h,1.8,1.4,b);El(c,3,-5+h,2.2,1.6,b)},
  rat(c,f){const k=4*f-2;P2(c,`M-11 6Q-19 ${9+k} -23 ${-3-k}`,0,INK,5);P2(c,`M-11 6Q-19 ${9+k} -23 ${-3-k}`,0,'#e0a09a',2.2);for(const x of[-7,6])El(c,x+k*(x<0?1:-1),12,3.6,2.4,'#e0a09a',INK,1.4);
    P2(c,'M-14 8Q-14 -7 0 -8Q8 -9 14 -2L22 5Q18 12 8 12H-10Q-14 12 -14 8Z','#a58a9a',INK);P2(c,'M-12 9Q-12 -4 -3 -6Q-8 3 -5 11Z','#755e70');El(c,4,-9,5,5,'#e0a09a',INK,1.8);El(c,12,0,2.4,2.8,'#fff');El(c,12.6,.4,1.2,1.5,INK);El(c,21,5,2,1.8,'#ff8f86')},
  stump(c,f){const h=3*f;P2(c,`M-11 -1L-21 ${-9+h*2}M11 -1L21 ${-3-h*2}`,0,INK,5.5);P2(c,`M-11 -1L-21 ${-9+h*2}M11 -1L21 ${-3-h*2}`,0,'#8a5b3c',2.6);P2(c,`M-17 15Q-14 6 -12 0V-11H12V0Q14 6 18 15Q9 ${11+h/2} 3 16Q-3 ${11+h/2} -7 16Q-11 12 -17 15Z`,'#8a5b3c',INK,2.5);P2(c,'M-13 13Q-9 6 -9 -9H-4Q-5 6 -7 13Z','#5f3c2a');
    El(c,0,-11,12.5,4.8,'#e0ba84',INK,2.2);El(c,0,-11,6.5,2.2,0,'#a87848',1.5);P2(c,'M5 -13Q6 -23 15 -23Q15 -14 5 -13Z','#8fc46a',INK,1.6);eyes(c,2,0,5,3.4);P2(c,'M-2 8Q3 5 8 8',0,INK,2)},
  hound(c,f){const k=5*f-2.5;P2(c,'M-13 -2Q-23 -6 -22 -15Q-15 -13 -9 -6Z','#e8f6fd',INK);for(const[x,q]of[[-9,k],[-4,-k],[6,-k],[11,k]]){P2(c,`M${x} 6L${x+q*.8} 15`,0,INK,6);P2(c,`M${x} 6L${x+q*.8} 15`,0,'#7fb0d0',3)}
    P2(c,'M-14 4Q-15 -7 -4 -8L8 -9Q14 -6 13 5Q4 10 -8 9Q-13 9 -14 4Z','#a9d4ea',INK);P2(c,'M-12 5Q-13 -4 -5 -6Q-9 2 -5 8Q-11 8 -12 5Z','#6f9fc0');P2(c,'M5 -10L6 -20L11 -14L15 -19L16 -10L23 -4Q20 3 12 2Q5 0 5 -10Z','#c4e6f5',INK);P2(c,'M2 -9L-1 -14L4 -12L4 -17L8 -11',0,'#ffffff',2);El(c,14,-8,1.9,2.2,'#ff8a3d');El(c,22,-4,1.9,1.6,INK)},
  candle(c,f){const h=2*f;P2(c,`M-6 12L${-8+h*2} 17M6 12L${8-h*2} 17`,0,INK,4);P2(c,'M-9 14V-5Q-5 -9 0 -8Q6 -9 9 -4V14Q0 18 -9 14Z','#efe3c8',INK,2.4);P2(c,'M-9 -3Q-7 5 -5 -2Q-3 9 0 -1Q3 4 5 -3Q7 3 9 -3Q5 -9 0 -8Q-5 -9 -9 -3Z','#fffaf0');P2(c,'M-7 12V2L-4 6V14Z','#c9b795');El(c,-2.5,5,2,2.8,INK);El(c,4.5,5,2,2.8,INK);
    P2(c,`M0 ${-26-h}Q8 -17 5 -11Q0 -6 -5 -11Q-7 -17 0 ${-26-h}Z`,'#4f8cff',INK,2);P2(c,`M0 ${-19-h}Q4 -14 2 -10H-2Q-4 -14 0 ${-19-h}Z`,'#e0f4ff')},
  queen(c,f){ART.moth(c,f,'#ffe3ee','#e06b8b','#ffdf94');P2(c,'M-4 -10L-5 -16L-2 -13L0 -17L2 -13L5 -16L4 -10Z','#ffdf94',INK,1)},
  king(c,f){ART.toad(c,f,'#8fc46a','#4f8548');P2(c,'M-6 -10L-8 -20L-3 -15L0 -22L3 -15L8 -20L6 -10Z','#ffdf94',INK,1.5);El(c,0,-13,1.6,1.6,'#ff6258')},
  snuffer(c,f){const k=3*f-1.5;P2(c,`M-11 19Q-13 0 -7 -6H7Q13 0 11 19L${6+k} 15L${k} 20L${-6+k} 15Z`,'#3a2947','#f2dcf0',1.2);
    P2(c,`M-9 0Q-19 ${2+k} -18 ${10+k}M9 0Q19 ${2-k} 18 ${10-k}`,0,'#3a2947',4);El(c,-18,11+k,3,3.5,'#f1e6d6',INK,1);El(c,18,11-k,3,3.5,'#f1e6d6',INK,1);
    El(c,0,-5,6,5,'#120b16');El(c,-2.4,-4,1.4,1.4,'#ff6258');El(c,2.4,-4,1.4,1.4,'#ff6258');
    P2(c,'M-10 -7Q-4 -12 -1 -22H1Q4 -12 10 -7Q0 -4 -10 -7Z','#c9a45c',INK,1.4);P2(c,'M-8 -8Q-3 -12 -1 -21Q-2 -12 -3 -7Z','#8b6a38')}
};
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function sprite(fn,k=1,poses=[0,.25,.5,.75,1]){ // frames, white copies for hits, and four steps of crumbling away
  const p=2*Math.ceil(15*k),o={s:p*2,n:[],f:[],d:[]};
  // each is drawn when it is first wanted, because all of them together would hold up the start
  poses.forEach((f,i)=>{later(o.n,i,()=>pix(p,p,.5*k,p/2,p/2,c=>fn(c,f)));later(o.f,i,()=>flat(o.n[i],'#fff'))});
  for(let i=0;i<4;i++)later(o.d,i,()=>{const a=canvas(p),c=a.getContext('2d');c.drawImage(o.n[0],0,0);for(let y=0;y<p;y++)for(let x=0;x<p;x++)if((BAYER[(y&3)*4+(x&3)]+1)/17<(i+1)/4.6+(.5-y/p)*.5)c.clearRect(x,y,1,1);return a});
  return o}
// Lights fall off in flat steps, like the rest of the art.
function glow(col,top,steps){const n=128,a=canvas(n),c=a.getContext('2d');for(let i=1;i<=steps;i++){const r=n/2*(1-(i-1)/steps);c.globalCompositeOperation='destination-out';c.globalAlpha=1;c.beginPath();for(let y=-r;y<r;y++){const h=Math.round(Math.sqrt(r*r-(y+.5)**2));c.rect(n/2-h,n/2+Math.round(y),h*2,1)}c.fill();c.globalCompositeOperation='source-over';c.globalAlpha=top*i/steps;c.fillStyle=col;c.fill()}return a}
const GL={warm:glow('#ffb45c',.55,3),lamp:glow('#ffdf94',.17,4),pink:glow('#ff6fa8',.5,2),hole:glow('#000',1,7)};

const ICON={
  glass:c=>{P2(c,'M7 20L13 5L20 12L16 27Z','#8fe8f4',INK);P2(c,'M20 12L27 17L22 27L16 27Z','#4fb4cc',INK);P2(c,'M12 9L10 19',0,'#fff',2.4)},
  relic:c=>{P2(c,'M16 2L20 9L28 11L23 18L24 27L16 23L8 27L9 18L4 11L12 9Z','#e0a63c',INK);El(c,16,15,5.500,5.500,'#ff6f7d',INK,1.800);El(c,14.500,13.500,1.800,1.800,'#fff')},
  ember:c=>{P2(c,'M16 3Q27 13 24 21Q21 29 16 29Q10 29 8 21Q7 15 12 12Q13 16 15 16Q18 11 16 3Z','#ff7a4d',INK);P2(c,'M16 17Q21 22 19 26Q16 29 13 26Q12 22 16 17Z','#ffdf94')},
  pole:c=>{P2(c,'M5 28L22 9',0,INK,6);P2(c,'M5 28L22 9',0,'#b98a5c',3);P2(c,'M12 4Q28 2 29 20Q23 9 12 4Z','#ffdf94',INK,1.5)},
  ring:c=>{El(c,16,16,11,11,0,'#5fd4c4',2);for(const[x,y]of[[16,5],[6.5,21.5],[25.5,21.5]]){El(c,x,y,4.5,4.5,'#ffdf94',INK,1.5);El(c,x,y,1.8,1.8,'#fff')}},
  glow:c=>{El(c,16,16,13,13,'#ffdf9455');El(c,16,16,9,9,'#ffdf9499');P2(c,'M11 11H21V23H11Z','#ffdf94',INK);P2(c,'M9 11L16 5L23 11Z','#8a5b45',INK);El(c,16,17,2,3.5,'#fff')},
  flask:c=>{P2(c,'M13 4H19V11Q27 16 25 24Q23 29 16 29Q9 29 7 24Q5 16 13 11Z','#7fb9b4',INK);P2(c,'M8 20Q16 17 24 20Q25 27 16 27Q7 27 8 20Z','#ff7a4d');P2(c,'M12 2H20V6H12Z','#b98a5c',INK,1.5)},
  storm:c=>{P2(c,'M8 8H24V26Q24 29 16 29Q8 29 8 26Z','#3f7488',INK);P2(c,'M7 4H25V9H7Z','#b98a5c',INK);P2(c,'M18 10L11 20H16L14 27L22 17H17Z','#fff2b8',INK,1)},
  moon:(c,col='#e6ecdf')=>{P2(c,'M20 3Q4 7 7 19Q11 31 27 26Q16 25 14 16Q13 8 20 3Z',col,INK);P2(c,'M15 7Q8 12 10 19',0,'#fff',2)},
  wick:c=>{P2(c,'M11 14H21V29H11Z','#f6eeda',INK);P2(c,'M16 14V10',0,INK,2);P2(c,'M16 2Q21 8 16 12Q11 8 16 2Z','#ff7a4d',INK,1.5)},
  bellows:c=>{P2(c,'M16 4Q29 6 25 17L18 23H14L7 17Q3 6 16 4Z','#c7654f',INK);P2(c,'M8 11H24M9 15H23',0,INK,1.5);P2(c,'M14 22H18V30H14Z','#ffdf94',INK,1.5)},
  lens:c=>{P2(c,'M20 20L28 28',0,INK,6);P2(c,'M20 20L28 28',0,'#b98a5c',3);El(c,13,13,9,9,'#8fd6d3',INK,2.5);P2(c,'M8 12Q9 8 13 7',0,'#fff',2)},
  boots:c=>{P2(c,'M9 4H19V17Q27 18 27 26H9Z','#8a5b45',INK);P2(c,'M8 25H28V29H8Z','#ffdf94',INK,1.5);P2(c,'M9 9H19',0,INK,1.5)},
  coat:c=>{P2(c,'M11 4H21L29 11L25 16L23 14V29H9V14L7 16L3 11Z','#e9b04a',INK);P2(c,'M16 8V28',0,INK,1.5);for(const y of[13,18,23])El(c,18.5,y,1,1,INK)},
  salve:c=>{P2(c,'M6 13H26V26Q26 29 16 29Q6 29 6 26Z','#8fc46a',INK);P2(c,'M5 8H27V14H5Z','#f6eeda',INK);P2(c,'M16 16V25M11.5 20.5H20.5',0,'#fff',3)},
  heart:c=>{P2(c,'M16 28Q2 18 4 10Q7 2 16 9Q25 2 28 10Q30 18 16 28Z','#ff6258',INK);El(c,10,11,2.5,3,'#ffc1b3',0,0,.5)},
  lure:c=>{P2(c,'M5 5V17Q5 28 16 28Q27 28 27 17V5H20V17Q20 21 16 21Q12 21 12 17V5Z','#ff6258',INK);P2(c,'M5 5H12V10H5ZM20 5H27V10H20Z','#f6eeda',INK,1.5)},
  twin:c=>{for(const x of[10,22])P2(c,`M${x} 5Q${x+8} 15 ${x+5} 23Q${x} 29 ${x-5} 23Q${x-7} 15 ${x} 5Z`,x>16?'#ffdf94':'#ff7a4d',INK)},
  broth:c=>{P2(c,'M3 16H29Q29 28 16 28Q3 28 3 16Z','#5c6672',INK);P2(c,'M2 14H30V18H2Z','#8f9aa6',INK,1.5);P2(c,'M5 14Q9 10 13 13Q17 9 21 13Q25 10 27 14Z','#a4e05c',INK,1.5);El(c,11,7,2.4,2.4,'#a4e05c',INK,1.2);El(c,19,4,1.8,1.8,'#d8ff9a',INK,1)},
  hand:c=>{El(c,16,16,13,13,'#fff8e0',INK);El(c,16,16,13,13,0,'#d9a23f',2);for(const[x,y]of[[16,6],[26,16],[16,26],[6,16]])El(c,x,y,1.2,1.2,INK);P2(c,'M16 16V5',0,INK,3.4);P2(c,'M16 16L23 20',0,INK,2.6);P2(c,'M16 16V6',0,'#ffb02e',1.6);El(c,16,16,2,2,INK)},
  spark:c=>{P2(c,'M3 12H23V8H28V17H16L14 21H11Q9 29 4 28Q2 24 6 20Q3 17 3 12Z','#8a5b3c',INK);P2(c,'M9 9H29V14H9Z','#b9c4cc',INK,1.5);P2(c,'M11 9V5H15V9',0,'#d9a23f',2);P2(c,'M29 6L31 3M30 11H32',0,'#ffdf94',1.8)},
  thorn:c=>{P2(c,'M4 29L9 13L13 25L17 3L21 24L25 11L29 29Z','#a8dcff',INK);P2(c,'M9 17L8 27M17 9L15 26M25 15L24 27',0,'#ffffff',1.8);P2(c,'M2 29H30',0,INK,2.4)},
  scythe:c=>{P2(c,'M7 30L17 4',0,INK,5);P2(c,'M7 30L17 4',0,'#8a5b45',2.6);P2(c,'M14 5Q28 1 30 17Q24 9 13 11Z','#d8e0e4',INK);P2(c,'M17 8Q25 7 28 13',0,'#e04a5c',1.8)},
  snuff:c=>{El(c,16,20,12,10,'#2c1d42',INK);El(c,16,20,7,5.5,'#5c4a8a');El(c,16,20,3,2.4,'#b9a0f0');P2(c,'M16 2Q17 10 24 14H8Q15 10 16 2Z','#c9a45c',INK);P2(c,'M11 13Q15 10 16 5',0,'#ffeab0',1.4)},
  rocket:c=>{P2(c,'M4 30L15 18',0,INK,4.6);P2(c,'M4 30L15 18',0,'#b98a5c',2);P2(c,'M10 18L19 8L25 14L16 23Z','#ff5c4d',INK);P2(c,'M13.500 14.500L20.500 20.500M17 11L23 16.500',0,'#ffdf94',2);P2(c,'M19 8L30 2L25 14Z','#ffdf94',INK);P2(c,'M8 21L5 19M12 26L10 29',0,'#ffb45c',1.8)},
  pipe:c=>{P2(c,'M2 9L6 6L14 16Q15 18 16 16V14H29V21Q29 30 21 30Q14 30 11 23Z','#8a5b45',INK);P2(c,'M15 13H30V17H15Z','#c9a45c',INK,1.5);P2(c,'M23 1Q29 6 26 10Q23 14 19 10Q17 6 23 1Z','#ff7a4d',INK,1.5);P2(c,'M22.500 6Q25 9 22.500 11Q20 9 22.500 6Z','#ffdf94');P2(c,'M19 26Q24 27 26 22',0,'#c7855f',1.6)},
  coil:c=>{P2(c,'M13 2H19V27H13Z','#5c6672',INK);P2(c,'M7 26H25V30H7Z','#8a5b45',INK,1.5);for(const y of[7,12,17,22]){El(c,16,y,8.500,2.800,0,INK,5);El(c,16,y,8.500,2.800,0,'#e08a4a',2.6)}P2(c,'M28 2L24 8H28L25 14M4 10L7 15H3L6 20',0,'#9fe8ff',1.8)},
  kite:c=>{P2(c,'M16 21Q9 21 11 25Q13 30 4 30',0,INK,4);P2(c,'M16 21Q9 21 11 25Q13 30 4 30',0,'#ff7a4d',1.8);P2(c,'M21 1L30 11L16 22L10 8Z','#58b7d8',INK);P2(c,'M21 1L20 10L10 8Z','#fff2b8',INK,1);P2(c,'M30 11L20 10L16 22Z','#3f86b0',INK,1);P2(c,'M8 23L12 27M7 30L9 27',0,'#ffdf94',1.8)},
  vane:c=>{P2(c,'M16 16V31',0,INK,5);P2(c,'M16 16V31',0,'#8f9aa6',2);P2(c,'M3 22H28M24 18L28 22L24 26',0,INK,4.6);P2(c,'M3 22H28M24 18L28 22L24 26',0,'#dfe8ea',2);P2(c,'M5 3Q4 14 11 17H19Q25 13 23 8L28 7L23 4Q19 1 18 7Q17 11 13 10Q8 9 5 3Z','#e0b04a',INK);P2(c,'M18 4Q17 0 20 1Q23 0 23 4Z','#ff6258',INK,1);El(c,21,6,1,1,INK)},
  globe:c=>{P2(c,'M7 23H25L28 30H4Z','#8a5b45',INK);El(c,16,14,12,12,'#7fb8d8',INK);P2(c,'M5.500 18Q16 14 26.500 18Q23 25 16 25Q9 25 5.500 18Z','#ffffff');P2(c,'M11 19V12L16 7L21 12V19Z','#7a5a4a',INK,1.3);P2(c,'M14.500 13.500H17.500V17H14.500Z','#ffdf94');for(const[x,y]of[[8,12],[24,11],[12,6],[21,5],[9,16]])El(c,x,y,1.100,1.100,'#fff')},
  icicle:c=>{P2(c,'M2 7L10 2L17 9L31 31L9 17Z','#a8dcff',INK);P2(c,'M10 2L17 9L31 31L11 12Z','#dff4ff');P2(c,'M6 8L12 14',0,'#ffffff',2);P2(c,'M22 5L24 2M27 11L31 9M5 22L2 25',0,'#dff4ff',1.8)},
  puck:c=>{El(c,16,22,13.500,8,'#7f8c98',INK);El(c,16,19,12.500,6.500,'#b9c4cc',INK,1.5);P2(c,'M4 23Q16 30 28 23',0,'#58b7d8',2.4);P2(c,'M10 18V9H24',0,INK,6);P2(c,'M10 18V9H24',0,'#ff6258',3)},
  wasp:c=>{P2(c,'M14 1Q25 3 24 14Q23 25 14 28Q5 25 4 14Q3 3 14 1Z','#c9a06a',INK);P2(c,'M5 9Q14 13 23 8M4 15Q14 19 24 14M7 21Q14 24 21 20',0,'#8a5b3c',1.8);El(c,14,19,3.400,3.400,INK);El(c,22,18,4,2.200,'#dff4fb',INK,1,-.7);El(c,25,24,5.500,3.600,'#ffcf3c',INK,1.4,.4);P2(c,'M23.500 21L22.500 26M27 22L26 27',0,INK,1.7)},
  spore:c=>{P2(c,'M2 29H30',0,INK,2.6);El(c,11,20,8.500,8.500,'#e8dcc0',INK);El(c,23,22.500,6.500,6.500,'#d8c49a',INK);El(c,20,11,5.500,5.500,'#f6eeda',INK);for(const[x,y]of[[8,17],[13,21],[21,21],[25,24],[19,10]])El(c,x,y,1.500,1.500,'#a8834f');for(const[x,y]of[[27,6],[30,12],[24,2],[5,7]])El(c,x,y,1.300,1.300,'#b8e07a')},
  ivy:c=>{P2(c,'M6 31Q3 20 13 18Q25 16 20 8Q18 3 25 2',0,INK,5);P2(c,'M6 31Q3 20 13 18Q25 16 20 8Q18 3 25 2',0,'#8a7a4a',2.4);for(const[x,y]of[[10,11],[22,22],[27,9],[12,26]]){P2(c,`M${x} ${y-6}L${x+5} ${y-3}L${x+4} ${y+3}L${x} ${y+6}L${x-4} ${y+3}L${x-5} ${y-3}Z`,'#5fae5a',INK,1.6);P2(c,`M${x} ${y-3}V${y+4}`,0,'#c8f0a0',1.4)}},
  adder:c=>{const p='M4 27Q14 32 21 26Q27 20 17 17Q7 14 11 8Q14 4 21 6';P2(c,p,0,INK,9);P2(c,p,0,'#8fae4a',5.6);for(const[x,y]of[[9,28],[17,27.500],[22,22],[16,17],[11,12],[14,6.500]])P2(c,`M${x-2} ${y}L${x} ${y-2}L${x+2} ${y}L${x} ${y+2}Z`,'#4a5c26');P2(c,'M29 8L32 7M29 8L32 11',0,'#ff6258',1.5);El(c,24.500,7,5.500,4,'#8fae4a',INK);El(c,26,6,1.300,1.300,'#ffdf94')},
  wish:c=>{P2(c,'M2 3L14 13M2 11L11 17M10 1L18 8',0,'#ffdf94',2.6);P2(c,'M20 8L23 16.500L31.500 17.500L25 23L27 31.500L20 26.500L13 31.500L15 23L8.500 17.500L17 16.500Z','#ffe8a0',INK);El(c,20,20.500,2.800,2.800,'#ffffff')},
  post:c=>{P2(c,'M14 12H18V27H14Z','#5a4e6c',INK);P2(c,'M8 31L12 26H20L24 31Z','#5a4e6c',INK,1.5);P2(c,'M9 13L11 5H21L23 13Z','#ffdf94',INK);P2(c,'M8 5L16 0L24 5Z','#5a4e6c',INK,1.5);El(c,16,9,2,3,'#ffffff')},
  beacon:c=>{P2(c,'M17 12L32 2V29L17 20Z','#ffe27a88');P2(c,'M17 14L32 9V22L17 18Z','#fff2b8aa');P2(c,'M6 5Q10 -1 14 5',0,INK,2.4);P2(c,'M3 9H18V22H3Z','#5c6672',INK);P2(c,'M5 5H16V9H5ZM2 22H19V27H2Z','#c9a45c',INK,1.5);El(c,12,15.500,4.200,4.200,'#fff8d8',INK,1.5)},
  rook:c=>{P2(c,'M13 25V30M18 24V30',0,INK,2.4);P2(c,'M1 21L9 15Q9 6 17 5Q23 5 24 9L31 13L24 14Q24 24 14 26L3 28L8 22Z','#4a3f6a',INK);P2(c,'M24 9L31 13L24 14Z','#8f9aa6',INK,1.2);P2(c,'M9 17Q15 11 21 17Q17 24 8 22Z','#7a6cb0',INK,1.2);El(c,20,9,1.800,1.800,'#ffdf94');El(c,20.400,9,.8,.8,INK)},
  grave:c=>{P2(c,'M11 27V16L7 12Q6 9 9 10L12 12V6Q12 3 14 3Q16 3 16 6V4Q16 1 18 1Q20 1 20 5V7Q21 4 23 5Q25 6 24 11L21 19V27Z','#a9bda0',INK);P2(c,'M16 7V13M20 8V13',0,INK,1.4);P2(c,'M1 27Q8 21 16 23Q25 21 31 27V31H1Z','#6a4d3c',INK);P2(c,'M6 27H11M19 28H25',0,'#9a7452',1.8)},
  bell:c=>{P2(c,'M12 4Q16 -2 20 4',0,INK,2.6);P2(c,'M16 3Q26 5 24 16L28 24H4L8 16Q6 5 16 3Z','#e0b04a',INK);El(c,16,28,3.200,2.800,'#8a5b3c',INK,1.3);P2(c,'M3 23H29V27H3Z','#c98a2c',INK,1.5);P2(c,'M20 6L17 12L21 16L18 23',0,INK,2);P2(c,'M11 9Q9 13 10 19',0,'#fff2b8',2)},
  saw:c=>{let p='';for(let i=0;i<12;i++)for(const[r,o]of[[15,0],[10.500,.12]]){const a=i/12*TAU+o;p+=(p?'L':'M')+(16+Math.cos(a)*r).toFixed(1)+' '+(16+Math.sin(a)*r).toFixed(1)}P2(c,p+'Z','#c4ced6',INK);El(c,16,16,5.500,5.500,'#8f9aa6',INK,1.5);El(c,16,16,1.800,1.800,INK);P2(c,'M9 13Q11 9 15 8',0,'#ffffff',1.8)},
  anchor:c=>{for(const[k,w]of[[INK,6.500],['#8fa8b8',3]]){P2(c,'M16 9V27M9 13H23M5 19Q6 28 16 28Q26 28 27 19',0,k,w);El(c,16,5.500,3.400,3.400,0,k,w-1)}P2(c,'M1 22L5 14L9 20Z','#8fa8b8',INK,1.5);P2(c,'M23 20L27 14L31 22Z','#8fa8b8',INK,1.5)},
  whet:c=>{P2(c,'M4 20L20 5L28 12L12 28Z','#8f9aa6',INK);P2(c,'M4 20L20 5L22 7L7 22Z','#c4ced6');P2(c,'M22 24L29 27M24 20L30 20',0,'#ffdf94',2)},
  resin:c=>{P2(c,'M16 2Q28 14 26 22Q23 30 16 30Q9 30 6 22Q4 14 16 2Z','#ffab2e',INK);P2(c,'M10 20Q10 13 15 8',0,'#fff2b8',2.4);El(c,17,21,3,2.2,'#7a4326');P2(c,'M14 19L11 17M20 19L23 17',0,'#7a4326',1.4)},
  nail:c=>{P2(c,'M9 3H23V9H19L17 29H15L13 9H9Z','#8f9aa6',INK);P2(c,'M11 5H20',0,'#dfe8ea',2)},
  leech:c=>{P2(c,'M8 9H24V26Q24 29 16 29Q8 29 8 26Z','#bfe0d8',INK);P2(c,'M7 4H25V9H7Z','#b98a5c',INK);P2(c,'M12 24Q11 17 16 17Q21 17 20 13',0,INK,5.4);P2(c,'M12 24Q11 17 16 17Q21 17 20 13',0,'#a3203a',3)},
  chain:c=>{for(const[x,y]of[[9,8],[16,16],[23,24]]){El(c,x,y,6.5,4.4,0,INK,5,.75);El(c,x,y,6.5,4.4,0,'#e08a4a',2.4,.75)}},
  coin:c=>{El(c,16,16,12,12,'#ffcf5c',INK);El(c,16,16,8,8,0,'#b8822c',2);P2(c,'M16 10Q20 15 16 21Q12 15 16 10Z','#b8822c')},
  light:c=>{P2(c,'M10 9Q16 -1 22 9',0,INK,5);P2(c,'M10 9Q16 -1 22 9',0,'#d99a45',2.4);P2(c,'M7 8H25V13H7Z','#d99a45',INK);P2(c,'M8 13H24V25H8Z','#fff2b8',INK);P2(c,'M16 24Q9 19 11 15.500Q14 13 16 16.500Q18 13 21 15.500Q23 19 16 24Z','#ff5248');P2(c,'M6 25H26V30H6Z','#d99a45',INK)},
  star:c=>{P2(c,'M16 1L20 11L31 12L22 19L25 30L16 23L7 30L10 19L1 12L12 11Z','#ffcf5c',INK);P2(c,'M16 7L18.500 14L16 20L13 14Z','#fff')},
  bomb:c=>{El(c,15,19,10,10,'#4b3b63',INK);P2(c,'M20 10Q23 4 27 7',0,'#f6eeda',2);El(c,27,7,3,3,'#ffdf94');El(c,11,15,2.5,2,'#a898c8')},
  chest:c=>{P2(c,'M3 14Q3 6 11 6H21Q29 6 29 14V27H3Z','#a8623d',INK);P2(c,'M3 14H29V18H3Z','#ffcf5c',INK,1.5);P2(c,'M13 13H19V21H13Z','#ffdf94',INK,1.5)}
};
const EVOLVED={ember:{'#ff7a4d':'#4fb8ff','#ffdf94':'#ffffff'},pole:{'#ffdf94':'#ff8a3d','#b98a5c':'#ffdf94'},ring:{'#5fd4c4':'#8a6fe0','#ffdf94':'#cdbbff'},glow:{'#ffdf94':'#e8eeff','#ffdf9455':'#b8c8ff66','#ffdf9499':'#d8e0ffaa','#8a5b45':'#6f7cc4'},flask:{'#ff7a4d':'#5fc84a','#7fb9b4':'#d8f0a0'},storm:{'#3f7488':'#c9742a','#b98a5c':'#ffdf94'},moon:{'#e6ecdf':'#ffa04d'},broth:{'#a4e05c':'#e07ad0','#d8ff9a':'#ffd0f4','#5c6672':'#3a2947','#8f9aa6':'#5c4a72'},hand:{'#fff8e0':'#2c2a5a','#ffb02e':'#ffb0e0','#d9a23f':'#b9a0f0'},spark:{'#8a5b3c':'#3a2947','#b9c4cc':'#ff6a6a','#ffdf94':'#ffffff'},thorn:{'#a8dcff':'#7fffe0'},scythe:{'#d8e0e4':'#ff5c6a','#8a5b45':'#2c1d42','#e04a5c':'#ffffff'},snuff:{'#b9a0f0':'#fff2b8','#5c4a8a':'#ffb45c','#c9a45c':'#e6ecdf'},
  rocket:{'#ff5c4d':'#4f8cff','#ffdf94':'#ffffff','#ffb45c':'#8fe8f4'},pipe:{'#8a5b45':'#3a2947','#c7855f':'#6a4d8c','#ff7a4d':'#b06cff','#ffdf94':'#ffe0ff'},coil:{'#e08a4a':'#7fffd0','#5c6672':'#2c4a5a','#9fe8ff':'#fff2b8'},kite:{'#58b7d8':'#ffcf5c','#3f86b0':'#e0801f','#fff2b8':'#ffffff','#ff7a4d':'#9fe8ff'},vane:{'#e0b04a':'#8fa8ff','#ff6258':'#ffdf94'},globe:{'#7fb8d8':'#6a5cb0','#8a5b45':'#dfe8ea','#7a5a4a':'#3a2947'},icicle:{'#a8dcff':'#5fe0c8','#dff4ff':'#d8fff2'},puck:{'#b9c4cc':'#dff4fb','#7f8c98':'#8fb0e0','#ff6258':'#ffcf5c','#58b7d8':'#4f6ac0'},wasp:{'#c9a06a':'#ffcf5c','#8a5b3c':'#b8601f','#ffcf3c':'#ff8a3d'},spore:{'#e8dcc0':'#e08ad8','#d8c49a':'#b06cd0','#f6eeda':'#ffd0f4','#a8834f':'#ffffff'},ivy:{'#5fae5a':'#2f8f7a','#c8f0a0':'#ffdf94','#8a7a4a':'#5a3a2a'},adder:{'#8fae4a':'#e0a63c','#4a5c26':'#a8303d','#ffdf94':'#ffffff'},wish:{'#ffe8a0':'#a8d0ff','#ffdf94':'#dfe8ff'},post:{'#5a4e6c':'#c9a45c','#ffdf94':'#bfe8ff'},beacon:{'#5c6672':'#a8303d','#c9a45c':'#ffdf94','#ffe27a88':'#ffffff99','#fff2b8aa':'#ffffffcc'},rook:{'#4a3f6a':'#241a38','#7a6cb0':'#a8303d','#ffdf94':'#ff6258'},grave:{'#a9bda0':'#c8b0f0','#6a4d3c':'#3a2a52','#9a7452':'#8a6fe0'},bell:{'#e0b04a':'#7fd0c0','#c98a2c':'#3f8f88','#fff2b8':'#ffffff','#8a5b3c':'#ffdf94'},saw:{'#c4ced6':'#ff6a6a','#8f9aa6':'#3a2947'},anchor:{'#8fa8b8':'#ffb45c'}};
for(const k in EVOLVED)ICON[k+'*']=c=>dyed(EVOLVED[k],()=>ICON[k](c));
// A joined tool shows both tools it was made of, on a plate of its own colour.
for(const f of FUSION_IDS)ICON[f]=ICON[f+'*']=c=>{const[a,b]=WEAPONS[f].from,[A,B]=JOINED[f],half=(k,x,y,z)=>{c.save();c.translate(x,y);c.scale(z,z);ICON[k+'*'](c);c.restore()};P2(c,'M9 1H23L31 9V23L23 31H9L1 23V9Z',INK,A,1.8);P2(c,'M10 4H22L28 10',0,B,1.4);half(a,1.5,1.5,.6);half(b,11,11,.62)};
const ICO={},ICS={},FACE={};
// Icons are drawn the first time somebody looks at them: there are too many to draw them all while the page opens.
const later=(o,k,f)=>Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){const v=f();Object.defineProperty(o,k,{value:v,enumerable:true,writable:true});return v}});
for(const k in ICON){later(ICO,k,()=>pix(24,24,.75,0,0,ICON[k],true).toDataURL());later(ICS,k,()=>pix(16,16,.5,0,0,ICON[k],true).toDataURL())}
for(const m of MOTTS)ICO['?'+m.id]=pix(24,24,.8,12,21.5,c=>drawMott(c,m.look,0),true).toDataURL();
for(const k in HEROES)ICO['!'+k]=FACE[k]=pix(36,36,1,18,Math.round(18+LOOKS[k].leg+LOOKS[k].th+LOOKS[k].hh*.4),c=>drawFigure(c,k,'s','idle',0,false),true).toDataURL();
const made={},once=(k,f)=>made[k]||(made[k]=f()); // sprites drawn on first use
const icon=(k,n)=>once(k+n,()=>pix(n,n,n/32,0,0,ICON[k]));
const spin=(k,n,i,col)=>once(k+n+'_'+i+(col||''),()=>pix(n,n,n/32,n/2,n/2,c=>{c.rotate(i/8*TAU);c.translate(-16,-16);ICON[k](c,col)}));
const coinTurn=i=>once('coin'+i,()=>pix(10,10,10/32,5,5,c=>{c.scale([1,.7,.25,.7][i],1);c.translate(-16,-16);ICON.coin(c)}));
const FLAMES=[['#ff7a4d','#ffdf94'],['#ffab2e','#fff8d8'],['#4f8cff','#e0f4ff'],['#5fc84a','#f0ffc0']].map(([p,q])=>[0,1].map(f=>pix(8,12,1,4,11,c=>{P2(c,f?'M0 -10Q4 -5 3 -1Q0 2 -3 -1Q-4 -5 0 -10Z':'M1 -8Q4 -4 3 -1Q0 2 -3 -1Q-4 -4 -2 -6Z',p);P2(c,'M0 -5Q2 -2 1 0H-1Q-2 -2 0 -5Z',q)}))),FLAME=FLAMES[0];
const SPARK=[['#7df0de','#d8fff6'],['#b9a0f0','#efe6ff'],['#ffdf94','#fff'],['#ff8f86','#ffe1dc']].map(([a,b],i)=>{const r=[3,3.6,4.4,5.4][i];return pix(12,16,1,6,8,c=>{P2(c,`M0 ${-r*1.4}L${r} 0L0 ${r*1.4}L${-r} 0Z`,INK);const q=r-1.3;P2(c,`M0 ${-q*1.4}L${q} 0L0 ${q*1.4}L${-q} 0Z`,a);P2(c,`M0 ${-q*1.4}L0 0L${-q} 0Z`,b)})});
const DIGIT=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717','02720'],NUM=['#fff','#ffdf94','#8fe0a0','#8fe8f4'].map(col=>DIGIT.map(g=>{const a=canvas(5,7),c=a.getContext('2d'),each=f=>[...g].forEach((v,y)=>{for(let x=0;x<3;x++)if(v>>(2-x)&1)f(x,y)});c.fillStyle=INK;each((x,y)=>c.fillRect(x,y,3,3));c.fillStyle=col;each((x,y)=>c.fillRect(x+1,y+1,1,1));return a}));

