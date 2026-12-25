/**
 * What the player has done, kept as named counters. The engine reports events; everything that can be earned is a goal on a counter.
 * Nothing in here knows about the screen.
 */
import type { BossId, FoeId, FusionId, Goal, HeroId, MapId, Rarity, WeaponId } from '../types/index.ts';

export type Progress = Record<string, number>;
export type GameEvent =
  | { t: 'kill'; kind: FoeId; elite: boolean; map: MapId }
  /** `clean`: not hit once while the boss was on the field. `tools`: how many were carried. */
  | { t: 'boss'; kind: BossId; map: MapId; clean: boolean; tools: number }
  /** Sent once a second during a night. */
  | { t: 'second'; map: MapId; time: number; level: number; tools: number; unhurt: number; dark: boolean }
  | { t: 'win'; map: MapId; hero: HeroId }
  | { t: 'chest'; rarity: Rarity }
  | { t: 'secret' | 'relic' | 'objective' | 'page'; id: string }
  | { t: 'shrine' | 'lamp' | 'barrel' | 'light' | 'night' | 'ultimate' | 'salvage' | 'miniboss' }
  | { t: 'ritual'; boss: BossId }
  | { t: 'combo'; id: string; tier: string }
  | { t: 'evolve'; id: WeaponId }
  | { t: 'join'; id: FusionId };

const add = (p: Progress, k: string, n = 1): void => { p[k] = (p[k] ?? 0) + n; };
const most = (p: Progress, k: string, v: number): void => { if (v > (p[k] ?? 0)) p[k] = v; };
/** Counts something that can only be done once, such as finding one hiding place. */
const once = (p: Progress, k: string, total: string): boolean => { if (p[k]) return false; p[k] = 1; add(p, total); return true; };

export function record(p: Progress, e: GameEvent): void {
  switch (e.t) {
    case 'kill': add(p, 'kills'); add(p, `kill.${e.kind}`); add(p, `kills.${e.map}`); if (e.elite) add(p, 'elites'); break;
    case 'boss': add(p, 'bosses'); add(p, `boss.${e.kind}`); add(p, `boss.${e.kind}.${e.map}`); if (e.clean) { add(p, 'clean'); add(p, `clean.${e.kind}`); } if (e.tools === 1) add(p, 'soloboss'); break;
    case 'second': most(p, `best.${e.map}`, Math.floor(e.time)); most(p, 'best', Math.floor(e.time)); most(p, 'level', e.level); most(p, 'unhurt', Math.floor(e.unhurt)); if (e.tools === 1) most(p, 'solo', Math.floor(e.time)); if (e.dark) most(p, 'dark', Math.floor(e.time)); break;
    case 'win': add(p, 'wins'); if (!p[`won.${e.map}`]) add(p, 'maps'); add(p, `won.${e.map}`); add(p, `wonwith.${e.hero}`); break;
    case 'chest': add(p, 'chests'); add(p, `chest.${e.rarity}`); break;
    case 'secret': once(p, `secret.${e.id}`, 'secrets'); break;
    case 'relic': once(p, `relic.${e.id}`, 'relics'); break;
    case 'page': once(p, `page.${e.id}`, 'pages'); break;
    case 'objective': add(p, 'objectives'); add(p, `objective.${e.id}`); break;
    case 'combo': if (once(p, `combo.${e.id}`, 'combos')) add(p, `combos.${e.tier}`); break;
    case 'evolve': once(p, `evolved.${e.id}`, 'evolutions'); break;
    case 'join': once(p, `joined.${e.id}`, 'joins'); break;
    case 'ritual': add(p, 'rituals'); add(p, `ritual.${e.boss}`); break;
    default: add(p, `${e.t}s`);
  }
}

export interface GoalState { readonly now: number; readonly goal: number; readonly done: boolean; readonly text: string; readonly secret: boolean }
export function goalState(g: Goal, p: Progress): GoalState {
  const now = Math.min(g.goal, Math.floor(p[g.stat] ?? 0)), done = now >= g.goal;
  return { now, goal: g.goal, done, text: g.hint && !done ? g.hint : g.text, secret: !!g.hint && !done };
}
export const met = (goals: readonly Goal[], p: Progress): boolean => goals.every(g => (p[g.stat] ?? 0) >= g.goal);
/** How far along a list of goals is, from 0 to 1. */
export const share = (goals: readonly Goal[], p: Progress): number => goals.length ? goals.reduce((a, g) => a + Math.min(1, (p[g.stat] ?? 0) / g.goal), 0) / goals.length : 1;

export interface Earnable { readonly id: string; readonly unlock: readonly Goal[] }
/** The ids that have just been earned. Asking again after they are added to `owned` gives nothing, so nothing is announced twice. */
export const newlyEarned = <T extends Earnable>(list: readonly T[], owned: readonly string[], p: Progress): T[] => list.filter(x => !owned.includes(x.id) && met(x.unlock, p));
