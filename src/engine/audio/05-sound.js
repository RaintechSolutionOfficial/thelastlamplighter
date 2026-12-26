/* ---------- sound ---------- */
// Everything is synthesised: note() is a pitched voice, hiss() is filtered noise.
let AC,master,fxBus,musBus,musLow,verb,noise,ends=[],noteAt=0,beat=0;const last={};
function rig(ctx){AC=ctx;ends=[];const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g};
  const squash=ctx.createDynamicsCompressor();squash.threshold.value=-16;squash.ratio.value=10;squash.attack.value=.004;squash.release.value=.18;const lid=ctx.createWaveShaper(),curve=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.6?a:.6+.35*Math.tanh((a-.6)/.35))}lid.curve=curve;squash.connect(lid).connect(ctx.destination); // rounds off peaks, never clips
  
  master=gain(volume(),squash);fxBus=gain(2.3*save.set.effects/80,master);musLow=ctx.createBiquadFilter();musLow.type='lowpass';musLow.frequency.value=9000;musLow.connect(master);musBus=gain(save.set.music/100,musLow);
  const n=ctx.sampleRate;noise=ctx.createBuffer(1,n*2,n);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=ctx.createBuffer(2,n*1.6|0,n);for(const c of[0,1]){const q=ir.getChannelData(c);let z=0;for(let i=0;i<q.length;i++){z+=((Math.random()*2-1)-z)*.35;q[i]=z*(1-i/q.length)**3.2}}
  const conv=ctx.createConvolver();conv.buffer=ir;conv.connect(master);verb=gain(.55,conv)}
const volume=()=>save.set.mute?0:save.set.master/100;
function audioOn(){if(AC){AC.resume?.().catch(()=>{});return}try{rig(new(window.AudioContext||window.webkitAudioContext)())}catch{AC=null}}
function route(src,g,d,t,o){let end=g;if(AC.createStereoPanner&&o.pan){end=AC.createStereoPanner();end.pan.value=clamp(o.pan,-1,1);g.connect(end)}end.connect(o.bus||fxBus);if(o.rv){const w=AC.createGain();w.gain.value=o.rv;end.connect(w).connect(verb)}
  ends.push(t+d);src.onended=()=>end.disconnect();src.start(t,o.off||0);src.stop(t+d+.03)}
function shape(g,v,a,d,t){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+d)}
// Sounds still to finish, counted by end time, so a missed event can never use up the limit.
const quiet=o=>{if(!AC||save.set.mute)return true;if(ends.length>40)ends=ends.filter(t=>t>AC.currentTime);return ends.length>(o.bus?110:70)};
function note(f,d,o={}){if(quiet(o))return;const t=AC.currentTime+(o.at||0),x=AC.createOscillator(),g=AC.createGain();x.type=o.type||'triangle';x.frequency.setValueAtTime(f,t);if(o.to)x.frequency.exponentialRampToValueAtTime(o.to,t+d*(o.bend||1));if(o.det)x.detune.value=o.det;
  shape(g,o.v||.1,o.a||.004,d,t);if(o.lp){const q=AC.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(o.lp,t);if(o.lpTo)q.frequency.exponentialRampToValueAtTime(o.lpTo,t+d);x.connect(q).connect(g)}else x.connect(g);route(x,g,d,t,o)}
function hiss(d,o={}){if(quiet(o))return;const t=AC.currentTime+(o.at||0),x=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();x.buffer=noise;x.loop=true;q.type=o.type||'bandpass';q.Q.value=o.q||.9;q.frequency.setValueAtTime(o.f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);
  shape(g,o.v||.1,o.a||.003,d,t);x.connect(q).connect(g);route(x,g,d,t,{...o,off:Math.random()*1.5})}
