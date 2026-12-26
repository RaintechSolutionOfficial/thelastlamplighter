/** Every creature: numbers, class, how far it notices and reaches, what hurts it, and what the book says. The minds are in engine/16-creatures.js. */
import type { BossId, Element, FoeId, MapId } from '../types/index.ts';

export type FoeClass = 'melee' | 'fast' | 'ranged' | 'tank' | 'flying' | 'explosive' | 'summoner' | 'miniboss' | 'boss';
export interface Foe {
  readonly name: string; readonly cls: FoeClass; readonly hp: number; readonly spd: number; readonly dmg: number; readonly r: number; readonly xp: number;
  /** How easily it is pushed: 1 is light, 0 cannot be moved. */
  readonly heavy?: number;
  /** Notices the player from here, and starts its own way of moving. */
  readonly see: number;
  /** Starts its attack from here. */
  readonly reach: number;
  readonly shoot?: number; readonly lunge?: number; readonly fuse?: number; readonly boss?: 1; readonly mini?: 1;
  /** The last boss of the last place: he comes once, and never in an endless night. */
  readonly final?: 1;
  /** Flies over everything. */
  readonly wings?: 1;
  readonly weak?: Element; readonly safe?: Element;
  readonly note: string;
}
export const FOES: Readonly<Record<FoeId, Foe>> = {
  moth: { name: 'Marsh moth', cls: 'flying', hp: 9, spd: 66, dmg: 6, r: 12, xp: 1, see: 380, reach: 120, wings: 1, weak: 'fire', note: 'Flutters from side to side, then swoops.' },
  mud: { name: 'Mudling', cls: 'melee', hp: 20, spd: 44, dmg: 9, r: 14, xp: 1, see: 420, reach: 40, weak: 'storm', safe: 'frost', note: 'Heaves itself along in lurches.' },
  bat: { name: 'Reed bat', cls: 'fast', hp: 8, spd: 165, dmg: 7, r: 11, xp: 1, see: 900, reach: 60, wings: 1, weak: 'light', note: 'Comes in flocks and bends its flight towards you.' },
  hollow: { name: 'Hollow', cls: 'melee', hp: 34, spd: 64, dmg: 10, r: 14, xp: 2, see: 330, reach: 110, weak: 'light', safe: 'shadow', note: 'Hollows spread out and surround you before they close in.' },
  beetle: { name: 'Door beetle', cls: 'tank', hp: 95, spd: 42, dmg: 15, r: 19, xp: 5, heavy: .25, see: 420, reach: 230, weak: 'frost', safe: 'steel', note: 'Lowers its head, then charges in a straight line.' },
  toad: { name: 'Court toad', cls: 'ranged', hp: 46, spd: 52, dmg: 9, r: 16, xp: 3, shoot: 2.8, see: 420, reach: 250, weak: 'frost', safe: 'venom', note: 'Keeps its distance, steps sideways and spits.' },
  rat: { name: 'Gutter rat', cls: 'fast', hp: 13, spd: 112, dmg: 6, r: 11, xp: 1, see: 460, reach: 80, weak: 'venom', note: 'Hunts in packs and comes round the sides. Scatters when it is hurt.' },
  stump: { name: 'Walking stump', cls: 'tank', hp: 120, spd: 34, dmg: 14, r: 17, xp: 5, heavy: .2, see: 400, reach: 92, weak: 'fire', safe: 'venom', note: 'Slow, but it pounds the ground with its roots.' },
  hound: { name: 'Ice hound', cls: 'fast', hp: 42, spd: 84, dmg: 11, r: 15, xp: 3, lunge: 1, see: 460, reach: 240, weak: 'fire', safe: 'frost', note: 'Circles you, steps out of the way of shots, then leaps.' },
  candle: { name: 'Corpse candle', cls: 'explosive', hp: 30, spd: 70, dmg: 20, r: 12, xp: 3, fuse: 1, see: 260, reach: 58, weak: 'frost', safe: 'fire', note: 'Runs at you and bursts.' },
  singer: { name: 'Marsh singer', cls: 'summoner', hp: 62, spd: 50, dmg: 8, r: 15, xp: 6, see: 520, reach: 420, weak: 'steel', note: 'Stays at the back and sings more creatures out of the ground.' },
  mourner: { name: 'Mourner', cls: 'melee', hp: 58, spd: 52, dmg: 11, r: 15, xp: 4, see: 380, reach: 150, wings: 1, weak: 'light', safe: 'frost', note: 'Walks through walls. Hard to hurt from far off, and her wail slows you.' },
  shade: { name: 'Shade', cls: 'fast', hp: 40, spd: 92, dmg: 12, r: 13, xp: 4, see: 460, reach: 380, wings: 1, weak: 'light', safe: 'shadow', note: 'Slips aside from shots, vanishes, and steps out behind you.' },
  orrery: { name: 'Loose orrery', cls: 'ranged', hp: 70, spd: 70, dmg: 11, r: 15, xp: 5, shoot: 2.4, see: 480, reach: 330, wings: 1, weak: 'storm', safe: 'light', note: 'Circles overhead and throws its little planets.' },
  widow: { name: 'The Lantern Widow', cls: 'miniboss', hp: 900, spd: 76, dmg: 14, r: 30, xp: 26, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'fire', note: 'A spider that eats light. Her webs hold your boots.' },
  crier: { name: 'The Last Crier', cls: 'miniboss', hp: 950, spd: 58, dmg: 14, r: 28, xp: 26, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'steel', note: 'He still calls the hour in Tallowmere. The rats come when he rings.' },
  stag: { name: 'The Candle Stag', cls: 'miniboss', hp: 1050, spd: 80, dmg: 17, r: 30, xp: 26, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'fire', note: 'Somebody put candles on its antlers, long ago, and it has never forgiven them.' },
  digger: { name: 'The Gravedigger', cls: 'miniboss', hp: 1100, spd: 62, dmg: 16, r: 28, xp: 28, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'light', note: 'He goes down and comes up again under your feet.' },
  bear: { name: 'The Rime Bear', cls: 'miniboss', hp: 1300, spd: 66, dmg: 18, r: 32, xp: 28, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'fire', safe: 'frost', note: 'Asleep under the mere until your boots woke it.' },
  abbot: { name: 'The Unlit Abbot', cls: 'miniboss', hp: 1200, spd: 54, dmg: 16, r: 28, xp: 28, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'light', safe: 'shadow', note: 'He blew out the abbey candles himself, one after another, and has been lighting other things since.' },
  sentry: { name: 'The Brass Sentry', cls: 'miniboss', hp: 1350, spd: 50, dmg: 17, r: 30, xp: 30, heavy: 0, mini: 1, see: 999, reach: 420, weak: 'shadow', safe: 'steel', note: 'Built to keep people out of the observatory. Nobody told it there are no people left.' },
  queen: { name: 'Mother Moth', cls: 'boss', hp: 1500, spd: 74, dmg: 16, r: 46, xp: 40, heavy: 0, boss: 1, see: 999, reach: 999, wings: 1, weak: 'fire', note: 'Every moth on the marsh came out of her sleeves.' },
  king: { name: 'The Toad King', cls: 'boss', hp: 5200, spd: 56, dmg: 17, r: 52, xp: 80, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'frost', safe: 'venom', note: 'He swallowed the causeway’s brightest lamp and has been rude about it ever since.' },
  warden: { name: 'The Cemetery Guardian', cls: 'boss', hp: 9000, spd: 52, dmg: 20, r: 50, xp: 110, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'storm', safe: 'steel', note: 'A stone angel set to keep the dead company. It decided the living were trespassing.' },
  astrarch: { name: 'The Last Astrarch', cls: 'boss', hp: 9500, spd: 60, dmg: 21, r: 46, xp: 130, heavy: 0, boss: 1, see: 999, reach: 999, wings: 1, weak: 'shadow', safe: 'light', note: 'The kings of Orrin counted the stars until they believed they owned them. This one still does.' },
  snuffer: { name: 'The Snuffer', cls: 'boss', hp: 20000, spd: 80, dmg: 28, r: 46, xp: 200, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'light', safe: 'shadow', note: 'He was a lamplighter once.' },
  chorister: { name: 'The Pale Chorister', cls: 'boss', hp: 5600, spd: 60, dmg: 17, r: 46, xp: 90, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'steel', safe: 'light', note: 'She was told to keep the choir singing until somebody came back.' },
  cinder: { name: 'The Cinder Wyrm', cls: 'boss', hp: 5800, spd: 68, dmg: 18, r: 48, xp: 90, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'frost', safe: 'fire', note: 'It slept in the abbey furnace. The furnace has been out for years.' },
  drowned: { name: 'The Drowned Knight', cls: 'boss', hp: 6200, spd: 54, dmg: 19, r: 46, xp: 96, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'storm', safe: 'steel', note: 'He still keeps the ford. Nobody told him the water got there first.' },
  harrower: { name: 'The Harrower', cls: 'boss', hp: 5200, spd: 74, dmg: 16, r: 44, xp: 88, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'fire', safe: 'shadow', note: 'A scarecrow the crows elected. He has been running the field ever since.' },
  gloam: { name: 'The Gloam', cls: 'boss', hp: 5400, spd: 64, dmg: 17, r: 46, xp: 90, heavy: 0, boss: 1, see: 999, reach: 999, weak: 'light', safe: 'shadow', note: 'What the marsh forgives itself for. It has no shape you could name.' },
  unlit: { name: 'The Unlit King', cls: 'boss', hp: 24000, spd: 84, dmg: 30, r: 58, xp: 400, heavy: 0, boss: 1, final: 1, see: 999, reach: 999, wings: 1, weak: 'light', safe: 'shadow', note: 'He told the first lamp to go out, and it did. Everything dark since then is his.' },
  cinderimp: { name: 'Cinder imp', cls: 'flying', hp: 16, spd: 118, dmg: 9, r: 11, xp: 2, see: 540, reach: 95, wings: 1, weak: 'frost', note: 'A moth that caught the forge fire and liked it.' },
  mirefrog: { name: 'Mire frog', cls: 'ranged', hp: 55, spd: 48, dmg: 10, r: 16, xp: 4, see: 460, reach: 260, shoot: 3, weak: 'storm', safe: 'venom', note: 'Spits pond water that burns going down.' },
  rimebat: { name: 'Rime bat', cls: 'flying', hp: 11, spd: 172, dmg: 7, r: 11, xp: 1, see: 950, reach: 60, wings: 1, weak: 'fire', note: 'Sleeps hanging from the underside of the ice.' },
  ashfang: { name: 'Ashfang', cls: 'fast', hp: 18, spd: 124, dmg: 8, r: 11, xp: 2, see: 480, reach: 80, weak: 'light', note: 'A rat the ash changed. It hunts by the smell of lamps.' },
  thornling: { name: 'Thornling', cls: 'tank', hp: 150, spd: 36, dmg: 14, r: 20, xp: 6, heavy: .2, see: 430, reach: 95, weak: 'fire', safe: 'frost', note: 'A stump that never got to be a tree. It resents the size of things.' },
  duskbat: { name: 'Duskbat', cls: 'flying', hp: 14, spd: 152, dmg: 9, r: 12, xp: 2, see: 900, reach: 70, wings: 1, weak: 'light', note: 'Comes out at the hour the lamps are lit, to watch.' },
  reedling: { name: 'Reedling', cls: 'melee', hp: 26, spd: 50, dmg: 10, r: 14, xp: 2, see: 440, reach: 45, weak: 'storm', safe: 'frost', note: 'A mudling that grew up in the reeds and learned patience.' },
  frostling: { name: 'Frostling', cls: 'melee', hp: 30, spd: 46, dmg: 11, r: 15, xp: 2, see: 430, reach: 45, weak: 'fire', safe: 'frost', note: 'A mudling the mere froze mid-lurch. It kept the lurch.' },
  sparkimp: { name: 'Spark imp', cls: 'explosive', hp: 34, spd: 84, dmg: 21, r: 12, xp: 3, fuse: 1, see: 280, reach: 60, weak: 'frost', safe: 'fire', note: 'A candle that learned to run. Do not let it get close.' },
  graveimp: { name: 'Grave imp', cls: 'melee', hp: 44, spd: 62, dmg: 11, r: 14, xp: 4, see: 420, reach: 60, wings: 1, weak: 'light', safe: 'shadow', note: 'A hollow that stayed small on purpose. It likes the quiet graves.' },
  brambletoad: { name: 'Bramble toad', cls: 'ranged', hp: 72, spd: 46, dmg: 11, r: 17, xp: 6, see: 470, reach: 280, shoot: 3, weak: 'frost', safe: 'venom', note: 'A toad that ate a bramble bush and kept both tempers.' },
  frostspitter: { name: 'Frostspitter', cls: 'ranged', hp: 62, spd: 50, dmg: 11, r: 16, xp: 5, see: 470, reach: 270, shoot: 2.8, weak: 'fire', safe: 'frost', note: 'Spits snow that arrives already frozen.' },
  starspitter: { name: 'Starspitter', cls: 'ranged', hp: 78, spd: 68, dmg: 12, r: 15, xp: 7, see: 540, reach: 340, shoot: 2.2, wings: 1, weak: 'shadow', safe: 'light', note: 'Throws little planets. It is worse at catching than throwing.' },
  ashspitter: { name: 'Ashspitter', cls: 'ranged', hp: 44, spd: 66, dmg: 12, r: 13, xp: 4, see: 430, reach: 240, shoot: 2.6, weak: 'frost', safe: 'fire', note: 'Spits cinders from the abbey fire it will not leave.' },
  gloomspitter: { name: 'Gloomspitter', cls: 'ranged', hp: 58, spd: 82, dmg: 12, r: 14, xp: 6, see: 520, reach: 360, shoot: 3.4, wings: 1, weak: 'light', safe: 'shadow', note: 'The dark, spitting. It is usually aiming at the light.' },
  skarcher: { name: 'Skeleton archer', cls: 'ranged', hp: 48, spd: 58, dmg: 11, r: 14, xp: 4, see: 520, reach: 320, shoot: 2.6, weak: 'fire', safe: 'frost', note: 'It has no eyes and does not miss. The bow remembers.' },
  mage: { name: 'Bog mage', cls: 'ranged', hp: 56, spd: 46, dmg: 14, r: 15, xp: 6, see: 560, reach: 360, shoot: 3.2, weak: 'steel', safe: 'storm', note: 'A hollow that learned to read the old signs. It kept the worst ones.' },
  wyvern: { name: 'Wyvern', cls: 'flying', hp: 110, spd: 96, dmg: 16, r: 20, xp: 8, heavy: .5, see: 700, reach: 140, lunge: 1, wings: 1, weak: 'frost', safe: 'fire', note: 'Bigger than a moth, meaner than a bat, and very proud of both.' },
  zombie: { name: 'Zombie', cls: 'melee', hp: 90, spd: 34, dmg: 13, r: 16, xp: 4, heavy: .35, see: 360, reach: 50, weak: 'fire', safe: 'venom', note: 'It has forgotten being dead. It has not forgotten hungry.' },
  goblin: { name: 'Goblin', cls: 'fast', hp: 24, spd: 132, dmg: 8, r: 12, xp: 2, see: 520, reach: 90, weak: 'light', note: 'Comes in a pack, steals your nerve, and runs off laughing.' },
  troll: { name: 'Troll', cls: 'tank', hp: 220, spd: 38, dmg: 20, r: 24, xp: 10, heavy: .15, see: 460, reach: 110, weak: 'fire', safe: 'frost', note: 'Slow, enormous, and cross about the bridge question.' },
};
export const FOE_IDS = Object.keys(FOES) as FoeId[];
export const CLASS_NAME: Readonly<Record<FoeClass, string>> = { melee: 'Fighter', fast: 'Quick', ranged: 'Shooter', tank: 'Heavy', flying: 'Flyer', explosive: 'Exploder', summoner: 'Summoner', miniboss: 'Mini-boss', boss: 'Boss' };

