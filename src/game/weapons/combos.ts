/**
 * The combination catalogue. Every entry has its own requirement and its own effect, worked out from the data of its parts:
 * nothing here is a copy of a weapon. The guild's 50 tricks, the evolutions and the joined tools are written by hand; this file adds the rest.
 */
import type { CharmId, Element, FusionId, HeroId, ModId, Mods, Rarity, ToolId, WeaponId } from '../types/index.ts';
import { FUSIONS, FUSION_IDS } from './fusions.ts';
import { CHARM_MOD, MOD_IDS, addMods } from './mods.ts';
import { CHARM_IDS, ELEMENTS, PASSIVES, WEAPONS, WEAPON_IDS } from './weapons.ts';

/** What happens when two elements meet. The engine has one routine for each `act`. */
export type Act = 'burst' | 'bolt' | 'cloud' | 'nova' | 'beam' | 'collapse' | 'blades' | 'shards' | 'freeze';
export type Status = 'burn' | 'stun' | 'freeze' | 'poison' | 'curse' | 'slow' | 'heal' | 'none';
export interface Reaction { readonly name: string; readonly act: Act; readonly el: Element; readonly also: Status; readonly text: string }
const R = (name: string, act: Act, el: Element, also: Status, text: string): Reaction => ({ name, act, el, also, text });
const ORDER: readonly Element[] = ['fire', 'storm', 'frost', 'venom', 'light', 'shadow', 'steel'];
export const REACTIONS: Readonly<Record<string, Reaction>> = {
  'fire+fire': R('Firestorm', 'burst', 'fire', 'burn', 'the ground goes up in flames'),
  'fire+storm': R('Inferno storm', 'bolt', 'fire', 'burn', 'lightning falls and sets everything round it alight'),
  'fire+frost': R('Steam burst', 'burst', 'frost', 'slow', 'fire meets ice and a cloud of steam bursts out'),
  'fire+venom': R('Toxic inferno', 'cloud', 'venom', 'burn', 'a poisonous fire spreads over the ground'),
  'fire+light': R('Sunflare', 'nova', 'light', 'burn', 'a ring of sunlight rolls outward'),
  'fire+shadow': R('Blackfire', 'burst', 'shadow', 'curse', 'a black flame bursts and leaves a curse'),
  'fire+steel': R('Forge sparks', 'shards', 'fire', 'burn', 'red-hot splinters fly in every direction'),
  'storm+storm': R('Thunderhead', 'bolt', 'storm', 'stun', 'a second bolt strikes the same place'),
  'storm+frost': R('Frozen thunder', 'bolt', 'frost', 'freeze', 'a white bolt falls and freezes what it hits'),
  'storm+venom': R('Acid rain', 'cloud', 'storm', 'poison', 'a stinging rain falls over a wide patch'),
  'storm+light': R('Skyfire', 'beam', 'light', 'stun', 'a bar of light burns through the crowd'),
  'storm+shadow': R('Black lightning', 'bolt', 'shadow', 'curse', 'black lightning marks its victims'),
  'storm+steel': R('Lightning rod', 'blades', 'storm', 'stun', 'charged blades spin out'),
  'frost+frost': R('Deep winter', 'freeze', 'frost', 'freeze', 'everything nearby freezes where it stands'),
  'frost+venom': R('Frostbite', 'cloud', 'frost', 'slow', 'a freezing fog creeps along the ground'),
  'frost+light': R('Prism', 'shards', 'light', 'slow', 'ice splits the light into seven shards'),
  'frost+shadow': R('Night frost', 'collapse', 'frost', 'freeze', 'the cold drags creatures together'),
  'frost+steel': R('Icebreaker', 'shards', 'frost', 'slow', 'splinters of ice fly outward'),
  'venom+venom': R('Plague', 'cloud', 'venom', 'poison', 'the poison thickens into a great cloud'),
  'venom+light': R('Antidote', 'nova', 'venom', 'heal', 'a clean green ring rolls out and heals you'),
  'venom+shadow': R('Rot', 'cloud', 'shadow', 'curse', 'the ground rots under their feet'),
  'venom+steel': R('Dipped edge', 'blades', 'venom', 'poison', 'poisoned blades spin out'),
  'light+light': R('Holy fire', 'beam', 'light', 'burn', 'two bars of light cross on the spot'),
  'light+shadow': R('Twilight', 'collapse', 'light', 'curse', 'a small night falls, then breaks into day'),
  'light+steel': R('Mirror edge', 'blades', 'light', 'none', 'bright blades spin out'),
  'shadow+shadow': R('Long night', 'collapse', 'shadow', 'curse', 'the dark folds in on itself'),
  'shadow+steel': R('Reaping', 'blades', 'shadow', 'curse', 'dark blades spin out and mark what they cut'),
  'steel+steel': R('Whirlwind', 'blades', 'steel', 'none', 'loose blades spin out in a ring'),
};
export function reactionOf(a: Element, b: Element): Reaction {
  const [x, y] = ORDER.indexOf(a) <= ORDER.indexOf(b) ? [a, b] : [b, a];
  const r = REACTIONS[`${x}+${y}`];
  if (!r) throw new Error(`No reaction for ${a} and ${b}`);
  return r;
}