const semi=(f,n)=>f*2**(n/12),PENTA=[0,2,4,7,9];let combo=0,comboAt=0;
const run=(list,gap,d,o)=>list.forEach((n,i)=>{note(semi(440,n),d,{...o,at:i*gap+(o.at||0)});note(semi(880,n),d*.6,{...o,type:'sine',v:o.v*.4,at:i*gap+(o.at||0)})});
const SFX={
  hit:p=>{hiss(.05,{v:.16,f:2200,to:600,pan:p});note(rnd(230,180),.06,{v:.09,to:80,pan:p})},
  crit:p=>{hiss(.09,{v:.22,f:3600,to:700,pan:p});note(980,.1,{v:.07,to:1480,type:'square',lp:3000,pan:p});note(160,.1,{v:.14,to:50,pan:p})},
  moth:p=>{note(rnd(980,820),.13,{v:.12,to:260,pan:p});hiss(.12,{v:.14,f:3200,to:900,pan:p})},
  mud:p=>{note(rnd(210,170),.16,{v:.16,to:55,type:'sine',pan:p});hiss(.14,{v:.16,f:700,to:180,type:'lowpass',pan:p})},
  bat:p=>{note(rnd(1700,1450),.09,{v:.05,to:2300,type:'square',lp:4000,pan:p});note(1500,.1,{v:.05,to:500,at:.06,pan:p})},
  hollow:p=>{note(rnd(560,480),.34,{v:.08,to:170,type:'sine',rv:.5,pan:p});note(rnd(840,720),.28,{v:.03,to:240,type:'sine',rv:.5,pan:p})},
  beetle:p=>{hiss(.07,{v:.26,f:2800,to:1200,q:2,pan:p});hiss(.12,{v:.2,f:900,to:300,at:.04,pan:p});note(150,.12,{v:.1,to:48,type:'square',lp:700,pan:p})},
  toad:p=>{for(const a of[0,.07])note(rnd(150,125),.11,{v:.13,to:75,type:'sawtooth',lp:650,at:a,pan:p})},
  rat:p=>{note(rnd(1500,1250),.08,{v:.06,to:2100,type:'triangle',pan:p});note(1700,.09,{v:.05,to:700,type:'triangle',at:.06,pan:p})},
  stump:p=>{hiss(.16,{v:.3,f:1400,to:260,q:1.6,pan:p});note(120,.2,{v:.2,to:52,type:'square',lp:600,pan:p});hiss(.3,{v:.12,f:3000,to:900,at:.08,pan:p})},
  hound:p=>{note(rnd(420,360),.26,{v:.1,to:180,type:'sawtooth',lp:1100,rv:.4,pan:p});hiss(.12,{v:.14,f:5200,to:2400,at:.05,pan:p})},
  candle:p=>{hiss(.25,{v:.18,f:3400,to:500,pan:p});note(rnd(900,760),.3,{v:.06,to:240,type:'sine',rv:.6,pan:p})},
  singer:p=>{for(const[n,a]of[[0,0],[-3,.09],[-8,.2]])note(semi(620,n),.32,{v:.07,type:'sine',at:a,rv:.6,pan:p})},
  mourner:p=>{note(rnd(480,430),.7,{v:.08,to:210,type:'sine',rv:.7,pan:p});note(rnd(500,450),.6,{v:.05,to:200,type:'triangle',rv:.7,pan:p})},
  shade:p=>{hiss(.3,{v:.18,f:2600,to:240,q:1.4,rv:.5,pan:p});note(140,.24,{v:.08,to:60,type:'sine',pan:p})},
  orrery:p=>{for(let i=0;i<4;i++)note(rnd(2200,1100),.14,{v:.05,type:'sine',at:i*.03,rv:.4,pan:p});hiss(.12,{v:.16,f:2400,to:700,q:2,pan:p})},
  // The newer creatures are relatives of the ones above: they fall with the family's voice, and one thing of their own on top.
  cinderimp:p=>{SFX.moth(p);hiss(.22,{v:.13,f:700,to:3000,a:.03,pan:p})},
  mirefrog:p=>{SFX.toad(p);note(rnd(520,440),.12,{v:.07,to:150,type:'sine',at:.11,pan:p})},
  rimebat:p=>{SFX.bat(p);note(rnd(2600,2200),.16,{v:.035,type:'sine',at:.05,rv:.3,pan:p})},
  ashfang:p=>{SFX.rat(p);note(rnd(300,250),.16,{v:.08,to:110,type:'sawtooth',lp:900,at:.03,pan:p})},
  thornling:p=>{SFX.stump(p);note(rnd(260,220),.18,{v:.07,to:420,type:'sawtooth',lp:900,at:.05,pan:p})},
  duskbat:p=>{SFX.bat(p);note(rnd(420,360),.3,{v:.06,to:150,type:'sine',at:.04,rv:.5,pan:p})},
  reedling:p=>{SFX.mud(p);hiss(.2,{v:.1,f:4200,to:1800,q:1.6,at:.04,pan:p})},
  frostling:p=>{SFX.mud(p);hiss(.09,{v:.15,f:6000,to:2600,q:1.6,at:.03,pan:p})},
  sparkimp:p=>{SFX.candle(p);hiss(.05,{v:.14,f:5200,to:1600,at:.05,pan:p})},
  graveimp:p=>{SFX.hollow(p);note(rnd(690,640),.5,{v:.035,type:'sine',at:.05,rv:.6,pan:p})},
  brambletoad:p=>{SFX.toad(p);hiss(.06,{v:.18,f:2400,to:900,q:2,at:.13,pan:p})},
  frostspitter:p=>{SFX.toad(p);hiss(.16,{v:.09,f:6200,to:2600,q:1.4,at:.06,pan:p})},
  starspitter:p=>{SFX.orrery(p);note(rnd(1900,1600),.4,{v:.045,to:420,type:'sine',at:.1,rv:.5,pan:p})},
  ashspitter:p=>{SFX.candle(p);note(rnd(230,190),.18,{v:.09,to:80,type:'sawtooth',lp:700,pan:p})},
  gloomspitter:p=>{SFX.shade(p);note(rnd(330,290),.35,{v:.06,to:120,type:'triangle',at:.05,rv:.5,pan:p})},
  skarcher:p=>{SFX.hollow(p);hiss(.08,{v:.14,f:2600,to:1100,q:2.4,at:.05,pan:p})},
  mage:p=>{SFX.shade(p);note(rnd(760,680),.36,{v:.04,to:1300,type:'sine',at:.04,rv:.6,pan:p})},
  wyvern:p=>{SFX.bat(p);note(rnd(300,250),.34,{v:.09,to:95,type:'sawtooth',lp:1200,rv:.3,pan:p})},
  zombie:p=>{SFX.mud(p);note(rnd(130,110),.32,{v:.09,to:62,type:'sawtooth',lp:520,pan:p})},
  goblin:p=>{SFX.rat(p);note(rnd(620,540),.12,{v:.05,to:300,type:'square',lp:1800,at:.05,pan:p})},
  troll:p=>{SFX.stump(p);note(rnd(92,80),.4,{v:.13,to:40,type:'sawtooth',lp:420,at:.03,pan:p})},
  smash:p=>{hiss(.12,{v:.32,f:2000,to:420,q:1.1,pan:p});for(const a of[0,.05,.09])note(rnd(320,190),.06,{v:.1,to:90,type:'square',lp:1300,at:a,pan:p})},
  crash:p=>{note(90,.6,{v:.34,to:28,type:'sine',pan:p});hiss(.8,{v:.34,f:1100,to:120,type:'lowpass',rv:.3,pan:p});for(let i=0;i<5;i++)hiss(.06,{v:.16,f:rnd(2400,900),q:2,at:.08+i*.07,pan:p})},
  gas:p=>{hiss(.7,{v:.26,f:300,to:2600,a:.05,pan:p});note(98,.5,{v:.2,to:42,type:'sine',pan:p})},
  gem:()=>{const n=performance.now();combo=n-comboAt<650?Math.min(combo+1,14):0;comboAt=n;const f=semi(523,PENTA[combo%5]+12*(combo/5|0));note(f,.13,{v:.1,type:'sine'});note(f*2,.09,{v:.045,type:'sine',at:.02})},
  coin:()=>{note(988,.07,{v:.055,type:'square',lp:5000});note(1319,.2,{v:.055,type:'square',lp:5000,at:.06,rv:.2})},
  ember:()=>{hiss(.12,{v:.24,f:700,to:2600});note(rnd(560,500),.11,{v:.09,to:230})},
  swing:p=>{hiss(.2,{v:.26,f:450,to:2100,q:1.4,a:.05,pan:p});note(240,.14,{v:.05,to:480,type:'sine',pan:p})},
  toss:()=>hiss(.18,{v:.24,f:500,to:1300,q:1.6,a:.04}),
  ignite:p=>{hiss(.06,{v:.12,f:6500,type:'highpass',pan:p});note(2300,.08,{v:.03,type:'sine',pan:p});note(3100,.07,{v:.025,type:'sine',at:.02,pan:p});hiss(.5,{v:.3,f:180,to:900,type:'lowpass',a:.06,at:.02,pan:p})},
  zap:p=>{hiss(.12,{v:.24,f:6500,to:900,q:.6,pan:p});note(rnd(1500,1200),.13,{v:.07,to:55,type:'sawtooth',lp:4500,lpTo:400,pan:p});hiss(.7,{v:.22,f:320,to:70,type:'lowpass',at:.03,rv:.35,pan:p})},
  moon:()=>{for(let i=0;i<3;i++)hiss(.07,{v:.26,f:1500+i*350,q:3,at:i*.055,a:.02});note(760,.2,{v:.035,to:430,type:'sine'})},
  boom:p=>{note(150,.32,{v:.34,to:32,type:'sine',pan:p});hiss(.38,{v:.34,f:1800,to:110,type:'lowpass',rv:.2,pan:p})},
  hurt:()=>{note(250,.24,{v:.2,to:62,type:'sawtooth',lp:1200,lpTo:250});hiss(.12,{v:.24,f:1100,to:250})},
  heart:()=>{note(72,.13,{v:.32,to:42,type:'sine'});note(62,.16,{v:.24,to:38,type:'sine',at:.17})},
  step:()=>hiss(.045,{v:.09,f:rnd(620,420),to:180,type:'lowpass'}),
  spit:p=>{note(330,.1,{v:.11,to:720,type:'sine',pan:p});hiss(.06,{v:.05,f:1500,pan:p})},
  lamp:()=>{hiss(.35,{v:.15,f:300,to:1800,a:.05});run([7,12,16,19],.07,.5,{v:.055,rv:.6})},
  food:()=>run([0,4,7],.06,.2,{v:.07,type:'sine'}),
  wasp:p=>{for(let i=0;i<3;i++)note(rnd(235,215),.16,{v:.035,to:rnd(290,260),type:'sawtooth',lp:1400,a:.03,at:i*.17,pan:p})},
  fairy:()=>run([19,24,28,31],.07,.4,{v:.03,type:'sine',rv:.6}),
  lure:()=>run([12,14,16,19,21,24,26],.035,.25,{v:.04,type:'sine',rv:.5}),
  bomb:()=>{SFX.boom(0);note(60,1,{v:.3,to:24,type:'sine'});hiss(1.1,{v:.24,f:900,to:60,type:'lowpass',rv:.6})},
  level:()=>{run([3,7,10,15],.065,.35,{v:.075,rv:.45});hiss(.5,{v:.07,f:1200,to:6500,a:.25})},
  chest:()=>{for(let i=0;i<4;i++)note(120+i*14,.06,{v:.06,type:'sawtooth',lp:700,at:i*.06});hiss(.1,{v:.2,f:600,to:200,at:.28});run([3,7,10,15,19,22],.08,.45,{v:.07,rv:.5,at:.32})},
  evolve:()=>{hiss(1,{v:.16,f:300,to:6000,a:.8});note(110,1,{v:.12,to:440,type:'sawtooth',lp:900,a:.7});run([3,7,10,15,19,22,27],.07,.8,{v:.085,rv:.7,at:.8});SFX.boom(0)},
  boss:()=>{for(const[f,a]of[[55,0],[82.4,0],[110,.02],[58.3,.75],[87.3,.75]])note(f,1.5,{v:.13,type:'sawtooth',lp:260,lpTo:1100,a:.12,at:a,rv:.4});note(48,1.6,{v:.32,to:28,type:'sine'});hiss(1.4,{v:.14,f:140,to:600,type:'lowpass',a:.5,rv:.4})},
  leap:p=>{note(110,.35,{v:.16,to:420,type:'sine',pan:p});hiss(.35,{v:.16,f:300,to:1500,a:.05,pan:p})},
  land:p=>{SFX.boom(p);note(70,.5,{v:.34,to:26,type:'sine',pan:p})},
  dash:p=>hiss(.6,{v:.3,f:2400,to:250,q:1.2,a:.04,rv:.3,pan:p}),
  snuff:()=>{hiss(1.3,{v:.26,f:2600,to:120,q:1.3,rv:.5});note(440,1.3,{v:.09,to:55,type:'sine',rv:.6});note(466,1.3,{v:.06,to:58,type:'sine',rv:.6})},
  fall:()=>{note(330,1.5,{v:.16,to:30,type:'sawtooth',lp:900,lpTo:90,rv:.5});note(220,1.6,{v:.2,to:24,type:'sine'})},
  revive:()=>{hiss(.7,{v:.22,f:300,to:4200,a:.3});run([0,7,12,16,19,24],.06,.6,{v:.08,rv:.6})},
  die:()=>{note(392,.9,{v:.12,to:65,type:'triangle',rv:.5});hiss(1,{v:.2,f:2400,to:140,rv:.4,at:.1})},
  over:()=>[[0,0],[-4,.32],[-5,.64],[-12,1.02]].forEach(([n,a])=>{for(const f of[220,329.6])note(semi(f,n),n<-9?1.5:.5,{v:.085,at:a,rv:.55})}),
  win:()=>{[[0,0],[0,.14],[0,.28],[5,.42],[7,.8],[12,1.15]].forEach(([n,a])=>{for(const k of[0,4,7])note(semi(261.6,n+k),n>11?1.6:.34,{v:.055,type:'square',lp:2400,at:a,rv:.4});note(semi(65.4,n),.4,{v:.16,at:a})})},
  buy:()=>{SFX.coin();run([12,16,19],.05,.25,{v:.05,at:.12,rv:.3})},
  ui:()=>{note(520,.05,{v:.05,type:'square',lp:2600});note(780,.07,{v:.04,type:'square',lp:2600,at:.03})},
  peg:()=>{note(rnd(1350,1250),.03,{v:.05,type:'square',lp:3600});hiss(.02,{v:.08,f:3000})},
  tier:()=>run([12,16,19],.045,.25,{v:.06,rv:.3}),
  trick:()=>{run([7,12,16],.07,.35,{v:.06,rv:.45});hiss(.3,{v:.08,f:900,to:4200,a:.12})},
  ward:()=>{note(880,.35,{v:.07,to:1760,type:'sine',rv:.4});hiss(.25,{v:.12,f:4200,to:1800,q:2})},
  medal:()=>{run([7,14,19,26],.09,.6,{v:.07,rv:.6});note(110,.5,{v:.1})},
  beam:p=>{note(1320,.3,{v:.06,to:660,type:'sine',rv:.4,pan:p});hiss(.3,{v:.12,f:5200,to:1600,q:2,pan:p})},
  ice:p=>{for(let i=0;i<4;i++)note(rnd(2600,1700),.1,{v:.04,type:'sine',at:i*.035,rv:.3,pan:p});hiss(.18,{v:.16,f:6200,to:2600,q:1.4,pan:p})},
  shot:p=>{hiss(.09,{v:.3,f:2600,to:300,pan:p});note(210,.09,{v:.16,to:60,type:'square',lp:1500,pan:p})},
  reload:()=>{for(const[f,a]of[[900,0],[1250,.12],[760,.3]])note(f,.04,{v:.05,type:'square',lp:3200,at:a})},
  bell:p=>{for(const[k,v]of[[1,.12],[2.01,.06],[2.98,.04],[4.2,.02]])note(330*k,1.4/k**.4,{v,type:'sine',rv:.6,pan:p})},
  harvest:()=>{SFX.swing(0);hiss(.9,{v:.26,f:3800,to:200,q:1.2,a:.1,rv:.5});note(82,1,{v:.26,to:36,type:'sine',at:.1})},
  ready:()=>run([12,19,24],.06,.4,{v:.05,rv:.5}),
  ultimate:()=>{note(65,1.1,{v:.3,to:33,type:'sine'});hiss(.8,{v:.2,f:200,to:5200,a:.35,rv:.5});run([0,7,12,19,24],.05,.7,{v:.07,rv:.7,at:.1})},
  rite:()=>{for(const[f,a]of[[73.4,0],[110,.3],[146.8,.6],[155.6,.9]])note(f,2.2,{v:.1,type:'sawtooth',lp:300,lpTo:1400,a:.4,at:a,rv:.6});hiss(2.6,{v:.14,f:120,to:1800,type:'lowpass',a:1.6,rv:.5})},
  found:()=>{run([0,4,7,11,14],.09,.7,{v:.06,rv:.7});hiss(.6,{v:.06,f:3000,to:7000,a:.3})},
  reel:()=>note(rnd(900,840),.025,{v:.045,type:'square',lp:3000}),
  drum:()=>{note(110,.12,{v:.26,to:52,type:'sine'});hiss(.05,{v:.1,f:1800})},
  unlock:()=>{for(const[n,a]of[[0,0],[4,.18],[7,.36],[12,.6],[16,.6],[19,.62]])note(semi(392,n),n>7?1.8:.5,{v:.07,at:a,rv:.7});note(98,1.8,{v:.16,at:.6});hiss(1.2,{v:.08,f:800,to:7000,a:.7})},
  tick:()=>note(640,.03,{v:.022,type:'square',lp:2200})
};
// x is a world position: sounds come from the side they happen on. A sound that does not exist stays silent: it must never stop the game.
function sfx(k,gap=.05,x){const n=performance.now()/1000;if(!AC||n-(last[k]||0)<gap)return;last[k]=n;SFX[k]?.(x===undefined||!G?0:clamp((x-G.x)/(VW/2),-1,1)*.75)}
// Music builds with the night: arpeggio and pad, then bass, drums, melody; bosses get their own chords.
const CHORDS=[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],DREAD=[[0,3,7],[1,5,8],[0,3,7],[-1,4,8]],TUNE=[12,,,15,,14,12,,10,,,7,,,,,8,,,12,,10,8,,7,,,,3,,5,,7,,,10,,12,15,,14,,,10,,,,,12,,14,,10,,7,,5,,,,7,,,,];
function bar16(b,at,m,boss){const i=b&15,c=(boss?DREAD:CHORDS)[(b>>4)&3],o={bus:musBus,at},A=semi(220,G?P.key:0);
  if(i===0)for(const n of c)for(const d of[-7,7])note(semi(A/2,n),2.3,{...o,v:.02,type:'sawtooth',lp:420,lpTo:900,a:.5,det:d,rv:.25});
  if(i%2===0||boss)note(semi(A*2,c[[0,1,2,1,0,2,1,2][(i>>(boss?0:1))&7]]+(i>7?12:0)),.22,{...o,v:boss?.022:.026,type:'square',lp:1500,rv:.35});
  if(m>=.5&&(boss?i%2===0:[0,3,6,8,11,14].includes(i)))note(semi(A/4,c[0]+(i===14?7:0)),.24,{...o,v:.17,lp:500});
  if(m>=1||boss){if(i===0||i===8||(boss&&(i===6||i===14)))note(125,.16,{...o,v:.3,to:42,type:'sine'});if(i===4||i===12){hiss(.13,{...o,v:.12,f:1900,q:.6,rv:.12});note(190,.08,{...o,v:.07,to:120})}}
  if((m>=2||boss)&&i%2)hiss(.035,{...o,v:.035,f:8000,type:'highpass'});
  const t=TUNE[b&63];if(m>=1.5&&!boss&&(b>>6)&1&&t!==undefined)note(semi(A,t),.32,{...o,v:.05,rv:.45})}
function music(){if(!AC||AC.state!=='running')return;const calmed=mode!=='play';musLow.frequency.setTargetAtTime(calmed?(mode==='title'?2600:480):9000,AC.currentTime,.12);
  if(save.set.mute||!save.set.music||mode==='dying'||mode==='over'){noteAt=0;return}
  if(noteAt<AC.currentTime)noteAt=AC.currentTime+.06;while(noteAt<AC.currentTime+.3){bar16(beat++,noteAt-AC.currentTime,G?G.t/60:0,!!G?.boss);noteAt+=G?.boss?.118:.138}}