/** What large ones can be. One of these is picked for every elite. */
export type Trait = 'swift' | 'stony' | 'teeming' | 'spiteful' | 'mending';
export const TRAITS: Readonly<Record<Trait, { name: string; note: string }>> = {
  swift: { name: 'Swift', note: 'Half as fast again' }, stony: { name: 'Stony', note: 'Takes a third less damage' }, teeming: { name: 'Teeming', note: 'Breaks into small ones' },
  spiteful: { name: 'Spiteful', note: 'Spits in a ring when it falls' }, mending: { name: 'Mending', note: 'Heals the creatures around it' },
};

export type Move = 'ring' | 'spiral' | 'fan' | 'brood' | 'charge' | 'leap' | 'slam' | 'marks' | 'lanes' | 'cross' | 'web' | 'burrow' | 'blink' | 'pull' | 'toll' | 'graves' | 'dark' | 'swarm' | 'tongue' | 'stones' | 'orbit' | 'vortex' | 'dust' | 'croak' | 'nova' | 'chorus' | 'blaze' | 'tide' | 'muster' | 'bog' | 'barrage'
  | 'reap' | 'eye' | 'spines' | 'grid' | 'crown' | 'dive' | 'gust' | 'gaze' | 'starfall' | 'doom'; // the Unlit King's own: engine/combat/16f-king.js
