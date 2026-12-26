/** Weapon modifications: what each one does, how strong it is at each rarity, and how it reads. */
import { RARITIES, type CharmId, type ModId, type Mods, type Rarity, type ToolId } from '../types/index.ts';

interface ModInfo { readonly name: string; readonly step: number; readonly whole?: true; readonly text: (v: number) => string; readonly icon: CharmId }
const pc = (v: number): string => `${Math.round(v * 100)}%`;
/** `step` is the common value; rarer ones multiply it. Whole numbers grow by one at a time. */
export const MODS: Readonly<Record<ModId, ModInfo>> = {
  damage: { name: 'Keen', step: .08, text: v => `+${pc(v)} damage`, icon: 'wick' },
  speed: { name: 'Quick', step: .06, text: v => `works ${pc(v)} faster`, icon: 'bellows' },
  crit: { name: 'Lucky', step: .04, text: v => `+${pc(v)} chance of a critical hit`, icon: 'whet' },
  critDamage: { name: 'Cruel', step: .15, text: v => `critical hits do ${pc(v)} more`, icon: 'whet' },
  element: { name: 'Steeped', step: .1, text: v => `+${pc(v)} damage from its element, and longer effects`, icon: 'resin' },
  count: { name: 'Twinned', step: 1, whole: true, text: v => `+${v} thrown or called each time`, icon: 'twin' },
  pierce: { name: 'Nailed', step: 1, whole: true, text: v => `passes through ${v} more`, icon: 'nail' },
  blast: { name: 'Swollen', step: .08, text: v => `+${pc(v)} reach and blast size`, icon: 'lens' },
  cooldown: { name: 'Eager', step: .06, text: v => `comes round ${pc(v)} more often`, icon: 'bellows' },
  leech: { name: 'Thirsty', step: .01, text: v => `heals you for ${pc(v)} of its damage`, icon: 'leech' },
  chain: { name: 'Leaping', step: .08, text: v => `${pc(v)} chance to leap to another creature`, icon: 'chain' },
};
export const MOD_IDS = Object.keys(MODS) as ModId[];

export const RARITY: Readonly<Record<Rarity, { name: string; col: string; weight: number; power: number }>> = {
  common: { name: 'Common', col: '#b7cfca', weight: 46, power: 1 },
  uncommon: { name: 'Uncommon', col: '#8fe0a0', weight: 27, power: 1.6 },
  rare: { name: 'Rare', col: '#6fc8f0', weight: 15, power: 2.4 },
  epic: { name: 'Epic', col: '#c3a0ff', weight: 8, power: 3.4 },
  legendary: { name: 'Legendary', col: '#ffb45c', weight: 3.2, power: 4.6 },
  mythic: { name: 'Mythic', col: '#ff7a9a', weight: .8, power: 6.5 },
};
export const rank = (r: Rarity): number => RARITIES.indexOf(r);

/** How much a modification gives at a rarity. */
export function modValue(id: ModId, r: Rarity): number {
  const m = MODS[id];
  return m.whole ? Math.max(1, Math.round(rank(r) / 2)) : Math.round(m.step * RARITY[r].power * 200) / 200;
}
/** The tools a second flame is for: they throw or call small things one at a time, so one more is one more. With anything larger, that goes round you or lies on the ground, one more would only fill the picture. */
export const TWINS: readonly ToolId[] = ['ember', 'flask', 'storm', 'moon', 'spark', 'icicle', 'rocket', 'wish', 'rook', 'post', 'festival', 'hail', 'eye'];
/** The most that can be hammered into one tool. */
export const TWIN_MOST = 2;
/** Whether a modification does anything for a weapon. Everything but these goes through, or works on the ground. */
const PIERCING: readonly ToolId[] = ['ember', 'spark', 'coil', 'icicle', 'wasp', 'post', 'hail', 'hive'];
export const fits = (w: ToolId, m: ModId): boolean => m === 'pierce' ? PIERCING.includes(w) : m !== 'count' || TWINS.includes(w);
/** A second flame hammered into a tool that has no use for it any more, from an older night or from one of the two tools that were joined, becomes damage. */
export function settle(w: ToolId, m: Mods): Mods {
  if (!m.count) return m;
  const { count, ...rest } = m, spare = fits(w, 'count') ? Math.max(0, count - TWIN_MOST) : count;
  return { ...rest, ...(count > spare ? { count: count - spare } : {}), ...(spare ? { damage: Math.round(((m.damage ?? 0) + spare * .15) * 1000) / 1000 } : {}) };
}

export function addMods(a: Mods, b: Mods): Mods {
  const o: Mods = { ...a };
  for (const k of MOD_IDS) { const v = b[k]; if (v) o[k] = (o[k] ?? 0) + v; }
  return o;
}
export const modText = (m: Mods): string => MOD_IDS.filter(k => m[k]).map(k => MODS[k].text(m[k] as number)).join(', ');

/** What a charm does, read as a modification of one tool. Used by the combinations. */
export const CHARM_MOD: Readonly<Record<CharmId, Mods>> = {
  wick: { damage: .06 }, bellows: { speed: .05 }, lens: { blast: .06 }, boots: { cooldown: .05 }, coat: { damage: .03, blast: .03 }, salve: { leech: .004 },
  heart: { damage: .04, leech: .002 }, lure: { crit: .03 }, twin: { chain: .05 }, whet: { crit: .04, critDamage: .1 }, resin: { element: .1 }, nail: { damage: .04, crit: .02 }, leech: { leech: .006 }, chain: { chain: .08 },
};
