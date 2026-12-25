/** The night in progress, kept so that it can be continued after the page is closed. Anything that does not look right is refused. */
import { HEROES } from '../game/characters/heroes.ts';
import { MAPS } from '../game/maps/maps.ts';
import { PASSIVES, WEAPONS } from '../game/weapons/weapons.ts';

export const RUN_KEY = 'lamplighter-night';
export interface Tool { id: string; lv: number; evo?: boolean; plus?: number; mods?: Record<string, number> }
export interface Run { hero: string; map: string; t: number; lv: number; hp: number; kills: number; x: number; y: number; weps: Tool[]; pas: Record<string, number>; [more: string]: unknown }
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const fine = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const MORE = {
  n: ['bossUp', 'xp', 'coins', 'bossN', 'rolls', 'lives', 'owed', 'elite', 'swarm', 'ringAt', 'bandAt', 'miniAt', 'banked', 'chests', 'id', 'pts', 'ptsB', 'chain', 'topChain', 'hits', 'said', 'prev', 'rank0', 'stub', 'task', 'from', 'taskAt', 'glass', 'known', 'evAt', 'trAt', 'trSaid', 'gold', 'ult', 'ults', 'safe', 'veryWarned', 'endless', 'endlessAt', 'endlessBaseT', 'endlessTier'],
  o: ['broke', 'lamps', 'by', 'td', 'tally', 'cnt', 'used', 'asked'], a: ['drops'], b: ['won', 'winShown'],
};

export function checkRun(v: unknown): Run | null {
  if (!isObj(v) || typeof v.hero !== 'string' || !Object.hasOwn(HEROES, v.hero) || typeof v.map !== 'string' || !Object.hasOwn(MAPS, v.map)) return null;
  for (const k of ['t', 'lv', 'kills', 'x', 'y', 'hp']) if (!fine(v[k])) return null;
  if ((v.hp as number) <= 0 || (v.lv as number) < 1 || !Array.isArray(v.weps) || !v.weps.length || v.weps.length > 5 || !isObj(v.pas)) return null;
  if (!v.weps.every((w): w is Tool => isObj(w) && typeof w.id === 'string' && Object.hasOwn(WEAPONS, w.id) && fine(w.lv) && w.lv >= 1 && w.lv <= 6 && (!WEAPONS[w.id as keyof typeof WEAPONS].from || w.lv === 6 && w.evo === true))) return null; // a joined tool is always finished
  if (!Object.entries(v.pas).every(([k, n]) => Object.hasOwn(PASSIVES, k) && fine(n))) return null;
  const run = { ...v }, right: Record<string, (x: unknown) => boolean> = { n: fine, o: isObj, a: Array.isArray, b: x => typeof x === 'boolean' };
  // Anything else may be missing, and is then started afresh. A wrong kind of value counts as missing.
  for (const [kind, keys] of Object.entries(MORE)) for (const k of keys) if (k in run && !right[kind]!(run[k])) delete run[k];
  if (Array.isArray(run.drops)) run.drops = run.drops.filter(p => isObj(p) && typeof p.k === 'string' && fine(p.x) && fine(p.y));
  run.weps = (v.weps as Tool[]).map(w => ({ ...w, mods: isObj(w.mods) ? Object.fromEntries(Object.entries(w.mods).filter(([, n]) => fine(n))) as Record<string, number> : {} }));
  return run as unknown as Run;
}
export const readRun = (text: string | null): Run | null => { if (!text) return null; try { return checkRun(JSON.parse(text)); } catch { return null; } };
