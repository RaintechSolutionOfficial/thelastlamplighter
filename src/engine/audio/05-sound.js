/* ---------- sound ---------- */
// Everything is synthesised: note() is a pitched voice, hiss() is filtered noise.
let AC,master,fxBus,musBus,musLow,verb,noise,ends=[],noteAt=0,beat=0,smallBus,midBus,edgeBus,musDuck;const last={},warm={};
// What sfx() asks of the voices it starts: softer or off pitch after a repeat or from far away, how crowded it may be, and where to go.
const voice={g:1,c:0,max:70,to:null};
function rig(ctx){AC=ctx;ends=[];const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g};
  const squash=ctx.createDynamicsCompressor();squash.threshold.value=-16;squash.ratio.value=10;squash.attack.value=.004;squash.release.value=.18;const lid=ctx.createWaveShaper(),curve=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.6?a:.6+.35*Math.tanh((a-.6)/.35))}lid.curve=curve;squash.connect(lid).connect(ctx.destination); // rounds off peaks, never clips
  const filter=(type,f,to)=>{const q=ctx.createBiquadFilter();q.type=type;q.frequency.value=f;q.Q.value=-3;q.connect(to);return q};
  master=gain(volume(),squash);const floor=filter('highpass',30,master);fxBus=gain(2.3*save.set.effects/80,floor); // stacked lows nobody hears must not eat the headroom
  // Small sounds pass their own gain so big ones can push them down; far ones lose some top on the way.
  smallBus=gain(1,fxBus);midBus=filter('lowpass',9000,smallBus);edgeBus=filter('lowpass',4500,smallBus);
  musLow=ctx.createBiquadFilter();musLow.type='lowpass';musLow.frequency.value=9000;musLow.connect(master);musDuck=gain(1,musLow);musBus=gain(save.set.music/100,musDuck);
  const n=ctx.sampleRate;noise=ctx.createBuffer(1,n*2,n);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=ctx.createBuffer(2,n*1.6|0,n);for(const c of[0,1]){const q=ir.getChannelData(c);let z=0;for(let i=0;i<q.length;i++){z+=((Math.random()*2-1)-z)*.35;q[i]=z*(1-i/q.length)**3.2}}
  const conv=ctx.createConvolver();conv.buffer=ir;conv.connect(floor);verb=gain(.55,conv)}
const volume=()=>save.set.mute?0:save.set.master/100;
function audioOn(){if(AC){AC.resume?.().catch(()=>{});return}try{rig(new(window.AudioContext||window.webkitAudioContext)())}catch{AC=null}}
function route(src,g,d,t,o){let end=g;if(AC.createStereoPanner&&o.pan){end=AC.createStereoPanner();end.pan.value=clamp(o.pan,-1,1);g.connect(end)}end.connect(o.bus||voice.to||fxBus);if(o.rv){const w=AC.createGain();w.gain.value=o.rv;end.connect(w).connect(verb)}
  ends.push(t+d);src.onended=()=>end.disconnect();src.start(t,o.off||0);src.stop(t+d+.03)}
function shape(g,v,a,d,t){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+d)}
// Sounds still to finish, counted by end time, so a missed event can never use up the limit.
const quiet=o=>{if(!AC||save.set.mute)return true;if(ends.length>40)ends=ends.filter(t=>t>AC.currentTime);return ends.length>(o.bus?110:voice.max)};
function note(f,d,o={}){if(quiet(o))return;const t=AC.currentTime+(o.at||0),x=AC.createOscillator(),g=AC.createGain();x.type=o.type||'triangle';x.frequency.setValueAtTime(f,t);if(o.to)x.frequency.exponentialRampToValueAtTime(o.to,t+d*(o.bend||1));const off=o.bus?0:voice.c;if(o.det||off)x.detune.value=(o.det||0)+off;
  shape(g,(o.v||.1)*(o.bus?1:voice.g),o.a||.004,d,t);if(o.lp){const q=AC.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(o.lp,t);if(o.lpTo)q.frequency.exponentialRampToValueAtTime(o.lpTo,t+d);x.connect(q).connect(g)}else x.connect(g);route(x,g,d,t,o)}
function hiss(d,o={}){if(quiet(o))return;const t=AC.currentTime+(o.at||0),x=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();x.buffer=noise;x.loop=true;q.type=o.type||'bandpass';q.Q.value=o.q||.9;q.frequency.setValueAtTime(o.f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);
  if(!o.bus&&voice.c)q.detune.value=voice.c;shape(g,(o.v||.1)*(o.bus?1:voice.g),o.a||.003,d,t);x.connect(q).connect(g);route(x,g,d,t,{...o,off:Math.random()*1.5})}
