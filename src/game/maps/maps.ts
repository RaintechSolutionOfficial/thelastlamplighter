/** What there is to do in each place: how it opens, what is asked of you, what is hidden there, and who answers the circle. The land itself is in engine/08-places.js. */
import type { BossId, Goal, MapId } from '../types/index.ts';

/** Small lasting gifts: the same names as a Mott's gift. */
export interface Boost { might?: number; cdr?: number; area?: number; spd?: number; armor?: number; regen?: number; learn?: number; hp?: number; mag?: number; greed?: number; crit?: number; critDamage?: number; element?: number; leech?: number; luck?: number }
export interface Relic { readonly id: string; readonly name: string; readonly map: MapId; readonly how: 'secret' | 'ritual' | 'chest'; readonly icon: string; readonly gift: Boost; readonly text: string; readonly lore: string }
export const RELICS: readonly Relic[] = [
  { id: 'firstwick', name: 'The first wick', map: 'marsh', how: 'secret', icon: 'wick', gift: { might: .05 }, text: '+5% damage', lore: 'Plaited from the hair of whoever lit the first lamp. It has never burned down. Nobody has ever asked it to.' },
  { id: 'kingslamp', name: 'The king’s lamp', map: 'marsh', how: 'ritual', icon: 'glow', gift: { area: .06 }, text: '+6% area', lore: 'Swallowed on the night of the flood, still lit. The Toad King says it tasted of Tuesday.' },
  { id: 'minute', name: 'A minute from the town clock', map: 'town', how: 'secret', icon: 'hand', gift: { cdr: .04 }, text: 'Tools work 4% faster', lore: 'It fell out of the clock when the bell stopped. Whoever carries it is always slightly early.' },
  { id: 'mothsilk', name: 'Moth silk', map: 'town', how: 'ritual', icon: 'lure', gift: { spd: .05 }, text: '+5% speed', lore: 'Mother Moth spins one thread a year. This is a scarf, so she must have liked somebody once.' },
  { id: 'acorn', name: 'The heartwood acorn', map: 'wood', how: 'secret', icon: 'salve', gift: { regen: .35 }, text: 'Heals .35 health a second', lore: 'The first oak dropped it to see what would happen. It is still waiting to find out.' },
  { id: 'briar', name: 'The briar crown', map: 'wood', how: 'ritual', icon: 'whet', gift: { critDamage: .3 }, text: 'Critical hits do 30% more', lore: 'Worn inwards. The Briar King considered it good for his posture.' },
  { id: 'shears', name: 'The gardener’s shears', map: 'yard', how: 'secret', icon: 'moon', gift: { crit: .04 }, text: '+4% critical chance', lore: 'She kept the graves tidy for sixty years, and then kept them tidy from the other side.' },
  { id: 'feather', name: 'A stone feather', map: 'yard', how: 'ritual', icon: 'coat', gift: { armor: 1.5 }, text: '1.5 less damage from every hit', lore: 'Too heavy to fly with. The Guardian managed for four hundred years by never trying.' },
  { id: 'cap', name: 'The keeper’s cap', map: 'ice', how: 'secret', icon: 'heart', gift: { hp: 20 }, text: '+20 health', lore: 'The lighthouse keeper left it on the hook. The hook is still warm.' },
  { id: 'wing', name: 'A winter wing', map: 'ice', how: 'ritual', icon: 'thorn', gift: { element: .1 }, text: '+10% elemental damage', lore: 'Held up to a lamp, it shows you the snow from every year at once.' },
  { id: 'candle', name: 'The last abbey candle', map: 'shore', how: 'secret', icon: 'ember', gift: { learn: .08 }, text: 'Learn 8% faster', lore: 'The Abbot blew out ninety-nine. A novice stood in front of this one and would not move.' },
  { id: 'snuffcap', name: 'The Snuffer’s cap', map: 'shore', how: 'ritual', icon: 'snuff', gift: { luck: .25 }, text: 'Better prizes', lore: 'The brass is worn thin on one side, where a thumb has rested for a very long time.' },
  { id: 'lens', name: 'The lens of Orrin', map: 'vault', how: 'secret', icon: 'lens', gift: { area: .06 }, text: '+6% area', lore: 'The astrarchs looked through it and saw that every star had a name already. They did not write that down.' },
  { id: 'star', name: 'A caught star', map: 'vault', how: 'ritual', icon: 'ring', gift: { might: .08 }, text: '+8% damage', lore: 'The first flame was not made. It was caught. This is what it looked like before anybody taught it to be useful.' },
  { id: 'kilnheart', name: 'The kiln-heart', map: 'cinder', how: 'secret', icon: 'ember', gift: { might: .06 }, text: '+6% damage', lore: 'A coal from the kiln under the fen. It has been deciding to go out for forty years.' },
  { id: 'ashenlace', name: 'Ashen lace', map: 'cinder', how: 'ritual', icon: 'wick', gift: { element: .08, luck: .15 }, text: '+8% elemental damage, better prizes', lore: 'Borrowed from the fire that took the village. It has not finished taking it.' },
  { id: 'mirrorheart', name: 'A mirror heart', map: 'glass', how: 'secret', icon: 'lens', gift: { spd: .05, learn: .04 }, text: '+5% speed, learn 4% faster', lore: 'It shows you arriving a moment before you do. That has saved its owner twice.' },
  { id: 'starchain', name: 'The starchain', map: 'glass', how: 'ritual', icon: 'ring', gift: { critDamage: .35 }, text: 'Critical hits do 35% more', lore: 'Links of a chain the astrarchs used to keep the sky in its place. One end is still holding something.' },
  { id: 'thronekey', name: 'The throne key', map: 'throne', how: 'secret', icon: 'heart', gift: { hp: 25, armor: 1 }, text: '+25 health, and 1 less damage from every hit', lore: 'It opens the vestry under the water. The throne is behind the throne. Do not sit in either.' },
  { id: 'drownedcrown', name: 'The drowned crown', map: 'throne', how: 'ritual', icon: 'snuff', gift: { might: .1 }, text: '+10% damage', lore: 'Worn by every lamplighter who tried to rule the dark. The dark collects them.' },
  { id: 'papercrown', name: 'A paper crown', map: 'marsh', how: 'chest', icon: 'coin', gift: { greed: .25 }, text: '+25% coins', lore: 'From the last midsummer supper. Somebody folded it flat and kept it in a box, in case there was another one.' },
  { id: 'thimble', name: 'The seamstress’s thimble', map: 'marsh', how: 'chest', icon: 'coat', gift: { armor: 1, hp: 10 }, text: '+10 health, and 1 less damage from every hit', lore: 'Forty coats, one size, all sewn by the same person. She knew that they fitted nobody. She made them warm instead.' },
  { id: 'whistle', name: 'A tin whistle', map: 'marsh', how: 'chest', icon: 'lure', gift: { mag: .4, learn: .04 }, text: 'Sparks come from 40% further, and you learn 4% faster', lore: 'It has one note left. Everything within hearing agrees that it is the right one.' },
];
export const RELIC: ReadonlyMap<string, Relic> = new Map(RELICS.map(r => [r.id, r]));

