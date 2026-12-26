/** Names and shapes shared by the game's data modules. */
export type Element = 'fire' | 'storm' | 'frost' | 'venom' | 'light' | 'shadow' | 'steel';
export type WeaponId = 'ember' | 'pole' | 'ring' | 'glow' | 'flask' | 'storm' | 'moon' | 'broth' | 'hand' | 'spark' | 'thorn' | 'scythe' | 'snuff'
  | 'rocket' | 'pipe' | 'coil' | 'kite' | 'vane' | 'globe' | 'icicle' | 'puck' | 'wasp' | 'spore' | 'ivy' | 'adder' | 'wish' | 'post' | 'beacon' | 'rook' | 'grave' | 'bell' | 'saw' | 'anchor';
/** Two tools joined into one. */
export type FusionId = 'festival' | 'galaxy' | 'gale' | 'hail' | 'curling' | 'dynamo' | 'kettle' | 'hive' | 'church' | 'hunt' | 'oldwood' | 'basilisk' | 'garden' | 'eye' | 'lighthouse' | 'threshing' | 'opengrave';
/** Anything that can sit in a tool slot. */
export type ToolId = WeaponId | FusionId;
export type CharmId = 'wick' | 'bellows' | 'lens' | 'boots' | 'coat' | 'salve' | 'heart' | 'lure' | 'twin' | 'whet' | 'resin' | 'nail' | 'leech' | 'chain';
export type HeroId = 'wren' | 'bram' | 'hollis' | 'ines' | 'odile' | 'posy' | 'fenn' | 'tock' | 'sable' | 'alder' | 'morrow' | 'corin';
export type MapId = 'marsh' | 'town' | 'wood' | 'yard' | 'ice' | 'shore' | 'vault' | 'cinder' | 'glass' | 'throne';
export type BossId = 'queen' | 'king' | 'warden' | 'astrarch' | 'snuffer' | 'chorister' | 'cinder' | 'drowned' | 'harrower' | 'gloam' | 'unlit';
export type FoeId = 'moth' | 'mud' | 'bat' | 'hollow' | 'beetle' | 'toad' | 'rat' | 'stump' | 'hound' | 'candle' | 'singer' | 'mourner' | 'shade' | 'orrery' | BossId | 'widow' | 'crier' | 'stag' | 'digger' | 'bear' | 'abbot' | 'sentry' | 'cinderimp' | 'mirefrog' | 'rimebat' | 'ashfang' | 'thornling' | 'duskbat' | 'reedling' | 'frostling' | 'sparkimp' | 'graveimp' | 'brambletoad' | 'frostspitter' | 'starspitter' | 'ashspitter' | 'gloomspitter' | 'skarcher' | 'mage' | 'wyvern' | 'zombie' | 'goblin' | 'troll';
export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as const;
export type Rarity = typeof RARITIES[number];

/** Something a player has to do: a counter that has to reach a goal. The counters are listed in achievements/progress.ts. */
export interface Goal {
  readonly stat: string;
  readonly goal: number;
  /** What the player reads. */
  readonly text: string;
  /** Until it is done, only this hint is shown. */
  readonly hint?: string;
}

/** Stats that change how one weapon works. Fractions, except count, pierce and chain. */
export interface Mods {
  damage?: number; speed?: number; crit?: number; critDamage?: number; element?: number; count?: number;
  pierce?: number; blast?: number; cooldown?: number; leech?: number; chain?: number;
}
export type ModId = keyof Mods;
