/**
 * The saved game. `loadSave` accepts anything, including saves from the first versions, and always gives back a complete one.
 * `mergeSaves` joins the saves of two devices without losing anything, ready for a cloud copy later.
 */
import { newlyEarned, type Progress } from '../game/achievements/progress.ts';
import { HEROES, HERO_IDS } from '../game/characters/heroes.ts';
import { MOTT, MOTTS } from '../game/characters/motts.ts';
import { RELIC } from '../game/maps/maps.ts';
import type { HeroId } from '../game/types/index.ts';
import { loadSettings, type Settings } from './settings.ts';

export const SAVE_KEY = 'lamplighter-v1';
export const SAVE_VERSION = 2;
type Counts = Record<string, number>;
export interface Night { id: number; pts: number; t: number; lv: number; kills: number; hero: string; map: string; won: boolean }
export interface Totals { barrels: number; lamps: number; chests: number; spins: number; lights: number; pts: number; nights: number; relit: number; kills: Counts; wins: Counts; evos: Counts }
export interface Save {
  v: number; at: number; coins: number; best: number; wins: number; up: Counts; own: string[]; sel: string; mute: boolean; ach: Counts; pages: Counts; tricks: Counts; forge: Counts;
  maps: Record<string, { best: number; won: number }>; map: string; runs: Night[]; name: string; met?: number; st: Totals;
  /** New in version 2. */
  n: Progress; motts: string[]; mott: string; relics: string[]; relic: string; set: Settings; seen: Counts;
  /** Newcomers whose entrance has not been shown yet: '!hero' or '?mott'. */
  due: string[];
}
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, d = 0): number => typeof v === 'number' && Number.isFinite(v) ? v : d;
const str = (v: unknown, d = ''): string => typeof v === 'string' ? v : d;
const list = (v: unknown): string[] => Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [];
const counts = (v: unknown): Counts => { const o: Counts = {}; if (isObj(v)) for (const k in v) { const x = v[k]; if (typeof x === 'number' && Number.isFinite(x)) o[k] = x; else if (x === true) o[k] = 1; } return o; };

export function loadSave(raw: unknown): Save {
  const r = isObj(raw) ? raw : {}, t = isObj(r.st) ? r.st : {}, wins = num(r.wins), best = num(r.best), maps: Save['maps'] = {};
  if (isObj(r.maps)) for (const k in r.maps) { const m = r.maps[k]; if (isObj(m)) maps[k] = { best: num(m.best), won: num(m.won) }; }
  maps.marsh ??= { best, won: wins }; // nights from before there was a map were all on the causeway
  const st: Totals = { barrels: num(t.barrels), lamps: num(t.lamps), chests: num(t.chests), spins: num(t.spins), lights: num(t.lights), pts: num(t.pts), nights: num(t.nights), relit: num(t.relit), kills: counts(t.kills), wins: counts(t.wins), evos: counts(t.evos) };
  if (wins) for (const k of ['queen', 'king', 'snuffer']) st.kills[k] ||= wins; // saves from before the book existed
  const runs = Array.isArray(r.runs) ? r.runs.filter(isObj).map((x): Night => ({ id: num(x.id), pts: num(x.pts), t: num(x.t), lv: num(x.lv, 1), kills: num(x.kills), hero: str(x.hero, 'wren'), map: str(x.map, 'marsh'), won: x.won === true })).slice(0, 10) : [];
  const own = list(r.own).filter(h => Object.hasOwn(HEROES, h)), old = isObj(r.set) ? r.set : { mute: r.mute === true, music: r.music === false ? 0 : 70 };
  if (!own.includes('wren')) own.unshift('wren');
  const s: Save = {
    v: SAVE_VERSION, at: num(r.at), coins: Math.max(0, Math.floor(num(r.coins))), best, wins, up: counts(r.up), own, sel: own.includes(str(r.sel)) ? str(r.sel) : 'wren', mute: false, ach: counts(r.ach), pages: counts(r.pages), tricks: counts(r.tricks), forge: counts(r.forge),
    maps, map: str(r.map, 'marsh'), runs, name: str(r.name).slice(0, 16), st, n: counts(r.n), motts: list(r.motts).filter(m => MOTT.has(m)), mott: '', relics: list(r.relics).filter(x => RELIC.has(x)), relic: '', set: loadSettings(old), seen: counts(r.seen), due: [],
  };
  if (s.motts.includes(str(r.mott))) s.mott = str(r.mott);
  if (s.relics.includes(str(r.relic))) s.relic = str(r.relic);
  s.due = list(r.due).filter(k => k[0] === '!' ? s.own.includes(k.slice(1)) : k[0] === '?' && s.motts.includes(k.slice(1)));
  if (num(r.met)) s.met = 1;
  s.mute = s.set.mute;
  if (num(r.v) < 2) carryOver(s);
  return s;
}
/** Fills the counters from the totals an older save kept, so nobody has to start again. */
function carryOver(s: Save): void {
  const n = s.n, up = (k: string, v: number): void => { if (v > (n[k] ?? 0)) n[k] = v; };
  let all = 0;
  for (const k in s.st.kills) { const v = s.st.kills[k] ?? 0; all += v; up(`kill.${k}`, v); if (k === 'queen' || k === 'king' || k === 'snuffer') { up(`boss.${k}`, v); up('bosses', (n.bosses ?? 0) + v); } }
  up('kills', all); up('best', s.best); up('lamps', s.st.lamps); up('barrels', s.st.barrels); up('lights', s.st.lights); up('chests', s.st.chests); up('nights', s.st.nights); up('wins', s.wins);
  for (const k in s.maps) { const m = s.maps[k]; if (!m) continue; up(`best.${k}`, m.best); if (m.won) { up(`won.${k}`, m.won); n.maps = (n.maps ?? 0) + 1; } }
  for (const k in s.st.wins) up(`wonwith.${k}`, s.st.wins[k] ?? 0);
  for (const k in s.st.evos) up(`evolved.${k}`, 1);
  up('evolutions', Object.keys(s.st.evos).length); up('pages', Object.keys(s.pages).length); for (const k in s.pages) up(`page.${k}`, 1);
  up('combos', Object.keys(s.tricks).length); for (const k in s.tricks) up(`combo.${k}`, 1);
  up('level', Math.max(0, ...s.runs.map(r => r.lv)));
}
export const readSave = (text: string | null): Save => { try { return loadSave(JSON.parse(text ?? '{}')); } catch { return loadSave({}); } };

