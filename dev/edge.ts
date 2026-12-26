/** Drives a hidden Edge window of its own, with a throwaway profile. */
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
const EXE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
/** Talks to one page or window of the browser. */
async function tab(url: string) {
  const ws = new WebSocket(url); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map<number, (v: any) => void>(), log: string[] = [], heard = new Map<string, (p: any) => void>();
  ws.onmessage = m => { const d = JSON.parse(String(m.data)); heard.get(d.method)?.(d.params); if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') log.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') log.push(d.params.entry.text + ' ' + (d.params.entry.url ?? '')); };
  const send = (method: string, params: object = {}) => new Promise<any>(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }).then(d => { if (d.error) throw new Error(method + ': ' + d.error.message); return d.result; });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  return {
    send, log,
    on: (method: string, f: (params: any) => void) => { heard.set(method, f); },
    size: (width: number, height: number, scale = 1, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }),
    /** Opens a page, waits until it has loaded, and then a little longer. */
    async go(url: string, ms = 1500) { const r = await send('Page.navigate', { url }); if (r.errorText && !/ERR_/.test(r.errorText)) throw new Error(r.errorText); for (let i = 0; i < 150; i++) { await Bun.sleep(80); const e = await send('Runtime.evaluate', { expression: 'document.readyState+" "+location.href', returnByValue: true }).catch(() => null); if (/^complete (?!about:blank)/.test(e?.result?.value ?? '') || url === 'about:blank') break; } await Bun.sleep(Math.min(ms, 900)); },
    async run<T = any>(expression: string): Promise<T> { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; },
    async shot(file: string, o: object = {}) { const r = await send('Page.captureScreenshot', { format: file.endsWith('jpg') ? 'jpeg' : file.split('.').pop(), quality: file.endsWith('png') ? undefined : 82, ...o }); await Bun.write(file, Buffer.from(r.data, 'base64')); },
  };
}
/** Edge would sign the new profile in with the account of this computer and copy its data into it: the switches keep the profile empty. */
async function launch() {
  const dir = await mkdtemp(tmpdir() + '/lamplighter-edge-');
  const proc = Bun.spawn([EXE, '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--disable-sync', '--allow-browser-signin=false', '--disable-features=msImplicitSignin', '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdout: 'ignore', stderr: 'ignore' });
  process.on('exit', () => proc.kill());
  let at = ''; for (let i = 0; i < 300 && !at; i++) { await Bun.sleep(100); at = await readFile(dir + '/DevToolsActivePort', 'utf8').catch(() => ''); }
  const port = at.split('\n')[0], list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json() as { type: string; webSocketDebuggerUrl: string }[];
  return { proc, port, dir, url: list.find(t => t.type === 'page')!.webSocketDebuggerUrl };
}
export async function edge() {
  const { proc, port, dir, url } = await launch(), first = await tab(url);
  return {
    ...first,
    /** How many windows are open, the first one included. */
    windows: async () => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json() as { type: string }[]).filter(t => t.type === 'page').length,
    /** Waits for a window the page has opened, and returns it. */
    async popup(ms = 15000) { for (const end = Date.now() + ms; Date.now() < end; await Bun.sleep(150)) { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json() as { type: string; url: string; webSocketDebuggerUrl: string }[], w = l.find(t => t.type === 'page' && t.webSocketDebuggerUrl !== url && /^https?:/.test(t.url)); if (w) return tab(w.webSocketDebuggerUrl); } return null; },
    async close() { await first.send('Browser.close').catch(() => {}); await proc.exited; await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {}); },
  };
}