export type Need =
  | { readonly k: 'tool'; readonly id: WeaponId; readonly lv: number }
  | { readonly k: 'evolved'; readonly id: ToolId }
  | { readonly k: 'charm'; readonly id: CharmId; readonly lv: number }
  | { readonly k: 'element'; readonly id: Element }
  /** So many tools of one element. */
  | { readonly k: 'same'; readonly id: Element; readonly n: number }
  /** Tools of so many different elements. */
  | { readonly k: 'colours'; readonly n: number }
  | { readonly k: 'hero'; readonly id: HeroId };
export type Effect =
  /** Changes how the listed tools work. */
  | { readonly k: 'mods'; readonly to: readonly ToolId[]; readonly m: Mods }
  /** When one of the tools hits, at most every `gap` seconds, the reaction goes off on `n` creatures. */
  | { readonly k: 'proc'; readonly to: readonly ToolId[]; readonly m: Mods; readonly react: string; readonly gap: number; readonly power: number; readonly n: number }
  /** Goes off by itself every `gap` seconds. */
  | { readonly k: 'chant'; readonly to: readonly ToolId[]; readonly m: Mods; readonly react: string; readonly gap: number; readonly power: number; readonly n: number }
  /** The hero's own tool also carries the element, and the ultimate fills faster. */
  | { readonly k: 'gift'; readonly to: readonly ToolId[]; readonly m: Mods; readonly el: Element; readonly charge: number };
export type Tier = 'fitting' | 'bond' | 'triad' | 'kin' | 'pocket' | 'colours' | 'legend' | 'ultimate' | 'arcane' | 'crown' | 'gift' | 'secret';
export interface Combo {
  readonly id: string; readonly tier: Tier; readonly name: string; readonly rarity: Rarity;
  readonly needs: readonly Need[]; readonly effect: Effect; readonly text: string;
  /** Not shown in the book until it has been found. */
  readonly hidden: boolean;
}

