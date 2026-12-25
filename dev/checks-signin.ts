/**
 * Checks signing in the way a player does it, with real clicks and real keys: bun dev/checks-signin.ts [email google places]
 * Accounts live in Firebase's own sign-in emulator (needs `firebase` on the PATH) and the cloud is a small stand-in, so nothing real is touched.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { edge } from './edge.ts';
import { HEADERS, serve } from './serve.ts';
const EMU = 'http://127.0.0.1:9099', AT = 'http://localhost:8745', PAGE = AT + '/play?emu', shots = process.env.SHOTS, bad: string[] = []; let n = 0;
const ok = (name: string, v: unknown, info?: unknown) => { n++; if (!v) bad.push(name + (info === undefined ? '' : ': ' + JSON.stringify(info))); };
type B = Awaited<ReturnType<typeof edge>>; type Tab = Pick<B, 'run' | 'send'>;
const dir = await mkdtemp(tmpdir() + '/lamplighter-emu-'); await Bun.write(dir + '/firebase.json', JSON.stringify({ emulators: { auth: { host: '127.0.0.1', port: 9099 }, ui: { enabled: false }, singleProjectMode: false } }));
if (await fetch(EMU).then(() => true, () => false)) { console.log('Something already listens on port 9099. Stop it first.'); process.exit(1); }
const emulator = Bun.spawn([Bun.which('firebase')!, 'emulators:start', '--only', 'auth', '--project', 'demo-lamplighter'], { cwd: dir, stdin: 'pipe', stdout: 'ignore', stderr: 'ignore' });
for (let i = 0; i < 200 && !await fetch(EMU).then(() => true, () => false); i++) await Bun.sleep(200);
// The live headers, and besides them only the emulator's address.
const web = serve(8745, { ...HEADERS, 'Content-Security-Policy': HEADERS['Content-Security-Policy']!.replace(/(connect-src|frame-src) 'self'/g, `$& ${EMU}`) });
const STORE = `(()=>{const all=()=>JSON.parse(localStorage.getItem('test-cloud')||'{}'),snap=(id,d)=>({id,exists:!!d,data:()=>d,metadata:{fromCache:false}}),put=(p,v)=>{const a=all();v?a[p]=v:delete a[p];localStorage.setItem('test-cloud',JSON.stringify(a))};
const db={useEmulator(){},doc:p=>({get:async()=>snap(p.split('/')[1],all()[p]),set:async v=>{v=JSON.parse(JSON.stringify(v));if(window.cloudSlow)await new Promise(r=>setTimeout(r,cloudSlow));put(p,JSON.parse(JSON.stringify(v)))},delete:async()=>put(p)}),collection:c=>({orderBy(){return this},limit(){return this},onSnapshot(f){setTimeout(()=>f({metadata:{fromCache:false},docs:Object.entries(all()).filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>snap(k.split('/')[1],v))}));return()=>{}}})};firebase.firestore=()=>db})()`;

const until = async (b: Tab, what: string, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await b.run(`(async()=>!!(${what}))()`).catch(() => false)) return true; await Bun.sleep(120); } return false; };
const click = async (b: Tab, css: string) => { const [x, y] = await b.run<number[]>(`(()=>{const e=document.querySelector(${JSON.stringify(css)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`); for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
const key = async (b: Tab, k: string, code: string, vk: number, text?: string) => { await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text }); await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
const type = async (b: Tab, words: string) => { for (const c of words) { const up = c.toUpperCase(); await key(b, c, /[a-z]/i.test(c) ? 'Key' + up : /\d/.test(c) ? 'Digit' + c : { '.': 'Period', '-': 'Minus', '@': 'Digit2' }[c] ?? '', { '.': 190, '-': 189, '@': 50 }[c] ?? up.charCodeAt(0), c); } };
const fill = async (b: Tab, css: string, words: string) => { await b.run(`document.querySelector('${css}').value='';1`); await click(b, css); await type(b, words); };
const said = (b: Tab) => b.run<string>(`document.querySelector('#accMsg')?.textContent??''`), note = (b: Tab) => b.run<string>(`document.querySelector('#accNote')?.textContent??''`);
const open = async (b: B) => { await b.size(1240, 900); b.on('Fetch.requestPaused', p => { void b.send('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/javascript' }], body: btoa(STORE) }); }); await b.send('Fetch.enable', { patterns: [{ urlPattern: '*firebase-firestore-compat.js' }] }); await b.go(PAGE, 700); await b.run('save.set.mute=true;1'); };
/** Chooses an account in the emulator's stand-in for the Google window. */
const choose = async (b: B, email: string, fresh: boolean) => {
  const w = await b.popup(); if (!w) return ''; const url = await w.run<string>('location.href');
  if (fresh) { await until(w, `document.querySelector('.js-new-account')`); await w.run(`document.querySelector('.js-new-account').click()`); await until(w, `document.querySelector('#email-input')?.offsetHeight`); await w.run(`(()=>{for(const[q,v]of[['#email-input','${email}'],['#display-name-input','Sadie Google']]){const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('blur',{bubbles:true}))}})()`); await w.run(`document.querySelector('#sign-in').click()`).catch(() => 0); }
  else { await until(w, `[...document.querySelectorAll('.js-reuse-account')].some(e=>e.textContent.includes('${email}'))`); await w.run(`[...document.querySelectorAll('.js-reuse-account')].find(e=>e.textContent.includes('${email}')).click()`).catch(() => 0); }
  return url;
};
const jobs: Record<string, (b: B) => Promise<void>> = {
  async email(b) {
    await open(b); await b.run(`settings('audio');1`); if (shots) await b.shot(shots + '/form.png');
    await fill(b, '#accEmail', 'wanda.sadler@example.com'); ok('every letter arrives in the email field', await b.run(`document.querySelector('#accEmail').value`) === 'wanda.sadler@example.com', await b.run(`document.querySelector('#accEmail').value`));
    await key(b, 'Tab', 'Tab', 9); ok('Tab goes on to the password', await b.run(`document.activeElement.id`) === 'accPass'); await type(b, 'swamp-dad-1'); ok('and in the password field', await b.run(`document.querySelector('#accPass').value`) === 'swamp-dad-1');
    await key(b, 'Enter', 'Enter', 13, '\r'); ok('Enter signs in, and a wrong account is explained on the form', await until(b, `/Wrong email|No account/.test(document.querySelector('#accMsg').textContent)`), await said(b));
    ok('what was typed is still there', await b.run(`document.querySelector('#accEmail').value&&location.search`) === '?emu'); ok('the buttons work again', await b.run(`!document.querySelector('#acct button:disabled')`)); if (shots) await b.shot(shots + '/wrong.png');
    await b.run('save.coins=77;store();1'); await click(b, '[data-a=ecreate]'); ok('an account can be made', await until(b, `/Signed in as wanda.sadler with email/.test(document.querySelector('#accNote')?.textContent)`), [await note(b), await said(b)]); if (shots) await b.shot(shots + '/in.png');
    ok('the save is in the cloud', await b.run(`Object.values(JSON.parse(localStorage.getItem('test-cloud')))[0].save.coins`) === 77);
    await b.go(PAGE, 700); ok('after a reload the player is still signed in', await until(b, `cloudUser()?.email==='wanda.sadler@example.com'`));
    await until(b, `net.state==='ready'`); await b.run(`(()=>{const a=JSON.parse(localStorage.getItem('test-cloud'));Object.values(a)[0].save.coins=900;localStorage.setItem('test-cloud',JSON.stringify(a))})()`); await b.go(PAGE, 700);
    ok('what another device earned comes down at the start', await until(b, `save.coins===900`), await b.run('save.coins'));
    ok('coins spent while the save is being sent stay spent', await b.run(`(async()=>{window.cloudSlow=900;const p=fold();await new Promise(r=>setTimeout(r,200));save.coins=850;store();await p;await new Promise(r=>setTimeout(r,3600));window.cloudSlow=0;return[save.coins,Object.values(JSON.parse(localStorage.getItem('test-cloud')))[0].save.coins]})()`).then(l => l.join() === '850,850'));
    await b.run(`settings('audio');1`); await click(b, '[data-a=gout]'); ok('signing out brings the form back', await until(b, `document.querySelector('#accEmail')&&!cloudUser()`)); await b.go(PAGE, 700); await b.run(`settings('audio');1`); await Bun.sleep(1500); ok('and stays that way', await b.run(`!cloudUser()&&!!document.querySelector('#accEmail')`));
    const again = async () => { await fill(b, '#accEmail', 'wanda.sadler@example.com'); await fill(b, '#accPass', 'swamp-dad-1'); await click(b, '[data-a=esign]'); };
    await again(); ok('the same account opens again', await until(b, `/Signed in as/.test(document.querySelector('#accNote')?.textContent)`), await said(b));
    // Signing out while the library can't be reached: it has to hold when the connection is back.
    await b.send('Network.setBlockedURLs', { urls: ['*gstatic.com/firebasejs*'] }); await b.go(PAGE, 700); await b.run(`settings('audio');1`); ok('without the library the player is still shown as signed in', await until(b, `document.querySelector('[data-a=gout]')`)); await click(b, '[data-a=gout]'); ok('and can sign out', await until(b, `document.querySelector('#acct')`));
    await b.send('Network.setBlockedURLs', { urls: [] }); b.log.length = 0; await b.go(PAGE, 700); await b.run(`settings('audio');1`); ok('that holds when the connection is back', await until(b, `window.firebase?.auth&&firebase.apps.length&&!localStorage.getItem('lamplighter-cloud-left')`) && await b.run(`!cloudUser()&&!firebase.auth().currentUser&&!!document.querySelector('#acct')`));
    await again(); ok('and signing in works after it', await until(b, `/Signed in as/.test(document.querySelector('#accNote')?.textContent)`), await said(b));
  },
  async google(b) {
    await open(b); await b.run(`settings('graphics');1`); await until(b, `document.querySelector('iframe[src*="9099"]')`, 9000); await click(b, '[data-a=gsign]');
    ok('one click opens the Google window itself', /9099\/emulator\/auth\/handler/.test(await choose(b, 'sadie@example.com', true))); ok('and the settings show the account', await until(b, `/Signed in as Sadie Google with Google/.test(document.querySelector('#accNote')?.textContent)`), [await note(b), await said(b)]); if (shots) await b.shot(shots + '/google.png');
    await click(b, '[data-a=gout]'); await until(b, `document.querySelector('#acct')`); await b.run(`(()=>{const a=JSON.parse(localStorage.getItem('test-cloud'));Object.values(a)[0].save.coins=640;localStorage.setItem('test-cloud',JSON.stringify(a))})()`);
    await click(b, '[data-a=gsign]'); await choose(b, 'sadie@example.com', false); ok('signing in a second time works without a reload', await until(b, `/Signed in as Sadie/.test(document.querySelector('#accNote')?.textContent)`), await said(b)); ok('and brings the cloud save', await b.run('save.coins') === 640, await b.run('save.coins'));
    await click(b, '[data-a=gout]'); await until(b, `document.querySelector('#acct')`); await click(b, '[data-a=gsign]'); const w = await b.popup(); ok('the form says where to look', /Google window/.test(await said(b))); await w?.send('Page.close').catch(() => 0);
    ok('the button can be pressed again at once', await b.run(`!document.querySelector('[data-a=gsign]').disabled`)); ok('a closed window is explained', await until(b, `/was closed before/.test(document.querySelector('#accMsg').textContent)`, 14000), await said(b));
    await click(b, '[data-a=gsign]'); await b.run(`leave();save.met=1;begin();1`); await choose(b, 'sadie@example.com', false); ok('signed in after the settings were closed', await until(b, `cloudUser()&&net.state==='ready'`)); await Bun.sleep(400);
    ok('and no dialog opens over the night', await b.run(`mode==='play'?document.querySelector('#veil').hidden:document.querySelector('#panel').getAttribute('aria-label')==='Paused'`), await b.run(`[mode,document.querySelector('#panel').getAttribute('aria-label')]`));
    await b.run(`settings('audio',pauseUI);1`); await click(b, '[data-a=gout]'); await until(b, `document.querySelector('#acct')`);
    await b.run(`window.open=()=>null;1`); await click(b, '[data-a=gsign]'); ok('a blocked window is explained', await until(b, `/Allow popups/.test(document.querySelector('#accMsg').textContent)`), await said(b)); ok('and the game is still there', await b.run(`location.origin`) === AT);
  },
  async places(b) {
    await open(b); await b.run(`save.met=1;save.name='';begin();1`); await until(b, `mode==='play'`); await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'd', code: 'KeyD', windowsVirtualKeyCode: 68, text: 'd' }); ok('the keys still walk', await b.run('keys.KeyD===true')); await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'd', code: 'KeyD', windowsVirtualKeyCode: 68 });
    await b.run(`document.querySelector('#account').click();1`); ok('the account button pauses the night and asks', await until(b, `mode==='pause'&&document.querySelector('#accEmail')`)); if (shots) await b.shot(shots + '/modal.png'); await fill(b, '#accEmail', 'pa.dawson@example.com'); await fill(b, '#accPass', 'pads-and-wads'); ok('P and M are letters there', await b.run(`mode==='pause'&&document.querySelector('#accPass').value`) === 'pads-and-wads');
    await click(b, '[data-a=ecreate]'); ok('signed in, the night waits on the pause screen', await until(b, `cloudUser()&&mode==='pause'&&document.querySelector('#panel').getAttribute('aria-label')==='Paused'`), await said(b));
    await b.run(`scores('all',pauseUI);1`); await click(b, '[data-a=gout]'); await until(b, `document.querySelector('#acct')`); if (shots) await b.shot(shots + '/board.png'); await fill(b, '#accEmail', 'pa.dawson@example.com'); await fill(b, '#accPass', 'pads-and-wads'); await click(b, '[data-a=esign]'); ok('signed in on the board, it asks for a name', await until(b, `document.querySelector('#who')`), await said(b));
    ok('the name of the account is only offered, not published', await b.run(`save.name===''&&document.querySelector('#who').value==='pa.dawson'&&!/scores/.test(localStorage.getItem('test-cloud'))`));
    await b.run(`settings('audio',pauseUI);1`); await click(b, '[data-a=gout]'); await until(b, `document.querySelector('#acct')`);
    for (const w of [320, 390, 768]) { await b.size(w, 800, 1, w < 700); await b.run(`settings('audio',pauseUI);1`); await Bun.sleep(250); ok('the form fits at ' + w, await b.run(`(()=>{const p=document.querySelector('#panel').getBoundingClientRect();return[...document.querySelectorAll('#acct *')].every(e=>{const r=e.getBoundingClientRect();return!r.width||r.left>=p.left-1&&r.right<=p.right+1})})()`)); if (shots) { await b.run(`document.querySelector('#acct').scrollIntoView();1`); await b.shot(`${shots}/w${w}.png`); } }
  },
};
const only = process.argv.slice(2);
await Promise.all(Object.entries(jobs).filter(([name]) => !only.length || only.includes(name)).map(async ([name, f]) => { let b: B | undefined; try { b = await edge(); await f(b); const l = b.log.filter(t => !/status of 400|Cross-Origin-Opener-Policy/.test(t)); ok(name + ' has no errors', !l.length, l.slice(0, 3)); } catch (e) { ok(name + ' stopped: ' + (e as Error).message.slice(0, 300), false); } finally { await b?.close(); } }));
web.stop(true); const pid = emulator.pid; if (process.platform === 'win32') Bun.spawnSync(['taskkill', '/pid', String(pid), '/t', '/f']); else emulator.kill();
await emulator.exited; await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
console.log(`${n - bad.length} of ${n}` + (bad.length ? '\n' + bad.join('\n') : '')); process.exit(bad.length ? 1 : 0);