/** What each boss does in each phase. A phase starts at two thirds and at one third of its health. */
export const MOVES: Readonly<Record<BossId, readonly (readonly Move[])[]>> = {
  queen: [['ring', 'brood', 'dust'], ['ring', 'charge', 'fan', 'brood', 'dust'], ['spiral', 'charge', 'swarm', 'brood', 'dust']],
  king: [['leap', 'croak'], ['leap', 'fan', 'brood', 'tongue', 'croak'], ['leap', 'marks', 'brood', 'tongue', 'croak']],
  warden: [['toll', 'slam', 'brood'], ['toll', 'lanes', 'graves', 'brood'], ['graves', 'lanes', 'toll', 'slam', 'brood', 'stones']],
  astrarch: [['marks', 'fan', 'blink'], ['cross', 'marks', 'blink', 'fan', 'orbit'], ['blink', 'lanes', 'cross', 'pull', 'marks', 'orbit', 'barrage']],
  snuffer: [['spiral', 'charge', 'dark'], ['spiral', 'charge', 'dark', 'marks'], ['blink', 'spiral', 'charge', 'pull', 'dark', 'vortex', 'barrage']],
  chorister: [['toll', 'nova'], ['nova', 'toll', 'brood'], ['nova', 'lanes', 'chorus', 'toll']],
  cinder: [['fan', 'blaze'], ['blaze', 'fan', 'marks'], ['blaze', 'spiral', 'marks', 'fan']],
  drowned: [['charge', 'tide'], ['slam', 'tide', 'lanes'], ['tide', 'stones', 'slam', 'charge']],
  harrower: [['muster', 'fan'], ['muster', 'marks', 'charge'], ['muster', 'spiral', 'blink', 'marks']],
  gloam: [['bog', 'fan'], ['bog', 'lanes', 'marks'], ['bog', 'spiral', 'lanes', 'bog']],
  unlit: [['reap', 'eye', 'spines', 'dive'], ['gust', 'reap', 'grid', 'crown', 'dive', 'eye'], ['gaze', 'starfall', 'doom', 'dive', 'grid', 'crown', 'spines', 'reap']],
};
export const MINI_MOVES: Readonly<Partial<Record<FoeId, readonly Move[]>>> = { widow: ['web', 'leap', 'fan', 'ring'], crier: ['toll', 'brood', 'marks'], stag: ['charge', 'marks', 'charge', 'slam'], digger: ['burrow', 'brood', 'burrow', 'graves'], bear: ['charge', 'slam', 'fan', 'marks'], abbot: ['marks', 'fan', 'brood', 'lanes'], sentry: ['cross', 'fan', 'lanes', 'blink'] };
export const MINI_AT: Readonly<Record<MapId, FoeId>> = { marsh: 'widow', town: 'crier', wood: 'stag', yard: 'digger', ice: 'bear', shore: 'abbot', vault: 'sentry', cinder: 'bear', glass: 'sentry', throne: 'abbot' };
/** What a boss says when it changes. */
export const RAGE: Readonly<Record<BossId, readonly [string, string]>> = {
  queen: ['You are standing on my children.', 'Then burn, little lamp. I will burn with you.'],
  king: ['Hrrm. You are still here.', 'Enough. I will swallow you, and the lantern, and the road.'],
  warden: ['The gates are shut. Lie down.', 'I have kept this ground four hundred years. You will not walk across it.'],
  astrarch: ['You are not on the chart.', 'I named that star. I can put it out.'],
  snuffer: ['Do you know what a lamp costs?', 'I lit the first of them. Let me finish.'],
  chorister: ['You are singing out of tune.', 'Then I will sing alone.'],
  cinder: ['The fire is dying, is it?', 'Then let it all burn with me.'],
  drowned: ['The ford is closed.', 'Then I will bring the river to you.'],
  harrower: ['The crows answer to me.', 'Pluck out the lantern and be done.'],
  gloam: ['I am the dark between the reeds.', 'Then stay in the dark.'],
  unlit: ['You carry it so carefully. As if it were yours.', 'I was here before the first lamp. I will be here after the last.'],
};