interface Words { adj: string; noun: string; oath: string; of: string; evo: string; end: string }
const W: Readonly<Record<WeaponId, Words>> = {
  ember: { adj: 'Cinder', noun: 'Spark', oath: 'Oath', of: 'Embers', evo: 'Comet-tailed', end: 'Starfall' },
  pole: { adj: 'Swinging', noun: 'Sweep', oath: 'Watch', of: 'Long Ash', evo: 'Daybreaking', end: 'Dawn' },
  ring: { adj: 'Winged', noun: 'Swarm', oath: 'Dance', of: 'Fireflies', evo: 'Star-ringed', end: 'Heavens' },
  glow: { adj: 'Lamplit', noun: 'Halo', oath: 'Vigil', of: 'Lanterns', evo: 'Moonlit', end: 'Full Tide' },
  flask: { adj: 'Oilfed', noun: 'Blaze', oath: 'Feast', of: 'Spilled Oil', evo: 'Wildfire', end: 'Inferno' },
  storm: { adj: 'Thunder', noun: 'Squall', oath: 'Choir', of: 'Thunder', evo: 'Tempest', end: 'Maelstrom' },
  moon: { adj: 'Crescent', noun: 'Edge', oath: 'Promise', of: 'New Moons', evo: 'Eclipsing', end: 'Black Sun' },
  broth: { adj: 'Simmering', noun: 'Kettle', oath: 'Supper', of: 'Bad Soup', evo: 'Witch-boiled', end: 'Cauldron' },
  hand: { adj: 'Ticking', noun: 'Hour', oath: 'Appointment', of: 'Late Hours', evo: 'Midnight', end: 'Last Bell' },
  spark: { adj: 'Flintlock', noun: 'Volley', oath: 'Wager', of: 'Six Shots', evo: 'Dead-eyed', end: 'Reckoning' },
  thorn: { adj: 'Hoarfrost', noun: 'Bramble', oath: 'Root', of: 'Rime', evo: 'Winter-grown', end: 'White Forest' },
  scythe: { adj: 'Reaping', noun: 'Harvest', oath: 'Tithe', of: 'Barley', evo: 'Executing', end: 'Gallows' },
  snuff: { adj: 'Snuffed', noun: 'Hush', oath: 'Silence', of: 'the Dark', evo: 'Lightless', end: 'Abyss' },
  rocket: { adj: 'Festive', noun: 'Rocket', oath: 'Parade', of: 'Fireworks', evo: 'Midsummer', end: 'Finale' },
  pipe: { adj: 'Smoking', noun: 'Breath', oath: 'Toast', of: 'Dragon Smoke', evo: 'Smoke-wreathed', end: 'Furnace' },
  coil: { adj: 'Copper', noun: 'Leap', oath: 'Bargain', of: 'Live Wires', evo: 'Wire-bound', end: 'Overload' },
  kite: { adj: 'Soaring', noun: 'Flight', oath: 'Errand', of: 'High Winds', evo: 'Thunder-winged', end: 'Stormfront' },
  vane: { adj: 'Gusting', noun: 'Gale', oath: 'Quarrel', of: 'Turning Winds', evo: 'Hurricane', end: 'Landfall' },
  globe: { adj: 'Snowbound', noun: 'Flurry', oath: 'Lullaby', of: 'First Snow', evo: 'Blizzard-born', end: 'Whiteout' },
  icicle: { adj: 'Glacial', noun: 'Spear', oath: 'Grudge', of: 'Long Ice', evo: 'Glacier-toothed', end: 'Ice Age' },
  puck: { adj: 'Sliding', noun: 'Stone', oath: 'Match', of: 'Black Ice', evo: 'Avalanching', end: 'Landslide' },
  wasp: { adj: 'Stinging', noun: 'Nest', oath: 'Argument', of: 'Angry Wings', evo: 'Hornet-crowned', end: 'Hive Mind' },
  spore: { adj: 'Mushrooming', noun: 'Cap', oath: 'Picnic', of: 'Bad Mushrooms', evo: 'Fairy-ringed', end: 'Overgrowth' },
  ivy: { adj: 'Creeping', noun: 'Grasp', oath: 'Patience', of: 'Old Roots', evo: 'Strangling', end: 'Green Tomb' },
  adder: { adj: 'Coiled', noun: 'Fang', oath: 'Secret', of: 'Cold Blood', evo: 'Lindworm', end: 'Swallowing' },
  wish: { adj: 'Wishful', noun: 'Star', oath: 'Hope', of: 'Falling Stars', evo: 'Star-showered', end: 'Last Wish' },
  post: { adj: 'Planted', noun: 'Post', oath: 'Round', of: 'Lit Streets', evo: 'Street-lit', end: 'City of Light' },
  beacon: { adj: 'Fogbound', noun: 'Beam', oath: 'Signal', of: 'Harbour Lights', evo: 'Noonday', end: 'Horizon' },
  rook: { adj: 'Feathered', noun: 'Wing', oath: 'Gossip', of: 'Black Feathers', evo: 'Parliamentary', end: 'Nightfall' },
  grave: { adj: 'Buried', noun: 'Grip', oath: 'Reunion', of: 'Turned Earth', evo: 'Unquiet', end: 'Resurrection' },
  bell: { adj: 'Tolling', noun: 'Toll', oath: 'Sermon', of: 'Cracked Bells', evo: 'Great-voiced', end: 'Final Stroke' },
  saw: { adj: 'Grinding', noun: 'Tooth', oath: 'Labour', of: 'Sawdust', evo: 'Widow-making', end: 'Mill Race' },
  anchor: { adj: 'Sunken', noun: 'Weight', oath: 'Homecoming', of: 'Deep Water', evo: 'Shipwrecked', end: 'Sea Floor' },
};
/** A charm as an adjective, at its top level, and as a noun when two of them share a pocket. */
const C: Readonly<Record<CharmId, readonly [fit: string, end: string, noun: string]>> = {
  wick: ['Long-burning', 'Undying', 'Flame'], bellows: ['Breathless', 'Roaring', 'Lungs'], lens: ['Wide-eyed', 'Farsighted', 'Eye'], boots: ['Restless', 'Unresting', 'Stride'], coat: ['Waxed', 'Weatherproof', 'Collar'],
  salve: ['Mossy', 'Evergreen', 'Balm'], heart: ['Stout', 'Lionhearted', 'Courage'], lure: ['Beckoning', 'Magnetic', 'Call'], twin: ['Paired', 'Twofold', 'Likeness'], whet: ['Whetted', 'Merciless', 'Wit'],
  resin: ['Ambered', 'Everlasting', 'Amber'], nail: ['Nailed', 'Grave-deep', 'Debt'], leech: ['Thirsty', 'Bloodfed', 'Appetite'], chain: ['Chained', 'Unbroken', 'Link'],
};
const EL: Readonly<Record<Element, readonly [adj: string, mid: string, noun: string, gift: string]>> = {
  fire: ['Burning', 'Ember', 'Pyre', 'fever'], storm: ['Crackling', 'Thunder', 'Gale', 'temper'], frost: ['Frozen', 'Winter', 'Glacier', 'cold shoulder'], venom: ['Festering', 'Blight', 'Mire', 'bad stomach'],
  light: ['Shining', 'Dawn', 'Nova', 'bright idea'], shadow: ['Whispering', 'Dusk', 'Eclipse', 'dark mood'], steel: ['Ringing', 'Iron', 'Storm of Blades', 'sharp tongue'],
};
/** Two, three or four tools of one element: what the set is called, and what it does to its tools. */
const KIN: Readonly<Record<Element, readonly [two: string, three: string, four: string, m: Mods]>> = {
  fire: ['Warm hands', 'A good blaze', 'House on fire', { damage: .1 }], storm: ['Hair on end', 'Low pressure', 'The whole sky', { cooldown: .05, chain: .03 }], frost: ['Cold fingers', 'Hard frost', 'A winter of your own', { blast: .08, damage: .03 }],
  venom: ['Bad water', 'Something in the soup', 'The marsh itself', { element: .06, leech: .002 }], light: ['A reading light', 'Lit windows', 'Broad daylight', { crit: .04, damage: .04 }], shadow: ['Long shadows', 'Lights out', 'The longest night', { critDamage: .15, crit: .03 }], steel: ['Cutlery', 'The good knives', 'An armoury', { damage: .05, speed: .04 }],
};
/** What a joined tool is called once the charm it needs is at its top level. */
const CROWN: Readonly<Record<FusionId, string>> = {
  festival: 'The sky on fire', galaxy: 'Every star there is', gale: 'The great fire', hail: 'Not a window left', curling: 'House rules', dynamo: 'Mains power', kettle: 'Full steam', hive: 'Long live the queen', church: 'High tide service',
  hunt: 'Dogs at the door', oldwood: 'Older than the road', basilisk: 'Do not look', garden: 'Posy’s good patch', eye: 'Not a breath of wind', lighthouse: 'Ships in the night', threshing: 'A good year', opengrave: 'Room for everybody',
};
/** Which hero carries which tool, for the gifts. */
export const HERO_TOOL: Readonly<Record<HeroId, WeaponId>> = {
  wren: 'ember', bram: 'pole', hollis: 'ring', ines: 'flask', odile: 'storm', posy: 'broth', fenn: 'moon', tock: 'hand', sable: 'spark', alder: 'thorn', morrow: 'scythe', corin: 'snuff',
};
const SECRET: Readonly<Record<HeroId, string>> = {
  wren: 'The name on the lantern', bram: 'Everyone home for supper', hollis: 'All of them, by name', ines: 'The fifth shed', odile: 'It was a person', posy: 'Enough for forty',
  fenn: 'Standing slightly to one side', tock: 'Exactly on time', sable: 'The house loses', alder: 'Whose name it was', morrow: 'No barley left', corin: 'The first lamp',
};
const HERO_NAME: Readonly<Record<HeroId, string>> = { wren: 'Wren', bram: 'Bram', hollis: 'Hollis', ines: 'Ines', odile: 'Odile', posy: 'Posy', fenn: 'Fenn', tock: 'Tock', sable: 'Sable', alder: 'Alder', morrow: 'Morrow', corin: 'Corin' };

