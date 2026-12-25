/* ---------- loop ---------- */
let prev=0,acc=0;const TICK=1/60;
// Behind an open dialog the picture is drawn once and then hardly ever, and never while somebody scrolls: all the time belongs to the dialog.
function hidden1(){if(!dialog)return false;if(shownAt>=0&&(performance.now()-scrolledAt<220||clock-shownAt<(mode==='title'?.125:1)))return true;shownAt=clock;return false}
function frame(now){requestAnimationFrame(frame);const cap=save.set.battery||save.set.frames==='30'?30:save.set.frames==='60'?60:0;if(cap&&now-prev<1000/cap-3)return;const dt=Math.min(.1,(now-prev)/1000||0);prev=now;if(WATCH&&!watchStep(dt))return;clock+=dt;
  music();ambience();if(stage)stageStep(dt);if(show1)arriveStep(dt);if(mode==='title'){if(!hidden1())renderTitle();return}
  if(mode==='chest'&&crate1)chestStep(dt);
  if(mode==='dying'){if(G.stop>0)G.stop-=dt;else{G.dieT-=dt;G.shake=Math.max(0,G.shake-dt);fxStep(dt)}if(G.dieT<=0)finish()}
  if(mode==='play'){G.stop-=dt;G.slow-=dt;if(calm||G.stop<=0)acc+=dt*(!calm&&G.slow>0?.4:1);let n=0;while(acc>=TICK&&n++<4&&mode==='play'){acc-=TICK;step(TICK)}if(n>4)acc=0;hud()}
  if(G&&!hidden1())render()}
// The icons are drawn a few at a time while the title screen has nothing better to do, so that the first level up does not have to wait for them.
const unpainted=Object.keys(ICON),idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:500}):setTimeout(f,50);
function paintAhead(){const t=performance.now();while(unpainted.length&&performance.now()-t<4){const k=unpainted.pop();void ICO[k];void ICS[k]}if(unpainted.length)idle(paintAhead)}
function start(d){applyAll();notice(true);titleUI();dial().then(fold);const r=d?.run&&ours(checkRun(d.run));if(WATCH)watchNight();else if(r)begin(r);else if(save.due.length)arrive(titleUI);requestAnimationFrame(frame);idle(paintAhead)}
// A new version of the page reloads it: hand the night in progress across, paused.
const hot=window.claude?.hot;
hot?.snapshot?.(()=>{if(!G||G.dead||mode==='over')return{};store();return{run:runNow()}});
if(hot?.ready)hot.ready(start);else start(hot?.data);