const semi=(f,n)=>f*2**(n/12),PENTA=[0,2,4,7,9];let combo=0,comboAt=0;
const run=(list,gap,d,o)=>list.forEach((n,i)=>{note(semi(440,n),d,{...o,at:i*gap+(o.at||0)});note(semi(880,n),d*.6,{...o,type:'sine',v:o.v*.4,at:i*gap+(o.at||0)})});
// A few percent either way, so that no two of a kind are the very same sound.
const jit=f=>f*rnd(1.05,.95);
const SFX={
  hit:p=>{hiss(.05,{v:.16,f:jit(2200),to:600,pan:p});note(rnd(230,180),.06,{v:.09,to:80,pan:p})},
  crit:p=>{hiss(.025,{v:.2,f:jit(4800),q:.7,pan:p});hiss(.09,{v:.18,f:jit(3600),to:700,pan:p});note(jit(980),.1,{v:.06,to:1480,type:'square',lp:3000,pan:p});note(jit(120),.1,{v:.14,to:42,type:'sine',pan:p})},
  // A hit by element: as short and quiet as `hit`, told apart by what it sounds made of.
  hitfire:p=>{hiss(.03,{v:.13,f:jit(1700),pan:p});hiss(.08,{v:.13,f:jit(5000),to:7500,type:'highpass',a:.008,pan:p})},
  hitstorm:p=>{note(jit(1900),.05,{v:.07,to:280,type:'sawtooth',lp:6000,pan:p});hiss(.025,{v:.22,f:jit(6000),pan:p});hiss(.03,{v:.13,f:jit(3800),at:.03,pan:p})},
  hitfrost:p=>{note(jit(3300),.07,{v:.055,type:'sine',pan:p});note(jit(4700),.05,{v:.035,type:'sine',at:.008,pan:p});hiss(.03,{v:.17,f:jit(6500),q:2,pan:p})},
  hitvenom:p=>{note(jit(340),.065,{v:.08,to:110,type:'sine',pan:p});hiss(.075,{v:.16,f:jit(1100),to:280,type:'lowpass',pan:p})},
  hitlight:p=>{note(jit(1760),.085,{v:.07,type:'sine',pan:p});note(jit(2640),.065,{v:.04,type:'sine',pan:p});hiss(.015,{v:.1,f:jit(5200),pan:p})},
  hitshadow:p=>{hiss(.085,{v:.2,f:jit(520),to:180,type:'lowpass',a:.012,pan:p});note(jit(210),.075,{v:.06,to:100,type:'sine',a:.012,pan:p})},
  hitsteel:p=>{note(jit(1250),.075,{v:.045,type:'square',lp:5000,pan:p});note(jit(1870),.065,{v:.035,type:'square',lp:5000,pan:p});hiss(.025,{v:.17,f:jit(3500),q:2,pan:p})},
  // The weapons, each with a voice of its own: the way it starts, what it is made of, and how it dies away.
  stone:p=>{note(jit(130),.16,{v:.09,to:62,type:'sine',pan:p});hiss(.42,{v:.24,f:jit(520),to:270,q:1.2,a:.04,pan:p});hiss(.5,{v:.09,f:jit(3600),to:2200,q:4,a:.14,at:.07,rv:.2,pan:p})},
  clack:p=>{hiss(.03,{v:.32,f:jit(2400),q:1.5,pan:p});note(jit(640),.06,{v:.1,to:380,type:'square',lp:2600,pan:p});note(jit(200),.1,{v:.14,to:120,type:'sine',pan:p});hiss(.12,{v:.07,f:jit(1000),to:400,at:.02,rv:.3,pan:p})},
  thorn:p=>{for(let i=0;i<4;i++){hiss(.05,{v:.24,f:jit(1400+i*520),q:2.2,at:i*.045,pan:p});note(jit(260+i*90),.05,{v:.06,to:520+i*150,type:'sawtooth',lp:2600,at:i*.045,pan:p})}hiss(.17,{v:.1,f:900,to:240,type:'lowpass',at:.17,pan:p})},
  icicle:p=>{note(jit(3200),.24,{v:.045,to:850,type:'sine',a:.02,pan:p});hiss(.22,{v:.22,f:jit(5200),to:1500,q:3,a:.03,pan:p});note(jit(2600),.07,{v:.045,type:'sine',pan:p});note(jit(3900),.05,{v:.03,type:'sine',at:.015,pan:p})},
  rocket:p=>{hiss(.05,{v:.14,f:jit(500),pan:p});note(jit(520),.42,{v:.045,to:2200,type:'sine',a:.08,pan:p});hiss(.48,{v:.14,f:jit(900),to:5000,q:1.6,a:.1,pan:p});for(let i=0;i<4;i++)hiss(.025,{v:.08,f:rnd(6000,4000),q:3,at:.1+i*.09,pan:p})},
  firework:p=>{note(jit(130),.2,{v:.17,to:46,type:'sine',pan:p});hiss(.14,{v:.2,f:jit(1600),to:300,type:'lowpass',pan:p});for(let i=0,n=rnd(8,5)|0;i<n;i++){const at=.1+i*.055+rnd(.03);hiss(.04,{v:.2,f:rnd(7000,2400),q:3,at,rv:.25,pan:p});note(rnd(2800,1500),.06,{v:.018,type:'sine',at,pan:p})}},
  coil:p=>{for(let i=0;i<3;i++){note(jit(900+i*260),.07,{v:.065,to:300,type:'sawtooth',lp:5000,at:i*.062,pan:p});hiss(.045,{v:.19,f:jit(4500),q:1.5,at:i*.062,pan:p})}hiss(.11,{v:.06,f:7000,type:'highpass',at:.18,pan:p})},
  thunder:p=>{hiss(.07,{v:.29,f:jit(3500),to:900,q:.5,pan:p});note(jit(140),.4,{v:.15,to:36,type:'sine',pan:p});hiss(.1,{v:.13,f:jit(1500),at:.05,pan:p});hiss(1.1,{v:.17,f:jit(520),to:60,type:'lowpass',at:.04,rv:.4,pan:p})},
  gust:p=>{note(jit(115),.24,{v:.04,to:72,type:'sine',a:.04,pan:p});hiss(.65,{v:.23,f:jit(360),to:1400,q:.8,a:.2,pan:p});hiss(.5,{v:.1,f:jit(1900),to:600,q:2.4,a:.15,at:.15,rv:.2,pan:p})},
  globe:p=>{hiss(.07,{v:.09,f:jit(850),pan:p});for(let i=0;i<5;i++)note(rnd(3600,2000),.2,{v:.03,type:'sine',at:i*.045,rv:.35,pan:p});hiss(.5,{v:.085,f:jit(5200),to:2600,a:.15,at:.05,pan:p})},
  wasps:p=>{for(let i=0;i<3;i++)note(jit(225+i*19),.22,{v:.05,to:jit(305),type:'sawtooth',lp:2200,a:.02,at:i*.02,pan:p});hiss(.24,{v:.08,f:jit(1500),q:3,a:.03,pan:p})},
  pop:p=>{note(jit(270),.1,{v:.11,to:70,type:'sine',pan:p});hiss(.06,{v:.19,f:jit(850),to:250,type:'lowpass',pan:p});hiss(.2,{v:.08,f:jit(1600),to:500,a:.02,at:.04,pan:p})},
  vine:p=>{note(jit(140),.3,{v:.063,to:230,type:'sawtooth',lp:750,a:.03,pan:p});for(let i=0;i<4;i++)hiss(.025,{v:.15,f:rnd(1500,700),q:6,at:i*.055,pan:p});hiss(.3,{v:.13,f:jit(3600),to:1800,a:.08,at:.06,pan:p})},
  adder:p=>{note(jit(210),.1,{v:.05,to:120,type:'sawtooth',lp:600,pan:p});hiss(.45,{v:.15,f:jit(6500),to:4000,q:1.2,a:.06,pan:p});for(let i=0;i<6;i++)hiss(.02,{v:.2,f:jit(2600),q:4,at:.1+i*.035,pan:p})},
  star:p=>{note(jit(2400),.5,{v:.04,to:800,type:'sine',a:.02,rv:.45,pan:p});for(let i=0;i<4;i++)note(jit(3000-i*450),.14,{v:.032,type:'sine',at:i*.08,rv:.45,pan:p});hiss(.38,{v:.07,f:jit(6000),to:2000,q:2,a:.05,pan:p})},
  starhit:p=>{const k=jit(1047);note(jit(150),.18,{v:.14,to:50,type:'sine',pan:p});hiss(.035,{v:.17,f:jit(3000),pan:p});for(const m of[1,1.5,2])note(k*m,.38,{v:.045,type:'sine',rv:.4,pan:p})},
  plant:p=>{hiss(.04,{v:.22,f:jit(900),q:2,pan:p});note(jit(150),.14,{v:.15,to:70,type:'sine',pan:p});hiss(.38,{v:.16,f:300,to:1500,a:.08,at:.13,pan:p});note(jit(660),.3,{v:.04,type:'sine',at:.18,rv:.35,pan:p})},
  mote:p=>{note(jit(1500),.085,{v:.038,to:850,type:'sine',pan:p});hiss(.03,{v:.07,f:jit(4000),q:2,pan:p})},
  rook:p=>{note(jit(520),.22,{v:.075,to:360,type:'sawtooth',lp:1800,a:.02,pan:p});note(jit(548),.2,{v:.035,to:350,type:'square',lp:1500,a:.02,pan:p});hiss(.18,{v:.11,f:jit(1500),to:900,q:3,pan:p});for(const at of[.22,.32])hiss(.07,{v:.13,f:jit(520),to:200,type:'lowpass',a:.02,at,pan:p})},
  grave:p=>{hiss(.5,{v:.125,f:jit(650),to:120,type:'lowpass',a:.03,pan:p});for(let i=0;i<4;i++)hiss(.04,{v:.085,f:rnd(1600,600),q:2,at:i*.07,pan:p});note(jit(130),.6,{v:.055,to:70,type:'sine',a:.1,rv:.4,pan:p});note(jit(197),.55,{v:.022,to:104,a:.15,rv:.4,pan:p})},
  saw:p=>{hiss(.04,{v:.12,f:jit(3000),pan:p});note(jit(880),.36,{v:.03,type:'square',lp:4000,rv:.2,pan:p});note(jit(2350),.32,{v:.03,type:'sine',pan:p});note(jit(110),.34,{v:.065,to:175,type:'sawtooth',lp:1400,a:.05,pan:p});hiss(.34,{v:.16,f:jit(2800),to:4200,q:4,a:.05,pan:p})},
  chew:p=>{hiss(.06,{v:.12,f:jit(2200),to:3600,q:3,pan:p});note(jit(135),.06,{v:.035,type:'sawtooth',lp:1800,pan:p})},
  anchor:p=>{for(let i=0,n=rnd(6,4)|0;i<n;i++){const at=i*.045+rnd(.012);note(rnd(1300,900),.03,{v:.05,type:'square',lp:3500,at,pan:p});hiss(.025,{v:.19,f:rnd(3600,2200),q:4,at,pan:p})}hiss(.36,{v:.2,f:jit(300),to:1200,q:1.4,a:.15,at:.08,pan:p})},
  scythe:p=>{hiss(.3,{v:.3,f:jit(250),to:1200,q:1.6,a:.09,pan:p});note(jit(130),.24,{v:.065,to:240,type:'sine',a:.05,pan:p});hiss(.18,{v:.08,f:jit(3000),to:1400,q:4,at:.12,rv:.2,pan:p})},
  whirl:p=>{hiss(.7,{v:.145,f:jit(220),to:900,type:'lowpass',a:.25,pan:p});hiss(.6,{v:.075,f:jit(700),to:1600,q:1.2,a:.2,at:.08,pan:p});note(jit(72),.65,{v:.043,to:112,type:'sine',a:.2,pan:p});for(let i=0;i<4;i++)hiss(.02,{v:.06,f:rnd(4000,2000),q:3,at:.2+i*.09,pan:p})},
  steam:p=>{hiss(.04,{v:.1,f:jit(2000),pan:p});hiss(.52,{v:.09,f:jit(5000),type:'highpass',a:.05,pan:p});note(jit(2100),.48,{v:.014,to:2350,type:'sine',a:.15,pan:p})},
  serpent:p=>{note(jit(76),.7,{v:.055,to:55,type:'sawtooth',lp:350,a:.12,pan:p});note(jit(80),.65,{v:.03,to:58,type:'sawtooth',lp:300,a:.12,pan:p});hiss(.7,{v:.12,f:jit(500),to:1600,q:.8,a:.2,pan:p});hiss(.4,{v:.05,f:jit(6000),to:3500,a:.1,at:.25,rv:.2,pan:p})},
  splash:p=>{note(jit(300),.1,{v:.11,to:90,type:'sine',pan:p});hiss(.2,{v:.22,f:jit(1200),to:250,type:'lowpass',pan:p});for(let i=0;i<4;i++)note(rnd(700,350),.05,{v:.045,to:rnd(1400,900),type:'sine',at:.08+i*.05,pan:p})},
  pour:p=>{hiss(.03,{v:.11,f:jit(2000),pan:p});hiss(.3,{v:.23,f:jit(500),to:1500,q:2,a:.08,pan:p});for(let i=0;i<3;i++)note(rnd(520,380),.07,{v:.045,to:800,type:'sine',at:.05+i*.07,pan:p})},
  toll:p=>{const k=jit(110);for(const[m,v]of[[1,.05],[2.01,.033],[2.4,.019],[3,.015],[4.2,.007]])note(k*m,2.6/m**.4,{v,type:'sine',rv:.5,pan:p});hiss(.06,{v:.1,f:jit(1200),pan:p});note(k/2,1.6,{v:.04,type:'sine',pan:p})},
  spiral:p=>{const k=jit(880);hiss(.68,{v:.13,f:jit(1500),to:5500,q:3,a:.3,rv:.35,pan:p});for(let i=0;i<4;i++)note(semi(k,i*5),.3,{v:.022,to:semi(k,i*5+2),type:'sine',a:.08,at:i*.09,rv:.4,pan:p})},
  flare:p=>{note(jit(185),.3,{v:.025,to:112,type:'sine',a:.04,pan:p});hiss(.26,{v:.045,f:jit(650),to:260,type:'lowpass',a:.05,pan:p});hiss(.025,{v:.022,f:jit(1500),pan:p})},
  moth:p=>{note(rnd(980,820),.13,{v:.12,to:260,pan:p});hiss(.12,{v:.14,f:3200,to:900,pan:p})},
  mud:p=>{note(rnd(210,170),.16,{v:.16,to:55,type:'sine',pan:p});hiss(.14,{v:.16,f:700,to:180,type:'lowpass',pan:p})},
  bat:p=>{note(rnd(1700,1450),.09,{v:.05,to:2300,type:'square',lp:4000,pan:p});note(1500,.1,{v:.05,to:500,at:.06,pan:p})},
  hollow:p=>{note(rnd(560,480),.34,{v:.08,to:170,type:'sine',rv:.5,pan:p});note(rnd(840,720),.28,{v:.03,to:240,type:'sine',rv:.5,pan:p})},
  beetle:p=>{hiss(.07,{v:.26,f:2800,to:1200,q:2,pan:p});hiss(.12,{v:.2,f:900,to:300,at:.04,pan:p});note(jit(150),.12,{v:.1,to:48,type:'square',lp:700,pan:p})},
  toad:p=>{for(const a of[0,.07])note(rnd(150,125),.11,{v:.13,to:75,type:'sawtooth',lp:650,at:a,pan:p})},
  rat:p=>{note(rnd(1500,1250),.08,{v:.06,to:2100,type:'triangle',pan:p});note(1700,.09,{v:.05,to:700,type:'triangle',at:.06,pan:p})},
  stump:p=>{hiss(.16,{v:.3,f:1400,to:260,q:1.6,pan:p});note(jit(120),.2,{v:.2,to:52,type:'square',lp:600,pan:p});hiss(.3,{v:.12,f:3000,to:900,at:.08,pan:p})},
  hound:p=>{note(rnd(420,360),.26,{v:.1,to:180,type:'sawtooth',lp:1100,rv:.4,pan:p});hiss(.12,{v:.14,f:5200,to:2400,at:.05,pan:p})},
  candle:p=>{hiss(.25,{v:.18,f:3400,to:500,pan:p});note(rnd(900,760),.3,{v:.06,to:240,type:'sine',rv:.6,pan:p})},
  singer:p=>{const k=rnd(628,612);for(const[n,a]of[[0,0],[-3,.09],[-8,.2]])note(semi(k,n),.32,{v:.07,type:'sine',at:a,rv:.6,pan:p})},
  mourner:p=>{note(rnd(480,430),.7,{v:.08,to:210,type:'sine',rv:.7,pan:p});note(rnd(500,450),.6,{v:.05,to:200,type:'triangle',rv:.7,pan:p})},
  shade:p=>{hiss(.3,{v:.18,f:2600,to:240,q:1.4,rv:.5,pan:p});note(jit(140),.24,{v:.08,to:60,type:'sine',pan:p})},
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
  smash:p=>{note(jit(110),.12,{v:.09,to:50,type:'sine',pan:p});hiss(.12,{v:.31,f:jit(2000),to:420,q:1.1,pan:p});for(const a of[0,.05,.09])note(rnd(320,190),.06,{v:.1,to:90,type:'square',lp:1300,at:a,pan:p})},
  crash:p=>{hiss(.04,{v:.22,f:jit(2200),q:.7,pan:p});note(jit(90),.6,{v:.33,to:28,type:'sine',pan:p});hiss(.8,{v:.34,f:jit(1100),to:120,type:'lowpass',rv:.3,pan:p});for(let i=0;i<5;i++)hiss(.06,{v:.16,f:rnd(2400,900),q:2,at:.08+i*.07,pan:p})},
  click:p=>{note(jit(1900),.03,{v:.07,to:900,type:'square',lp:4000,pan:p});note(jit(520),.05,{v:.08,to:240,type:'square',lp:1800,at:.03,pan:p})},
  spikes:p=>{hiss(.09,{v:.22,f:jit(5200),to:1700,q:2.4,pan:p});for(const a of[0,.02,.05])note(rnd(2600,1900),.11,{v:.045,to:rnd(1500,1100),type:'triangle',at:a,pan:p});note(jit(130),.12,{v:.14,to:60,type:'sine',pan:p})},
  snare:p=>{hiss(.03,{v:.26,f:jit(4200),pan:p});note(jit(1300),.09,{v:.1,to:420,type:'square',lp:3600,pan:p});note(jit(2700),.35,{v:.03,to:2500,type:'triangle',at:.02,rv:.2,pan:p})},
  dig:p=>{for(const a of[0,.09,.19])hiss(.1,{v:.17,f:rnd(900,500),to:180,type:'lowpass',at:a,pan:p});note(jit(82),.35,{v:.08,to:52,type:'sawtooth',lp:360,pan:p})},
  dart:p=>{hiss(.09,{v:.17,f:jit(3600),to:1300,q:3,pan:p});note(jit(640),.07,{v:.06,to:260,type:'triangle',pan:p})},
  glare:p=>{note(jit(310),.5,{v:.05,to:620,type:'sawtooth',lp:1100,pan:p});note(jit(1240),.42,{v:.02,to:1860,type:'sine',at:.05,rv:.4,pan:p})},
  hissing:p=>hiss(.8,{v:.13,f:jit(2400),to:5200,q:1.6,a:.3,pan:p}),
  jet:p=>{hiss(.75,{v:.3,f:jit(900),to:300,a:.02,pan:p});hiss(.6,{v:.14,f:4200,to:1800,q:.7,pan:p});note(jit(70),.5,{v:.12,to:44,type:'sawtooth',lp:260,pan:p})},
  creak:p=>{for(const a of[0,.13,.3])note(rnd(420,300),.11,{v:.055,to:rnd(260,190),type:'sawtooth',lp:1300,at:a,pan:p});hiss(.5,{v:.05,f:3000,to:5200,at:.2,pan:p})},
  gas:p=>{hiss(.04,{v:.14,f:jit(600),pan:p});hiss(.7,{v:.26,f:jit(300),to:2600,a:.05,pan:p});note(jit(98),.5,{v:.19,to:42,type:'sine',pan:p});for(let i=0;i<3;i++)note(rnd(320,200),.05,{v:.03,to:rnd(600,420),type:'sine',at:.1+i*.11,pan:p})},
  gem:()=>{const n=performance.now();combo=n-comboAt<650?Math.min(combo+1,14):0;comboAt=n;const f=semi(523,PENTA[combo%5]+12*(combo/5|0));note(f,.13,{v:.1,type:'sine'});note(f*2,.09,{v:.045,type:'sine',at:.02})},
  coin:()=>{note(988,.07,{v:.055,type:'square',lp:5000});note(1319,.2,{v:.055,type:'square',lp:5000,at:.06,rv:.2})},
  ember:()=>{hiss(.015,{v:.1,f:jit(3200)});hiss(.12,{v:.23,f:jit(700),to:2600});note(rnd(560,500),.11,{v:.085,to:230});hiss(.08,{v:.05,f:jit(4200),to:1800,at:.02})},
  swing:p=>{hiss(.2,{v:.25,f:jit(450),to:2100,q:1.4,a:.05,pan:p});note(jit(240),.14,{v:.05,to:480,type:'sine',pan:p});hiss(.1,{v:.07,f:jit(3500),to:1800,q:3,at:.06,pan:p})},
  toss:()=>{hiss(.025,{v:.09,f:jit(2400)});hiss(.18,{v:.23,f:jit(500),to:1300,q:1.6,a:.04});note(jit(200),.1,{v:.035,to:330,type:'sine'})},
  ignite:p=>{hiss(.06,{v:.12,f:6500,type:'highpass',pan:p});note(jit(2300),.08,{v:.03,type:'sine',pan:p});note(jit(3100),.07,{v:.025,type:'sine',at:.02,pan:p});hiss(.5,{v:.3,f:jit(180),to:900,type:'lowpass',a:.06,at:.02,pan:p});hiss(.02,{v:.08,f:rnd(4000,2000),q:3,at:rnd(.25,.15),pan:p})},
  zap:p=>{hiss(.12,{v:.24,f:jit(6500),to:900,q:.6,pan:p});note(rnd(1500,1200),.13,{v:.07,to:55,type:'sawtooth',lp:4500,lpTo:400,pan:p});hiss(.03,{v:.13,f:rnd(5000,3000),q:2,at:.06,pan:p});hiss(.7,{v:.22,f:jit(320),to:70,type:'lowpass',at:.03,rv:.35,pan:p})},
  moon:()=>{for(let i=0;i<3;i++)hiss(.07,{v:.26,f:jit(1500+i*350),q:3,at:i*.055,a:.02});note(jit(760),.2,{v:.035,to:430,type:'sine'});note(jit(190),.15,{v:.03,to:125,type:'sine',a:.02})},
  boom:p=>{hiss(.025,{v:.18,f:jit(2800),pan:p});note(jit(150),.32,{v:.32,to:32,type:'sine',pan:p});hiss(.38,{v:.33,f:jit(1800),to:110,type:'lowpass',rv:.2,pan:p})},
  hurt:()=>{hiss(.025,{v:.18,f:jit(2600)});note(jit(250),.24,{v:.19,to:62,type:'sawtooth',lp:1200,lpTo:250});hiss(.12,{v:.22,f:jit(1100),to:250});note(jit(115),.18,{v:.09,to:50,type:'sine'})},
  heart:()=>{note(72,.13,{v:.32,to:42,type:'sine'});note(62,.16,{v:.24,to:38,type:'sine',at:.17})},
  step:()=>hiss(.045,{v:.11,f:rnd(620,420),to:180,type:'lowpass'}),
  spit:p=>{const k=jit(330);note(k,.1,{v:.11,to:k*2.2,type:'sine',pan:p});hiss(.02,{v:.06,f:jit(3200),pan:p});hiss(.06,{v:.05,f:jit(1500),pan:p})},
  lamp:()=>{hiss(.025,{v:.09,f:jit(2500)});hiss(.35,{v:.15,f:jit(300),to:1800,a:.05});note(165,.3,{v:.04,type:'sine',a:.03});run([7,12,16,19],.07,.5,{v:.055,rv:.6})},
  food:()=>run([0,4,7],.06,.2,{v:.07,type:'sine'}),
  wasp:p=>{for(let i=0;i<3;i++)note(rnd(235,215),.16,{v:.035,to:rnd(290,260),type:'sawtooth',lp:1400,a:.03,at:i*.17,pan:p})},
  fairy:()=>run([19,24,28,31],.07,.4,{v:.03,type:'sine',rv:.6}),
  lure:()=>run([12,14,16,19,21,24,26],.035,.25,{v:.04,type:'sine',rv:.5}),
  bomb:()=>{hiss(.05,{v:.24,f:jit(2200),q:.7});SFX.boom(0);note(jit(60),1,{v:.29,to:24,type:'sine'});hiss(1.1,{v:.24,f:jit(900),to:60,type:'lowpass',rv:.6})},
  level:()=>{note(semi(110,3),.3,{v:.07,type:'sine'});run([3,7,10,15],.065,.35,{v:.075,rv:.45});hiss(.5,{v:.07,f:1200,to:6500,a:.25})},
  chest:()=>{for(let i=0;i<4;i++)note(jit(120+i*14),.06,{v:.06,type:'sawtooth',lp:700,at:i*.06});hiss(.1,{v:.2,f:jit(600),to:200,at:.28});note(jit(95),.14,{v:.09,to:60,type:'sine',at:.28});run([3,7,10,15,19,22],.08,.45,{v:.07,rv:.5,at:.32})},
  evolve:()=>{hiss(1,{v:.16,f:jit(300),to:6000,a:.8});note(110,1,{v:.12,to:440,type:'sawtooth',lp:900,a:.7});hiss(.06,{v:.14,f:2500,at:.8});run([3,7,10,15,19,22,27],.07,.8,{v:.085,rv:.7,at:.8});SFX.boom(0)},
  boss:()=>{for(const[f,a]of[[55,0],[82.4,0],[110,.02],[58.3,.75],[87.3,.75]])note(f,1.5,{v:.13,type:'sawtooth',lp:260,lpTo:1100,a:.12,at:a,rv:.4});note(48,1.6,{v:.32,to:28,type:'sine'});hiss(1.4,{v:.14,f:140,to:600,type:'lowpass',a:.5,rv:.4})},
  leap:p=>{note(110,.35,{v:.16,to:420,type:'sine',pan:p});hiss(.35,{v:.16,f:300,to:1500,a:.05,pan:p})},
  land:p=>{SFX.boom(p);note(jit(70),.5,{v:.33,to:26,type:'sine',pan:p});hiss(.22,{v:.1,f:jit(900),to:200,type:'lowpass',at:.04,pan:p})},
  dash:p=>{hiss(.025,{v:.1,f:jit(3000),pan:p});hiss(.6,{v:.29,f:jit(2400),to:250,q:1.2,a:.04,rv:.3,pan:p});note(jit(180),.22,{v:.035,to:400,type:'sine',a:.04,pan:p})},
  snuff:()=>{const k=jit(440);hiss(.04,{v:.14,f:jit(1800)});hiss(1.3,{v:.26,f:jit(2600),to:120,q:1.3,rv:.5});note(k,1.3,{v:.09,to:55,type:'sine',rv:.6});note(k*1.059,1.3,{v:.06,to:58,type:'sine',rv:.6})},
  fall:()=>{note(330,1.5,{v:.16,to:30,type:'sawtooth',lp:900,lpTo:90,rv:.5});note(220,1.6,{v:.2,to:24,type:'sine'})},
  revive:()=>{hiss(.7,{v:.22,f:300,to:4200,a:.3});run([0,7,12,16,19,24],.06,.6,{v:.08,rv:.6})},
  die:()=>{note(392,.9,{v:.12,to:65,type:'triangle',rv:.5});hiss(1,{v:.2,f:2400,to:140,rv:.4,at:.1})},
  lampout:()=>{hiss(.05,{v:.16,f:jit(3200),q:1.4});note(jit(2100),.07,{v:.05,to:900,type:'square',lp:3200});hiss(.7,{v:.15,f:jit(1500),to:220,q:1.1,a:.03,rv:.35,at:.05});note(jit(330),.6,{v:.05,to:70,type:'sine',rv:.4,at:.03})},
  roar:()=>{for(const[f,to,v]of[[74,46,.2],[78.5,43,.17],[111,58,.1]])note(jit(f),1.35,{v,to,type:'sawtooth',lp:1500,lpTo:210,a:.09,rv:.5});hiss(1.3,{v:.3,f:jit(720),to:190,q:1.3,a:.08,rv:.55});hiss(.5,{v:.12,f:jit(2300),to:700,q:.8,a:.05,rv:.4});note(jit(52),1.4,{v:.3,to:27,type:'sine',a:.05})},
  over:()=>[[0,0],[-4,.32],[-5,.64],[-12,1.02]].forEach(([n,a])=>{for(const f of[220,329.6])note(semi(f,n),n<-9?1.5:.5,{v:.085,at:a,rv:.55})}),
  win:()=>{[[0,0],[0,.14],[0,.28],[5,.42],[7,.8],[12,1.15]].forEach(([n,a])=>{for(const k of[0,4,7])note(semi(261.6,n+k),n>11?1.6:.34,{v:.055,type:'square',lp:2400,at:a,rv:.4});note(semi(65.4,n),.4,{v:.16,at:a})})},
  buy:()=>{SFX.coin();run([12,16,19],.05,.25,{v:.05,at:.12,rv:.3})},
  ui:()=>{note(520,.05,{v:.05,type:'square',lp:2600});note(780,.07,{v:.04,type:'square',lp:2600,at:.03})},
  peg:()=>{note(rnd(1350,1250),.03,{v:.05,type:'square',lp:3600});hiss(.02,{v:.08,f:3000})},
  tier:()=>run([12,16,19],.045,.25,{v:.06,rv:.3}),
  trick:()=>{run([7,12,16],.07,.35,{v:.06,rv:.45});hiss(.3,{v:.08,f:900,to:4200,a:.12})},
  ward:()=>{const k=880*rnd(1.01,.99);hiss(.02,{v:.08,f:jit(6000)});note(k,.35,{v:.068,to:k*2,type:'sine',rv:.4});note(k*1.5,.25,{v:.022,type:'sine',at:.05,rv:.4});hiss(.25,{v:.12,f:jit(4200),to:1800,q:2})},
  medal:()=>{run([7,14,19,26],.09,.6,{v:.07,rv:.6});note(110,.5,{v:.1})},
  beam:p=>{const k=jit(1320);note(k,.3,{v:.058,to:k/2,type:'sine',rv:.4,pan:p});note(k*2,.12,{v:.022,type:'sine',pan:p});note(k/6,.2,{v:.04,type:'sine',a:.02,pan:p});hiss(.3,{v:.12,f:jit(5200),to:1600,q:2,pan:p})},
  ice:p=>{hiss(.022,{v:.13,f:jit(3600),pan:p});for(let i=0;i<4;i++)note(rnd(2600,1700),.1,{v:.04,type:'sine',at:i*.035,rv:.3,pan:p});note(jit(800),.07,{v:.04,to:300,type:'triangle',pan:p});hiss(.18,{v:.16,f:jit(6200),to:2600,q:1.4,pan:p})},
  shot:p=>{hiss(.09,{v:.29,f:jit(2600),to:300,pan:p});note(jit(210),.09,{v:.15,to:60,type:'square',lp:1500,pan:p});hiss(.08,{v:.06,f:jit(900),to:300,at:.025,pan:p})},
  reload:()=>{for(const[f,a]of[[900,0],[1250,.12],[760,.3]])note(f,.04,{v:.05,type:'square',lp:3200,at:a})},
  bell:p=>{const b=330*rnd(1.004,.996);hiss(.025,{v:.09,f:jit(2800),q:2,pan:p});for(const[k,v]of[[1,.12],[2.01,.06],[2.98,.04],[4.2,.02]])note(b*k,1.4/k**.4,{v,type:'sine',rv:.6,pan:p})},
  // the last fight
  kingroar:()=>{for(const[f,to,v]of[[49,29,.24],[52,27,.2],[98,41,.13],[147,55,.07]])note(jit(f),2.1,{v,to,type:'sawtooth',lp:1300,lpTo:150,a:.14,rv:.6});hiss(2,{v:.32,f:jit(560),to:140,q:1.1,a:.12,rv:.6});hiss(.8,{v:.14,f:jit(2600),to:600,q:.7,a:.08,rv:.5});note(jit(38),2.2,{v:.34,to:22,type:'sine',a:.08})},
  kinghurt:()=>{for(const[f,to]of[[210,64],[223,58],[118,40]])note(jit(f),1.2,{v:.13,to,type:'sawtooth',lp:2400,lpTo:260,a:.02,rv:.6});hiss(.9,{v:.22,f:jit(1900),to:240,q:1,a:.01,rv:.5})},
  kingdoom:()=>{for(const[n,a]of[[0,0],[1,.5],[6,1],[7,1.5]])note(semi(55,n),2.6-a,{v:.13,type:'sawtooth',lp:260,lpTo:1700,a:.3,at:a,rv:.7});hiss(2.9,{v:.2,f:90,to:2600,type:'lowpass',a:2.4,rv:.6});for(let i=0;i<3;i++)note(62,.5,{v:.3,to:31,type:'sine',at:i})},
  shackle:()=>{for(let i=0;i<7;i++){hiss(.05,{v:.16,f:jit(3600-i*260),q:3,at:i*.055});note(jit(820-i*70),.13,{v:.06,to:300,type:'square',lp:2800,at:i*.055,rv:.3})}note(70,1.1,{v:.26,to:36,type:'sine',at:.36});hiss(.4,{v:.2,f:700,to:160,at:.36,rv:.5})},
  shatter:p=>{for(let i=0;i<6;i++){note(jit(2300+i*520),.18+i*.03,{v:.05,type:'triangle',at:i*.018,rv:.4,pan:p});hiss(.06,{v:.16,f:jit(5200-i*500),q:1.5,at:i*.022,pan:p})}note(jit(140),.3,{v:.2,to:46,type:'sine',pan:p})},
  crack:p=>{for(let i=0;i<4;i++)hiss(.045,{v:.2,f:jit(1500-i*230),to:300,q:.8,at:i*.05,pan:p});note(jit(88),.4,{v:.24,to:34,type:'sine',pan:p})},
  harvest:()=>{hiss(.04,{v:.14,f:jit(4000)});SFX.swing(0);hiss(.9,{v:.26,f:jit(3800),to:200,q:1.2,a:.1,rv:.5});note(jit(82),1,{v:.26,to:36,type:'sine',at:.1})},
  ready:()=>run([12,19,24],.06,.4,{v:.05,rv:.5}),
  ultimate:()=>{hiss(.05,{v:.18,f:jit(1500),q:.7});note(130,.5,{v:.06,to:66,type:'triangle'});note(65,1.1,{v:.29,to:33,type:'sine'});hiss(.8,{v:.2,f:200,to:5200,a:.35,rv:.5});run([0,7,12,19,24],.05,.7,{v:.07,rv:.7,at:.1})},
  rite:()=>{for(const[f,a]of[[73.4,0],[110,.3],[146.8,.6],[155.6,.9]])note(f,2.2,{v:.1,type:'sawtooth',lp:300,lpTo:1400,a:.4,at:a,rv:.6});hiss(2.6,{v:.14,f:120,to:1800,type:'lowpass',a:1.6,rv:.5})},
  found:()=>{run([0,4,7,11,14],.09,.7,{v:.06,rv:.7});hiss(.6,{v:.06,f:3000,to:7000,a:.3})},
  reel:()=>note(rnd(900,840),.025,{v:.045,type:'square',lp:3000}),
  drum:()=>{note(110,.12,{v:.26,to:52,type:'sine'});hiss(.05,{v:.1,f:1800})},
  unlock:()=>{for(const[n,a]of[[0,0],[4,.18],[7,.36],[12,.6],[16,.6],[19,.62]])note(semi(392,n),n>7?1.8:.5,{v:.07,at:a,rv:.7});note(98,1.8,{v:.16,at:.6});hiss(1.2,{v:.08,f:800,to:7000,a:.7})},
  tick:()=>note(640,.03,{v:.022,type:'square',lp:2200})
};
const names=s=>new Set(s.split(' '));
// SURE must be heard however crowded it is; MINOR gives way first; LOUD pushes everything else down for a moment; TUNED is never bent off pitch.
const SURE=names('hurt level chest evolve boss ultimate revive die win ready medal'),LOUD=names('bomb ultimate boss evolve thunder toll fall roar kingroar kingdoom kinghurt'),
  MINOR=names('hit crit hitfire hitstorm hitfrost hitvenom hitlight hitshadow hitsteel moth mud bat hollow beetle toad rat stump hound candle singer mourner shade orrery cinderimp mirefrog rimebat ashfang thornling duskbat reedling frostling sparkimp graveimp brambletoad frostspitter starspitter ashspitter gloomspitter skarcher mage wyvern zombie goblin troll'),
  TUNED=names('gem coin food fairy lure level chest evolve lamp ready medal trick tier buy ui win over found unlock revive ultimate');