const scale = (m: Mods, k: number): Mods => { const o: Mods = {}; for (const i of MOD_IDS) { const v = m[i]; if (v) o[i] = Math.round(v * k * 1000) / 1000; } return o; };
const WORDS: Readonly<Record<ModId, (v: number) => string>> = {
  damage: v => `+${pc(v)} damage`, speed: v => `${pc(v)} faster`, crit: v => `+${pc(v)} critical chance`, critDamage: v => `+${pc(v)} critical damage`, element: v => `+${pc(v)} elemental damage`,
  count: v => `+${v} thrown`, pierce: v => `passes through ${v} more`, blast: v => `+${pc(v)} reach`, cooldown: v => `${pc(v)} less waiting`, leech: v => `heals ${pc(v)} of its damage`, chain: v => `${pc(v)} chance to leap`,
};
const pc = (v: number): string => `${Math.round(v * 1000) / 10}%`;
const say = (m: Mods): string => MOD_IDS.filter(k => m[k]).map(k => WORDS[k](m[k] as number)).join(', ');

function build(): Combo[] {
  const out: Combo[] = [], tool = (id: WeaponId, lv: number): Need => ({ k: 'tool', id, lv }), n = (id: WeaponId): string => WEAPONS[id].name;
  for (const w of WEAPON_IDS) for (const c of CHARM_IDS) {
    const m = CHARM_MOD[c], big = scale(m, 3), max = PASSIVES[c].max;
    out.push({ id: `f:${w}.${c}`, tier: 'fitting', name: `${C[c][0]} ${n(w).toLowerCase()}`, rarity: 'common', needs: [tool(w, 2), { k: 'charm', id: c, lv: 2 }], effect: { k: 'mods', to: [w], m }, text: `${n(w)}: ${say(m)}`, hidden: false });
    out.push({ id: `u:${w}.${c}`, tier: 'ultimate', name: `${C[c][1]} ${WEAPONS[w].evo.name.replace(/^The /, '')}`, rarity: 'legendary', needs: [{ k: 'evolved', id: w }, { k: 'charm', id: c, lv: max }], effect: { k: 'mods', to: [w], m: big }, text: `${WEAPONS[w].evo.name}: ${say(big)}`, hidden: false });
  }
  WEAPON_IDS.forEach((a, i) => WEAPON_IDS.slice(i + 1).forEach((b, j) => {
    const x = WEAPONS[a], y = WEAPONS[b], r = reactionOf(x.el, y.el), key = [x.el, y.el].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)).join('+');
    out.push({ id: `b:${a}.${b}`, tier: 'bond', name: `${W[a].adj} ${W[b].noun}`, rarity: 'uncommon', needs: [tool(a, 3), tool(b, 3)], effect: { k: 'proc', to: [a, b], m: {}, react: key, gap: 3, power: .8, n: 1 }, text: `${r.name}: when ${x.name} or ${y.name} hits, ${r.text}`, hidden: false });
    out.push({ id: `l:${a}.${b}`, tier: 'legend', name: `${W[a].evo} ${W[b].end}`, rarity: 'epic', needs: [{ k: 'evolved', id: a }, { k: 'evolved', id: b }], effect: { k: 'proc', to: [a, b], m: { damage: .08, element: .08 }, react: key, gap: 2, power: 1.5, n: 3 }, text: `Great ${r.name.toLowerCase()}: ${r.text}, on three creatures at once. Both tools do 8% more`, hidden: false });
    WEAPON_IDS.slice(i + j + 2).forEach(c => {
      const z = WEAPONS[c], s = reactionOf(y.el, z.el), k2 = [y.el, z.el].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)).join('+');
      out.push({ id: `t:${a}.${b}.${c}`, tier: 'triad', name: `${W[a].adj} ${W[b].oath} of ${W[c].of}`, rarity: 'rare', needs: [tool(a, 4), tool(b, 4), tool(c, 4)], effect: { k: 'chant', to: [a, b, c], m: { damage: .04 }, react: k2, gap: 12, power: 1.2, n: 3 }, text: `Every twelve seconds, ${s.text}. ${x.name}, ${y.name} and ${z.name} do 4% more`, hidden: false });
    });
  }));
  ORDER.forEach((a, i) => ORDER.slice(i + 1).forEach((b, j) => ORDER.slice(i + j + 2).forEach(c => {
    const to = WEAPON_IDS.filter(w => [a, b, c].includes(WEAPONS[w].el)), arcane = a === 'fire' && b === 'light' && c === 'shadow', r = reactionOf(a, c);
    out.push({ id: `e:${a}.${b}.${c}`, tier: 'arcane', name: arcane ? 'Arcane Nova' : `${EL[a][0]} ${EL[b][1]} ${EL[c][2]}`, rarity: 'epic', needs: [{ k: 'element', id: a }, { k: 'element', id: b }, { k: 'element', id: c }, { k: 'charm', id: 'resin', lv: 3 }], effect: { k: 'chant', to, m: { element: .1 }, react: `${a}+${c}`, gap: 9, power: 1.6, n: 4 }, text: `Every nine seconds, ${r.text}. ${ELEMENTS[a].name}, ${ELEMENTS[b].name.toLowerCase()} and ${ELEMENTS[c].name.toLowerCase()} tools gain 10% elemental damage`, hidden: true });
  })));
  for (const h of Object.keys(HERO_TOOL) as HeroId[]) {
    const w = HERO_TOOL[h];
    for (const e of ORDER) out.push({ id: `g:${h}.${e}`, tier: 'gift', name: `${HERO_NAME[h]}’s ${EL[e][3]}`, rarity: 'rare', needs: [{ k: 'hero', id: h }, tool(w, 5), { k: 'element', id: e }, { k: 'charm', id: 'resin', lv: 1 }], effect: { k: 'gift', to: [w], m: { element: .06 }, el: e, charge: 0 }, text: `${n(w)} sometimes ${ELEMENTS[e].does} what it hits`, hidden: false });
    out.push({ id: `s:${h}`, tier: 'secret', name: SECRET[h], rarity: 'mythic', needs: [{ k: 'hero', id: h }, { k: 'evolved', id: w }, { k: 'charm', id: 'heart', lv: 5 }], effect: { k: 'gift', to: [w], m: { damage: .2, crit: .1 }, el: WEAPONS[w].el, charge: .35 }, text: `${WEAPONS[w].evo.name} does 20% more, and ${HERO_NAME[h]}’s ultimate fills a third faster`, hidden: true });
  }
  for (const e of ORDER) for (const k of [2, 3, 4] as const) {
    const [two, three, four, m1] = KIN[e], m = scale(m1, k - 1), to = WEAPON_IDS.filter(w => WEAPONS[w].el === e), needs: Need[] = [{ k: 'same', id: e, n: k }], all = `Every ${ELEMENTS[e].name.toLowerCase()} tool: ${say(m)}`;
    if (k < 4) out.push({ id: `k:${e}.${k}`, tier: 'kin', name: k < 3 ? two : three, rarity: k < 3 ? 'uncommon' : 'rare', needs, effect: { k: 'mods', to, m }, text: all, hidden: false });
    else out.push({ id: `k:${e}.4`, tier: 'kin', name: four, rarity: 'legendary', needs, effect: { k: 'chant', to, m, react: `${e}+${e}`, gap: 7, power: 1.8, n: 5 }, text: `${all}. Every seven seconds, ${REACTIONS[`${e}+${e}`]!.text}, in five places`, hidden: false });
  }
  CHARM_IDS.forEach((a, i) => CHARM_IDS.slice(i + 1).forEach(b => {
    const m = scale(addMods(CHARM_MOD[a], CHARM_MOD[b]), .35), lv = (c: CharmId): number => Math.min(3, PASSIVES[c].max);
    out.push({ id: `p:${a}.${b}`, tier: 'pocket', name: `${C[a][0]} ${C[b][2]}`, rarity: 'uncommon', needs: [{ k: 'charm', id: a, lv: lv(a) }, { k: 'charm', id: b, lv: lv(b) }], effect: { k: 'mods', to: WEAPON_IDS, m }, text: `Every tool: ${say(m)}`, hidden: false });
  }));
  out.push({ id: 'c:4', tier: 'colours', name: 'Stained glass', rarity: 'rare', needs: [{ k: 'colours', n: 4 }], effect: { k: 'chant', to: WEAPON_IDS, m: { element: .05 }, react: 'frost+light', gap: 11, power: 1.2, n: 3 }, text: `Every eleven seconds, ${REACTIONS['frost+light']!.text}. Every tool gains 5% elemental damage`, hidden: false });
  out.push({ id: 'c:5', tier: 'colours', name: 'Every colour of the night', rarity: 'epic', needs: [{ k: 'colours', n: 5 }], effect: { k: 'chant', to: WEAPON_IDS, m: { element: .1 }, react: 'fire+light', gap: 9, power: 1.6, n: 5 }, text: `Every nine seconds, ${REACTIONS['fire+light']!.text}, in five places. Every tool gains 10% elemental damage`, hidden: false });
  for (const f of FUSION_IDS) {
    const j = FUSIONS[f], [a, b] = j.from!, key = [WEAPONS[a].el, WEAPONS[b].el].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)).join('+'), c = j.evo.need;
    out.push({ id: `x:${f}`, tier: 'crown', name: CROWN[f], rarity: 'mythic', needs: [{ k: 'evolved', id: f }, { k: 'charm', id: c, lv: PASSIVES[c].max }], effect: { k: 'proc', to: [f], m: { damage: .3, blast: .15, cooldown: .1 }, react: key, gap: 1.5, power: 1.8, n: 3 }, text: `${j.name} does 30% more, reaches 15% further and waits less. ${REACTIONS[key]!.name}: when it hits, ${REACTIONS[key]!.text}`, hidden: false });
  }
  return out;
}
export const COMBOS: readonly Combo[] = build();
export const COMBO: ReadonlyMap<string, Combo> = new Map(COMBOS.map(c => [c.id, c]));
const PLACE: ReadonlyMap<Combo, number> = new Map(COMBOS.map((c, i) => [c, i]));
export const TIERS: Readonly<Record<Tier, { name: string; how: string }>> = {
  fitting: { name: 'Fittings', how: 'A tool at level 2 and a charm at level 2' }, bond: { name: 'Bonds', how: 'Two tools at level 3' }, triad: { name: 'Triads', how: 'Three tools at level 4' },
  kin: { name: 'Kindred tools', how: 'Two, three or four tools of one element. Each step takes the place of the one before' }, pocket: { name: 'Shared pockets', how: 'Two charms at level 3' }, colours: { name: 'Colours', how: 'Tools of four or five different elements' },
  legend: { name: 'Legendary pairs', how: 'Two evolved tools' }, ultimate: { name: 'Ultimate forms', how: 'An evolved tool and a charm at its top level' }, arcane: { name: 'Arcane trios', how: 'Tools of three elements, and Amber resin' }, crown: { name: 'Crowned tools', how: 'A joined tool, and the charm it asks for at its top level' },
  gift: { name: 'Gifts', how: 'A hero’s own tool at level 5, another element, and Amber resin' }, secret: { name: 'Secrets', how: 'Nobody has written these down' },
};

