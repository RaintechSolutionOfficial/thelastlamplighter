/** Checks the whole site the way a visitor uses it: bun dev/checks-site.ts [address]. Without an address it checks dist. */
import { edge } from './edge.ts';
import { serve } from './serve.ts';
const given = process.argv[2], web = given ? null : serve(8744), at = given ?? 'http://localhost:8744', bad: string[] = [], shots = process.env.SHOTS; let n = 0;
const ok = (name: string, v: unknown, info?: unknown) => { n++; if (!v) bad.push(name + (info === undefined ? '' : ': ' + JSON.stringify(info))); };
type B = Awaited<ReturnType<typeof edge>>;
const until = async (b: B, what: string, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await b.run(`(async()=>!!(${what}))()`).catch(() => false)) return true; await Bun.sleep(150); } return false; };
/** Looks inside the game that plays in the window. With a script of its own, because the site's security rules forbid eval. */
const inFrame = (code: string) => `(w=>{const s=w.document.createElement('script');s.textContent=${JSON.stringify('window.seen=' + code)};w.document.head.append(s);s.remove();return w.seen})(document.querySelector('#window iframe').contentWindow)`;
const jobs: Record<string, (b: B) => Promise<void>> = {
  async desktop(b) {
    await b.size(1280, 860); await b.go(at, 800);
    ok('the window starts by itself', await until(b, `document.querySelector('#window iframe.on')`)); await Bun.sleep(2500);
    ok('and the game in it is playing', await b.run(`${inFrame('G.t')}`) > 166.5, await b.run(`${inFrame('[mode,G.t]')}`));
    ok('the start button is gone while it plays', await b.run(`!document.querySelector('#run').offsetHeight`));
    ok('the install button shows only when it can do something', await b.run(`!!document.querySelector('#add').offsetHeight===!!offer`));
    ok('the page keeps the focus', await b.run(`document.activeElement===document.body`));
    if (shots) await b.shot(shots + '/desktop.png');
    await b.run(`document.querySelector('.pick [data-hero=corin]').click();document.querySelector('.pick [data-map=vault]').click()`); await Bun.sleep(700);
    ok('choosing changes who walks and where', await b.run(`${inFrame('G.hero+G.map')}`) === 'corinvault' && /Corin/.test(await b.run(`document.querySelector('#now').textContent`)));
    await b.run(`document.querySelector('.card[data-hero=morrow]').click()`); await Bun.sleep(700); ok('a card does the same', await b.run(`${inFrame('G.hero')}`) === 'morrow');
    await b.run(`window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})`); await Bun.sleep(700); const t = await b.run(`${inFrame('G.t')}`); await Bun.sleep(700); ok('it rests out of sight', await b.run(`${inFrame('G.t')}`) === t);
    ok('watching leaves no save behind', await b.run(`Object.keys(localStorage).length`) === 0, await b.run(`Object.keys(localStorage)`));
    ok('all pictures load', await b.run(`(async()=>{const l=[...document.images];for(const i of l)i.loading='eager';await Promise.all(l.map(i=>i.decode().catch(()=>0)));return l.filter(i=>!i.naturalWidth).map(i=>i.src.slice(0,80))})()`).then(l => !l.length || l));
    ok('twelve heroes, ten places, 30 Motts, 33 weapons, 17 joined ones', (await b.run<number[]>(`['.card','.place','.motts figure','.arms li','.joins li'].map(s=>document.querySelectorAll(s).length)`)).join() === '12,10,30,33,17');
    for (const s of ['heroes', 'places', 'weapons', 'motts', 'install']) { await b.run(`document.querySelector('#${s}').scrollIntoView({behavior:'instant'})`); await Bun.sleep(700); ok(s + ' lights its lamp', await b.run(`document.querySelector('#${s}').classList.contains('lit')`)); if (shots) await b.shot(`${shots}/${s}.png`); }
  },
  async phone(b) {
    await b.size(390, 800, 1, true); await b.go(at, 800); await until(b, `document.querySelector('#window iframe.on')`); await Bun.sleep(1500);
    ok('the links in the top bar stand side by side', await b.run(`(()=>{const l=[...document.querySelectorAll('.modules a')].map(a=>a.getBoundingClientRect());return l.length>4&&l.every((r,i)=>!i||r.left>=l[i-1].right-.5)&&[...document.querySelectorAll('.modules a')].every(a=>a.scrollWidth<=a.clientWidth+1)})()`));
    ok('nothing is wider than a phone', await b.run(`document.documentElement.scrollWidth`) <= 390, await b.run(`document.documentElement.scrollWidth`));
    ok('buttons are big enough to touch', await b.run<string[]>(`[...document.querySelectorAll('a.btn,button:not([hidden])')].filter(e=>e.offsetHeight<44||e.offsetWidth<44).map(e=>e.outerHTML.slice(0,60))`).then(l => !l.length), await b.run(`[...document.querySelectorAll('a.btn,button:not([hidden])')].filter(e=>e.offsetHeight<44||e.offsetWidth<44).length`));
    for (const w of [320, 360, 601, 768, 961, 1009, 1161, 1920]) { await b.size(w, 800); await Bun.sleep(120); const out = await b.run<string[]>(`[...document.querySelectorAll('main *,footer *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.off')&&(r.right>innerWidth+.5||r.left<0&&!e.closest('svg,.lamp'))}).map(e=>e.tagName+' '+(e.id||e.className.baseVal||e.className||e.dataset.hero||''))`); ok(`nothing sticks out at ${w}`, !out.length, out.slice(0, 4)); }
    await b.size(390, 800, 1, true); await Bun.sleep(300);
    if (shots) { await b.shot(shots + '/phone1.png'); await b.run(`document.querySelector('#places').scrollIntoView({behavior:'instant'})`); await Bun.sleep(800); await b.shot(shots + '/phone2.png'); await b.run(`document.querySelector('#install').scrollIntoView({behavior:'instant'})`); await Bun.sleep(800); await b.shot(shots + '/phone3.png'); }
    await b.go(at + '/play', 1200); ok('the title fits on a phone', await b.run(`document.documentElement.scrollWidth`) <= 390); if (shots) await b.shot(shots + '/phone4.png');
  },
  async iphone(b) {
    await b.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }); await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('beforeinstallprompt',e=>{e.preventDefault();e.stopImmediatePropagation()},true)` });
    await b.size(390, 800, 1, true); await b.go(at, 900); ok('an iPhone gets the way to do it by hand, and no dead button', await b.run(`!document.querySelector('#add').offsetHeight&&/Share, then Add to Home Screen/.test(document.querySelector('#how').textContent)`));
  },
  async calm(b) {
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await b.size(1100, 800); await b.go(at, 1500);
    ok('with less motion nothing starts by itself', await b.run(`!document.querySelector('iframe')&&!document.querySelector('#run').hidden&&!/playing itself/.test(document.querySelector('#now').textContent)`)); await b.run(`document.querySelector('#run').click()`); ok('but it can be started', await until(b, `document.querySelector('#window iframe.on')`));
  },
  async plain(b) {
    await b.send('Emulation.setScriptExecutionDisabled', { value: true }); await b.size(1100, 800); await b.go(at, 600); await b.send('Emulation.setScriptExecutionDisabled', { value: false });
    ok('without scripts there are no dead buttons and no false words', await b.run(`!document.querySelector('.pick').offsetHeight&&!/playing itself/.test(document.querySelector('#now').textContent)&&!!document.querySelector('.btn.go').offsetHeight&&document.images[0].naturalWidth>0`));
    await b.go(at + '/play?watch', 1200); await b.run(`eye.hold=true;1`); await b.run(`G.room={};eye.hold=false;watchStep(1/60);1`); ok('it does not stay in a hidden room', await b.run(`!G.room&&mode==='play'`));
  },
  async saves(b) {
    await b.size(1100, 800); await b.go(at + '/play', 1200);
    ok('the real game starts with Wren only', await b.run(`save.own.length===1&&mode==='title'`)); await b.run(`save.coins=123;save.n.lamps=7;store();setOut();save.met=1;leave();begin();G.t=50;pause();1`); await b.go(at + '/logo.svg', 300); const real = await b.run(`localStorage.getItem('lamplighter-v1')`), night = await b.run(`localStorage.getItem('lamplighter-night')`); ok('it saves the night', !!night);
    await b.go(at + '/play?demo', 1200); ok('the demo has everything', await b.run(`save.own.length===12&&save.motts.length===MOTTS.length&&ROUTE.every(opened)&&save.relics.length===RELICS.length`)); ok('no parade of medals and arrivals', await b.run(`mode==='title'&&document.querySelector('#arrive').hidden&&!badges.length&&!document.querySelector('#badge').classList.contains('on')`), await b.run(`[badges.length,document.querySelector('#badge').textContent]`));
    ok('it says that it is a demo', /Demo: everything is open/.test(await b.run(`document.querySelector('#about').textContent`))); if (shots) await b.shot(shots + '/demo.png');
    await b.run(`save.sel='corin';save.map='vault';begin();G.coins=900;G.t=60;fwd=0;finish();1`).catch(() => 0); await b.go(at + '/play?watch&hero=nobody&map=constructor', 1500); ok('nonsense in the address falls back', await b.run(`G.hero+G.map`) === 'wrenmarsh');
    await b.run(`(()=>{for(let i=0;i<60*60;i++){if(mode==='play')step(1/60);else if(crate1)chestStep(1/60);watchStep(1/60)}})()`); ok('the next night begins where it should', await b.run(`(()=>{eye.at=300;watchNight();for(let i=0;i<60;i++)if(mode==='play')step(1/60);return Number.isFinite(G.x)&&Number.isFinite(eye.x)})()`)); ok('an hour-long look does not stop it', await b.run(`['play','level','chest'].includes(mode)&&!!G`), await b.run('mode'));
    ok('neither one touched the real save', await b.run(`localStorage.getItem('lamplighter-v1')`) === real && await b.run(`localStorage.getItem('lamplighter-night')`) === night, [real?.length, night?.length]); await b.go(at + '/play', 1200); ok('and the real night is still there', await b.run(`!!savedNight()&&save.coins===123&&save.own.length===1`));
  },
  async devlogs(b) {
    await b.size(1100, 900); await b.go(at + '/devlogs', 1000);
    ok('the newest devlog lies open, the others open with a press', await b.run(`(()=>{const l=[...document.querySelectorAll('.devlog')];if(l.length<5||!l[0].open||l[1].open)return false;l[1].querySelector('summary').click();return l[1].open})()`));
    ok('every devlog picture is there', await b.run(`(async()=>{const l=[...document.images];for(const i of l)i.loading='eager';await Promise.all(l.map(i=>i.decode().catch(()=>0)));return l.length>3&&l.every(i=>i.naturalWidth)})()`));
  },
  async offline(b) {
    await b.size(1100, 800); await b.go(at + '/play', 1500); ok('the worker is ready', await until(b, `navigator.serviceWorker.controller`)); ok('one visit is enough to keep the letters', await until(b, `(await (await caches.open('lamplighter-fonts')).keys()).some(r=>r.url.includes('css2'))`));
    const gone = async (v: boolean) => { await b.send('Network.emulateNetworkConditions', { offline: v, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); if (v && web) web.stop(true); }; await gone(true);
    await b.go(at + '/play?demo', 1800); ok('the game opens without a connection', await b.run(`typeof mode!=='undefined'&&mode==='title'&&save.own.length===12`).catch(() => false)); ok('with its own letters', await b.run(`document.fonts.check('20px "Jersey 15"')&&[...document.fonts].some(f=>f.status==='loaded')`)); await b.run('begin();1'); await Bun.sleep(800); ok('and plays', await b.run(`mode==='play'&&G.t>.2`), await b.run('[mode,G.t]'));
    await b.go(at, 1500); ok('the front page opens too', await b.run(`!!document.querySelector('#heroes')`).catch(() => false));
  },
};
// The offline check takes the server down, so it goes last. The others run side by side.
const go = async (k: string) => { const b = await edge(); try { await jobs[k]!(b); const l = b.log.filter(x => !(k === 'offline' && /ERR_|Failed to (load|fetch)/.test(x))); ok(k + ' has no errors', !l.length, l.slice(0, 4)); } catch (e) { bad.push(k + ' stopped: ' + (e as Error).message.slice(0, 400)); } finally { await b.close(); } };
await Promise.all(['desktop', 'phone', 'iphone', 'calm', 'saves', 'plain', 'devlogs'].map(go)); await go('offline'); web?.stop(true);
console.log(`${n - bad.length} of ${n}${bad.length ? '\n' + bad.join('\n') : ''}`); process.exit(bad.length ? 1 : 0);