function duck(){const t=AC.currentTime;for(const d of[smallBus,musDuck]){d.gain.cancelScheduledValues(t);d.gain.setTargetAtTime(.55,t,.015);d.gain.setTargetAtTime(1,t+.22,.07)}}
// x is a world position: sounds come from the side they happen on. A sound that does not exist stays silent: it must never stop the game.
function sfx(k,gap=.05,x){const n=performance.now()/1000,since=n-(last[k]||0);if(!AC||since<gap||!SFX[k])return;last[k]=n;
  // The same sound again straight away comes softer and a little off, and is itself again within half a second.
  const again=Math.min(3,(warm[k]||0)*Math.exp(-since/.16));warm[k]=again+1;
  const side=x===undefined||!G?0:clamp((x-G.x)/(VW/2),-1,1),far=Math.abs(side),big=LOUD.has(k),sure=SURE.has(k);
  voice.g=(1-.13*again)*(1-.44*far);voice.c=again>.1&&!TUNED.has(k)?rnd(55,-55):0;
  voice.max=sure?Infinity:big?100:MINOR.has(k)?45:70;voice.to=big||sure?fxBus:far>.66?edgeBus:far>.33?midBus:smallBus;
  if(big&&!save.set.mute)duck();
  try{SFX[k](side*.75)}finally{voice.g=1;voice.c=0;voice.max=70;voice.to=null}}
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