const larger = (a: Counts, b: Counts): Counts => { const o: Counts = { ...a }; for (const k in b) o[k] = Math.max(o[k] ?? 0, b[k] ?? 0); return o; };
const both = (a: readonly string[], b: readonly string[]): string[] => [...new Set([...a, ...b])];
/** The newer save decides choices such as the hero and the settings; everything earned is kept from both. */
export function mergeSaves(x: Save, y: Save): Save {
  const [a, b] = x.at >= y.at ? [x, y] : [y, x], maps: Save['maps'] = { ...a.maps };
  for (const k in b.maps) { const m = b.maps[k], o = maps[k]; if (m) maps[k] = o ? { best: Math.max(o.best, m.best), won: Math.max(o.won, m.won) } : m; }
  const runs = [...a.runs, ...b.runs.filter(r => !a.runs.some(q => q.id === r.id))].sort((p, q) => q.pts - p.pts).slice(0, 10), st = { ...a.st };
  for (const k of ['barrels', 'lamps', 'chests', 'spins', 'lights', 'pts', 'nights', 'relit'] as const) st[k] = Math.max(a.st[k], b.st[k]);
  for (const k of ['kills', 'wins', 'evos'] as const) st[k] = larger(a.st[k], b.st[k]);
  return { ...a, coins: Math.max(a.coins, b.coins), best: Math.max(a.best, b.best), wins: Math.max(a.wins, b.wins), up: larger(a.up, b.up), own: both(a.own, b.own), ach: larger(a.ach, b.ach), pages: larger(a.pages, b.pages), tricks: larger(a.tricks, b.tricks), forge: larger(a.forge, b.forge), maps, runs, st, n: larger(a.n, b.n), motts: both(a.motts, b.motts), relics: both(a.relics, b.relics), seen: larger(a.seen, b.seen) };
}

/** Gives out every hero and Mott that has been earned, and says which are new. */
export function claim(s: Save): { heroes: HeroId[]; motts: string[] } {
  const heroes = newlyEarned(HERO_IDS.map(h => HEROES[h]), s.own, s.n).map(h => h.id), motts = newlyEarned(MOTTS, s.motts, s.n).map(m => m.id);
  s.own.push(...heroes);
  s.motts.push(...motts);
  if (!s.mott && motts[0]) s.mott = motts[0];
  return { heroes, motts };
}
