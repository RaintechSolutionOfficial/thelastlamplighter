/** Measures the sounds without a build and without ears: bun dev/sounds.ts [name,name] [numbers.json] */
import { edge } from './edge.ts';
const [names = '', out = ''] = process.argv.slice(2), source = await Bun.file('src/engine/audio/05-sound.js').text();

/** Runs in the page. Every render gets a graph of its own, and the same dice every time, so two runs compare. */
async function measure(source: string, asked: string[]) {
  const RATE = 44100, db = (x: number) => Math.round(200 * Math.log10(Math.max(x, 1e-6))) / 10;
  const dice = (s: number) => { Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const seed = (k: string) => [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
  const load = () => {
    const clock = { ctx: null as any };
    const api = new Function('save', 'clamp', 'rnd', 'pick', 'G', 'VW', 'mode', 'P', 'performance', source + '\n;return {rig,sfx,SFX}')(
      { set: { mute: false, master: 80, effects: 80, music: 70, ambient: 60 } }, (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), (a: number, b = 0) => b + Math.random() * (a - b), (l: any[]) => l[Math.random() * l.length | 0],
      { x: 0, y: 0, t: 0, boss: false }, 800, 'play', { key: 0 }, { now: () => (clock.ctx?.currentTime ?? 0) * 1000 });
    return { ...api, clock };
  };
  const mono = (b: AudioBuffer) => { const l = b.getChannelData(0), r = b.getChannelData(1); return l.map((v, i) => (v + r[i]!) / 2); };
  const peakOf = (b: AudioBuffer) => { let p = 0, bad = false; for (const c of [0, 1]) for (const v of b.getChannelData(c)) { if (v !== v) bad = true; else if (Math.abs(v) > p) p = Math.abs(v); } return bad ? NaN : p; };
  const rms = (d: Float32Array, from = 0, to = d.length) => { let s = 0; for (let i = from; i < to; i++) s += d[i]! * d[i]!; return Math.sqrt(s / Math.max(1, to - from)); };
  /** Where the energy sits, in Hz: windowed frames, a plain radix-2 transform, weighted by power. */
  const centroid = (d: Float32Array, end: number) => {
    const N = 2048; let top = 0, all = 0;
    for (let at = 0; at < end; at += N / 2) {
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let i = 0; i < N; i++) re[i] = (d[at + i] ?? 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / N));
      for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j |= bit; if (i < j) [re[i], re[j]] = [re[j]!, re[i]!]; }
      for (let n = 2; n <= N; n *= 2) for (let i = 0; i < N; i += n) for (let k = 0; k < n / 2; k++) { const a = -2 * Math.PI * k / n, c = Math.cos(a), s = Math.sin(a), p = i + k, q = p + n / 2, x = re[q]! * c - im[q]! * s, y = re[q]! * s + im[q]! * c; re[q] = re[p]! - x; im[q] = im[p]! - y; re[p] += x; im[p] += y; }
      for (let k = 1; k < N / 2; k++) { const e = re[k]! * re[k]! + im[k]! * im[k]!; top += e * k * RATE / N; all += e; }
    }
    return Math.round(top / (all || 1));
  };
  const one = async (k: string) => {
    dice(seed(k)); const g = load(), ctx = new OfflineAudioContext(2, RATE * 5, RATE); g.clock.ctx = ctx; g.rig(ctx); g.SFX[k](0);
    const buf = await ctx.startRendering(), d = mono(buf); let end = d.length; while (end && Math.abs(d[end - 1]!) < .00316) end--;
    return { name: k, peak: Math.round(peakOf(buf) * 1000) / 1000, rms: db(rms(d, 0, end)), len: Math.round(end / RATE * 100) / 100, hz: centroid(d, end) };
  };
  const all: string[] = Object.keys(load().SFX), list = asked.length ? asked.filter(k => all.includes(k)) : all, sounds: Awaited<ReturnType<typeof one>>[] = [];
  for (let i = 0; i < list.length; i += 8) sounds.push(...await Promise.all(list.slice(i, i + 8).map(one)));

  /** Four seconds of a late night, asked for the way the game asks: through sfx(), with its own gaps. */
  const night = async (weapons: string[], hurt: boolean) => {
    dice(1); const g = load(), ctx = new OfflineAudioContext(2, RATE * 4, RATE); g.clock.ctx = ctx;
    let squash: any; const make = ctx.createDynamicsCompressor.bind(ctx); ctx.createDynamicsCompressor = () => squash = make(); g.rig(ctx);
    const events: [number, string, number, number][] = [], kinds = ['moth', 'mud', 'bat', 'hollow', 'rat', 'toad', 'zombie', 'goblin'];
    for (let i = 0; i < 240; i++) events.push([i / 60, 'hit', .055, (i * 137) % 800 - 400]);
    for (let i = 0; i < 160; i++) events.push([i / 40 + .004, kinds[i % kinds.length]!, .07, (i * 211) % 800 - 400]);
    for (let i = 0; i < 32; i++) events.push([i / 8 + .008, weapons[i % weapons.length]!, .05, 0]);
    events.push([1.5, 'bomb', .05, 0]); if (hurt) events.push([2.8, 'hurt', .1, 0]);
    const frames = new Map<number, number[]>();
    events.forEach((e, i) => { const f = Math.floor(e[0] * 60); frames.set(f, [...frames.get(f) ?? [], i]); });
    const cut: number[] = [];
    for (const [f, ids] of frames) {
      const at = Math.ceil(f / 60 * RATE / 128) * 128 / RATE;
      void ctx.suspend(at).then(() => { cut.push(-(squash.reduction as number)); for (const i of ids) { const [, k, gap, x] = events[i]!; dice(1000 + i); g.sfx(k, gap, k === 'hurt' || k === 'bomb' ? undefined : x); } return ctx.resume(); });
    }
    const buf = await ctx.startRendering();
    return { buf, cut };
  };
  const slice = async (weapons: string[]) => {
    const [a, b] = await Promise.all([night(weapons, true), night(weapons, false)]), d = mono(a.buf), e = mono(b.buf), diff = d.map((v, i) => v - e[i]!);
    const from = RATE * 2.8 | 0, to = from + RATE / 4;
    return { peak: Math.round(peakOf(a.buf) * 1000) / 1000, rms: db(rms(d)), clips: !(peakOf(a.buf) < 1), squashMean: Math.round(a.cut.reduce((s, v) => s + v, 0) / a.cut.length * 10) / 10, squashMax: Math.round(Math.max(...a.cut) * 10) / 10,
      hurtOverRest: Math.round((db(rms(diff, from, to)) - db(rms(e, from, to))) * 10) / 10 };
  };
  const late: Record<string, object> = { 'old voices': await slice(['ember', 'swing', 'toss', 'zap', 'shot']) };
  if (all.includes('stone')) late['new voices'] = await slice(['stone', 'thorn', 'gust', 'thunder', 'coil', 'ember', 'swing', 'saw']);
  return { sounds, late };
}