/** What counts towards an objective: something the night has counted since the objective was given. */
export interface Task { readonly id: string; readonly text: string; readonly count: string; readonly goal: number }
export interface MapInfo {
  readonly open: readonly Goal[];
  /** Given one after another. The last one leaves a golden chest. */
  readonly tasks: readonly [Task, Task, Task];
  readonly secret: { readonly id: string; readonly name: string; readonly hint: string; readonly found: string };
  /** Who comes when the circle is fed. */
  readonly ritual: BossId;
  readonly trouble: { readonly id: 'wisps' | 'cart' | 'boughs' | 'hands' | 'cracks' | 'stars' | 'gas' | 'ashfall' | 'tide' | 'shatter'; readonly text: string };
  readonly reward: string;
}
const g = (stat: string, goal: number, text: string): Goal => ({ stat, goal, text });
const t = (id: string, text: string, count: string, goal: number): Task => ({ id, text, count, goal });
export const MAPS: Readonly<Record<MapId, MapInfo>> = {
  marsh: {
    open: [], ritual: 'king', trouble: { id: 'wisps', text: 'Wisps drift in from the ponds' }, reward: 'The king’s lamp, and the first wick',
    tasks: [t('m1', 'Light 3 street lamps', 'lamp', 3), t('m2', 'Put down 120 marsh moths', 'kill:moth', 120), t('m3', 'Kneel at a wayside shrine', 'shrine', 1)],
    secret: { id: 'cellar', name: 'The lamplighters’ cellar', hint: 'One of the huts by the road has a light under its floor.', found: 'Under the hut there are stairs, and forty hooks for forty lanterns.' },
  },
  town: {
    open: [g('best.marsh', 600, 'Last 10:00 on the causeway')], ritual: 'queen', trouble: { id: 'cart', text: 'A cart has lost its brake' }, reward: 'Moth silk, and a minute from the clock',
    tasks: [t('t1', 'Break open 15 barrels and crates', 'barrel', 15), t('t2', 'Put down 200 gutter rats', 'kill:rat', 200), t('t3', 'Defeat a mini-boss', 'miniboss', 1)],
    secret: { id: 'clock', name: 'Inside the town clock', hint: 'The clock has stopped, but something in the tower still ticks.', found: 'Behind the clock face somebody has been living on tea and minutes.' },
  },
  wood: {
    open: [g('best.town', 600, 'Last 10:00 in Tallowmere')], ritual: 'king', trouble: { id: 'boughs', text: 'The old boughs are giving way' }, reward: 'The briar crown, and the heartwood acorn',
    tasks: [t('w1', 'Put down 12 walking stumps', 'kill:stump', 12), t('w2', 'Gather 15 pieces of lamp glass', 'salvage', 15), t('w3', 'Put down 3 elite creatures', 'elite', 3)],
    secret: { id: 'hollowoak', name: 'The hollow oak', hint: 'One of the old oaks hums when you lean on it.', found: 'Inside the oak the rings go round and round, and in the middle there is a room.' },
  },
  yard: {
    open: [g('best.shore', 600, 'Last 10:00 on the far shore')], ritual: 'warden', trouble: { id: 'hands', text: 'The ground is reaching for you' }, reward: 'A stone feather, and the gardener’s shears',
    tasks: [t('y1', 'Put down 150 hollows', 'kill:hollow', 150), t('y2', 'Light 4 street lamps', 'lamp', 4), t('y3', 'Put down 25 mourners', 'kill:mourner', 25)],
    secret: { id: 'garden', name: 'The garden behind the crypt', hint: 'Behind one of the crypts something is still in flower.', found: 'It is summer in here. Somebody has been watering.' },
  },
  ice: {
    open: [g('best.wood', 600, 'Last 10:00 in the drowned wood')], ritual: 'queen', trouble: { id: 'cracks', text: 'The ice is cracking' }, reward: 'A winter wing, and the keeper’s cap',
    tasks: [t('i1', 'Put down 30 ice hounds', 'kill:hound', 30), t('i2', 'Kneel at 2 wayside shrines', 'shrine', 2), t('i3', 'Defeat a mini-boss', 'miniboss', 1)],
    secret: { id: 'wreck', name: 'The hold of the wreck', hint: 'One of the boats in the ice has smoke coming out of it.', found: 'The hold is dry, and laid for supper. The plates are warm.' },
  },
  shore: {
    open: [g('best.ice', 600, 'Last 10:00 on the frozen mere')], ritual: 'snuffer', trouble: { id: 'gas', text: 'The gas is rising' }, reward: 'The Snuffer’s cap, and the last abbey candle',
    tasks: [t('s1', 'Put down 40 corpse candles', 'kill:candle', 40), t('s2', 'Light 4 street lamps', 'lamp', 4), t('s3', 'Put down 4 elite creatures', 'elite', 4)],
    secret: { id: 'belfry', name: 'The belfry', hint: 'In the ruined abbey one arch still has a door in it.', found: 'The bell is here. It was never lost. It was hidden.' },
  },
  vault: {
    open: [g('best.yard', 900, 'Last 15:00 in the forgotten cemetery')], ritual: 'astrarch', trouble: { id: 'stars', text: 'The stars are coming loose' }, reward: 'A caught star, and the lens of Orrin',
    tasks: [t('v1', 'Put down 25 loose orreries', 'kill:orrery', 25), t('v2', 'Gather 20 pieces of lamp glass', 'salvage', 20), t('v3', 'Put down 60 shades', 'kill:shade', 60)],
    secret: { id: 'dome', name: 'Under the dome', hint: 'One of the telescopes is pointing down.', found: 'The dome is below the water, and the stars on it are moving.' },
  },
  cinder: {
    open: [g('won.vault', 1, 'Win a night at the drowned observatory'), g('best.vault', 900, 'Last 15:00 in the drowned observatory'), g('secrets', 7, 'Find all seven hidden places')], ritual: 'cinder', trouble: { id: 'ashfall', text: 'Ash is falling, and it catches fire' }, reward: 'Ashen lace, and the kiln-heart',
    tasks: [t('c1', 'Put down 40 cinder imps', 'kill:cinderimp', 40), t('c2', 'Light 4 street lamps', 'lamp', 4), t('c3', 'Put down 3 elite creatures', 'elite', 3)],
    secret: { id: 'kiln', name: 'The kiln under the ash', hint: 'Behind a burnt hut the ground is warm, and hollow-sounding.', found: 'Under the fen a kiln is still lit, banked down with forty years of coals.' },
  },
  glass: {
    open: [g('won.cinder', 1, 'Win a night in the Cinder Fen'), g('best.cinder', 900, 'Last 15:00 in the Cinder Fen'), g('boss.astrarch.vault', 1, 'Defeat the Last Astrarch at the observatory'), g('unhurt', 480, 'Go 8:00 without being hit')], ritual: 'astrarch', trouble: { id: 'shatter', text: 'The glass is shattering' }, reward: 'The starchain, and a mirror heart',
    tasks: [t('g1', 'Put down 40 loose orreries', 'kill:orrery', 40), t('g2', 'Gather 25 pieces of lamp glass', 'salvage', 25), t('g3', 'Defeat 2 mini-bosses', 'miniboss', 2)],
    secret: { id: 'lensbed', name: 'The lens bed', hint: 'One armillary in the wastes is polished by hands that are not yours.', found: 'Under the glass lies a bed of lenses, and every one of them shows a different year.' },
  },
  throne: {
    open: [g('won.glass', 1, 'Win a night in the Glass Wastes'), g('best.cinder', 900, 'Last 15:00 in the Cinder Fen'), g('best.glass', 900, 'Last 15:00 in the Glass Wastes'), g('secrets', 9, 'Find nine hidden places')], ritual: 'snuffer', trouble: { id: 'tide', text: 'The tide surges in, and it brought company' }, reward: 'The drowned crown, and the throne key',
    tasks: [t('h1', 'Put down 5 elite creatures', 'elite', 5), t('h2', 'Put down 15 marsh singers', 'kill:singer', 15), t('h3', 'Light 5 street lamps', 'lamp', 5)],
    secret: { id: 'vestry', name: 'The drowned vestry', hint: 'Behind the abbey the water is warm, and the bells are muffled.', found: 'The vestry is dry. Forty lanterns hang here, lit, waiting for their bearers.' },
  },
};
/** Blessings a shrine can give, for a while. */
export const BLESSINGS = {
  flame: { name: 'The flame’s blessing', text: '+35% damage', secs: 40, icon: 'wick' }, hare: { name: 'The hare’s blessing', text: '+25% speed, tools work faster', secs: 40, icon: 'boots' },
  scales: { name: 'The miller’s blessing', text: 'Double coins and sparks', secs: 45, icon: 'coin' }, moss: { name: 'The moss blessing', text: 'Heals you now, and slowly after', secs: 40, icon: 'salve' },
  vigil: { name: 'The vigil’s blessing', text: 'Turns aside the next three hits', secs: 60, icon: 'coat' },
} as const;
export type BlessingId = keyof typeof BLESSINGS;
/** Things that happen by themselves, some nights. */
export const EVENTS = {
  moon: { name: 'The moon comes out', text: 'More creatures, and twice the sparks', secs: 25 }, lanterns: { name: 'Lost lanterns', text: 'Somebody’s small lights are drifting home', secs: 14 },
  flight: { name: 'A flight of moths', text: 'They are all going the same way', secs: 8 }, peddler: { name: 'A peddler on the road', text: '30 coins for something from the sack', secs: 40 },
  stray: { name: 'A loose spark', text: 'Catch it before it finds a new home', secs: 16 }, hush: { name: 'The hush', text: 'Your light shrinks, and every kill is worth double', secs: 15 },
} as const;
export type EventId = keyof typeof EVENTS;
/** Lamp glass needed to feed a circle. */
export const RITUAL_GLASS = 12;