/** What a hero is carrying, as far as combinations care. */
export interface Kit { readonly hero: HeroId; readonly tools: readonly { id: ToolId; lv: number; evo: boolean }[]; readonly charms: Readonly<Partial<Record<CharmId, number>>> }
/** Reads what is carried. A joined tool counts as itself and as both tools it was made of. */
export const kitOf = (hero: HeroId, tools: readonly { id: ToolId; lv: number; evo?: boolean }[], charms: Kit['charms']): Kit => ({ hero, charms, tools: tools.flatMap(t => [{ id: t.id, lv: t.lv, evo: !!t.evo }, ...(WEAPONS[t.id].from ?? []).map(id => ({ id, lv: 6, evo: true }))]) });
/** The parts of a kit, without the joined tools themselves, each once. */
const parts = (kit: Kit): WeaponId[] => WEAPON_IDS.filter(w => kit.tools.some(t => t.id === w));
export function meets(n: Need, kit: Kit): boolean {
  switch (n.k) {
    case 'tool': return kit.tools.some(t => t.id === n.id && t.lv >= n.lv);
    case 'evolved': return kit.tools.some(t => t.id === n.id && t.evo);
    case 'charm': return (kit.charms[n.id] ?? 0) >= n.lv;
    case 'element': return kit.tools.some(t => WEAPONS[t.id].el === n.id);
    case 'same': return parts(kit).filter(w => WEAPONS[w].el === n.id).length >= n.n;
    case 'colours': return new Set(parts(kit).map(w => WEAPONS[w].el)).size >= n.n;
    case 'hero': return kit.hero === n.id;
  }
}
/** The ids a kit could possibly complete. There are thousands of combinations and only a few dozen of these, so nothing has to look through them all. */
function within(kit: Kit): string[] {
  const tools = parts(kit), charms = CHARM_IDS.filter(c => kit.charms[c]), els = ORDER.filter(e => kit.tools.some(t => WEAPONS[t.id].el === e)), l = ['c:4', 'c:5', `s:${kit.hero}`];
  tools.forEach((a, i) => { for (const c of charms) l.push(`f:${a}.${c}`, `u:${a}.${c}`); tools.slice(i + 1).forEach((b, j) => { l.push(`b:${a}.${b}`, `l:${a}.${b}`); for (const c of tools.slice(i + j + 2)) l.push(`t:${a}.${b}.${c}`); }); });
  charms.forEach((a, i) => { for (const b of charms.slice(i + 1)) l.push(`p:${a}.${b}`); });
  els.forEach((a, i) => { l.push(`g:${kit.hero}.${a}`, `k:${a}.2`, `k:${a}.3`, `k:${a}.4`); els.slice(i + 1).forEach((b, j) => { for (const c of els.slice(i + j + 2)) l.push(`e:${a}.${b}.${c}`); }); });
  for (const t of kit.tools) if (WEAPONS[t.id].from) l.push(`x:${t.id}`);
  return l;
}
/** Every combination that works for a kit. A legendary pair replaces the bond of the same two tools, and a larger set of kindred tools the smaller one. */
export function activeCombos(kit: Kit): Combo[] {
  const on = within(kit).map(id => COMBO.get(id)).filter((c): c is Combo => !!c && c.needs.every(n => meets(n, kit))).sort((a, b) => PLACE.get(a)! - PLACE.get(b)!), ids = new Set(on.map(c => c.id));
  return on.filter(c => !(c.tier === 'bond' && ids.has('l' + c.id.slice(1))) && !(c.tier === 'kin' && ids.has(c.id.slice(0, -1) + (Number(c.id.slice(-1)) + 1))));
}
/** The combined modifications for each tool. */
export function comboMods(on: readonly Combo[]): Partial<Record<ToolId, Mods>> {
  const out: Partial<Record<ToolId, Mods>> = {};
  for (const c of on) for (const w of c.effect.to) { const o = (out[w] ??= {}); for (const k of MOD_IDS) { const v = c.effect.m[k]; if (v) o[k] = (o[k] ?? 0) + v; } }
  return out;
}
export const needText = (n: Need): string => {
  switch (n.k) {
    case 'tool': return `${WEAPONS[n.id].name} ${n.lv}`;
    case 'evolved': return WEAPONS[n.id].evo.name;
    case 'charm': return `${PASSIVES[n.id].name} ${n.lv}`;
    case 'element': return `a ${ELEMENTS[n.id].name.toLowerCase()} tool`;
    case 'same': return `${n.n} ${ELEMENTS[n.id].name.toLowerCase()} tools`;
    case 'colours': return `tools of ${n.n} elements`;
    case 'hero': return HERO_NAME[n.id];
  }
};