const b = await edge();
try {
  await b.go('about:blank', 0);
  const r = await b.run<{ sounds: { name: string; peak: number; rms: number; len: number; hz: number }[]; late: object }>(`(${new Bun.Transpiler({ loader: 'ts' }).transformSync('const m=' + measure.toString()).replace(/^const m\s*=\s*/, '').replace(/;\s*$/, '')})(${JSON.stringify(source)},${JSON.stringify(names.split(',').filter(Boolean))})`);
  console.log('name          peak   rms dB  len s  centroid Hz');
  for (const s of r.sounds) console.log(s.name.padEnd(13), String(s.peak).padEnd(6), String(s.rms).padEnd(7), String(s.len).padEnd(6), s.hz);
  for (const [k, v] of Object.entries(r.late)) console.log('late night,', k, JSON.stringify(v));
  const wrong = r.sounds.filter(s => !(s.peak > .01 && s.peak < 1 && Number.isFinite(s.rms) && Number.isFinite(s.hz)));
  console.log(wrong.length ? 'WRONG: ' + wrong.map(s => s.name).join(' ') : `${r.sounds.length} sounds, none silent, none over 1.0`);
  if (out) await Bun.write(out, JSON.stringify(r));
  if (b.log.length) console.log('errors:', b.log.slice(0, 5).join('\n'));
} catch (e) { console.log('FAIL', (e as Error).message.slice(0, 900)); } finally { await b.close(); }
process.exit(0);
