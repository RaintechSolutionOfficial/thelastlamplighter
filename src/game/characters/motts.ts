/**
 * Motts: a spark that did not go home, and moved into the nearest small thing instead. One of them can come along each night.
 * `look` is read by art/mottArt.ts; `gift` is added to the hero's numbers; `help` is what the Mott does by itself.
 */
import type { Goal, Rarity } from '../types/index.ts';

export type Body = 'stone' | 'blob' | 'ghost' | 'cap' | 'flower' | 'clock' | 'pot' | 'boot' | 'candle' | 'jar' | 'owl' | 'snail' | 'bell' | 'book' | 'star' | 'acorn' | 'lamp' | 'gourd' | 'crab' | 'mask';
export interface Look { readonly body: Body; readonly col: string; readonly dark: string; readonly light: string; readonly extra?: string }
export interface Gift { might?: number; cdr?: number; area?: number; spd?: number; armor?: number; regen?: number; learn?: number; hp?: number; mag?: number; greed?: number; crit?: number; element?: number; leech?: number; luck?: number; charge?: number }
export type Help = 'gather' | 'mend' | 'spark' | 'bolt' | 'ward' | 'coin' | 'chill' | 'light' | 'bloom' | 'chime';
export interface Mott {
  readonly id: string; readonly name: string; readonly speciality: string; readonly rarity: Rarity; readonly look: Look;
  readonly gift: Gift; readonly giftText: string; readonly help: Help; readonly every: number; readonly helpText: string;
  readonly lore: string; readonly unlock: readonly Goal[];
}
const g = (stat: string, goal: number, text: string, hint?: string): Goal => hint ? { stat, goal, text, hint } : { stat, goal, text };
const L = (body: Body, col: string, dark: string, light: string, extra?: string): Look => extra ? { body, col, dark, light, extra } : { body, col, dark, light };
const HELP: Readonly<Record<Help, (s: number) => string>> = {
  gather: s => `Every ${s} seconds it calls in every spark nearby`, mend: s => `Heals you a little every ${s} seconds`, spark: s => `Spits an ember every ${s} seconds`, bolt: s => `Drops a small bolt every ${s} seconds`,
  ward: s => `Takes one hit for you every ${s} seconds`, coin: s => `Finds a coin every ${s} seconds`, chill: s => `Freezes a creature every ${s} seconds`, light: () => 'Your lantern reaches further', bloom: s => `Leaves a patch of poison every ${s} seconds`, chime: s => `Stuns everything close every ${s} seconds`,
};
const M = (id: string, name: string, speciality: string, rarity: Rarity, look: Look, gift: Gift, giftText: string, help: Help, every: number, lore: string, unlock: readonly Goal[]): Mott => ({ id, name, speciality, rarity, look, gift, giftText, help, every, helpText: HELP[help](every), lore, unlock });

export const MOTTS: readonly Mott[] = [
  M('wick', 'Wickle', 'Night light', 'common', L('candle', '#f6eeda', '#c9b795', '#fffaf0', '#ff8a3d'), { mag: .1 }, 'Sparks come from 10% further', 'spark', 3, 'The stub of the first candle you were trusted with. It has been following you since the pantry.', [g('lamps', 3, 'Light 3 street lamps')]),
  M('pebble', 'Pebble', 'Small and solid', 'common', L('stone', '#8f9aa6', '#5c6672', '#c4ced6'), { armor: 1 }, 'Take 1 less damage per hit', 'ward', 30, 'Fell off a church. Has decided to go up in the world again, slowly.', [g('best', 180, 'Last 3:00 in one night')]),
  M('puddle', 'Puddle', 'Keeps you going', 'common', L('blob', '#5fc4d4', '#2f7f96', '#c4f2f6'), { regen: .2 }, 'Heal 0.2 health a second', 'mend', 8, 'Marsh water that liked the look of you.', [g('kill.mud', 200, 'Put down 200 mudlings')]),
  M('morel', 'Morel', 'Damp and helpful', 'common', L('cap', '#e8604a', '#a33348', '#ffd8b0', '#fff6ea'), { hp: 10 }, '10 more health', 'bloom', 7, 'Knows every path in the wood, from underneath.', [g('best.wood', 60, 'Last 1:00 in the drowned wood')]),
  M('boot', 'Old Left', 'Good on its feet', 'common', L('boot', '#9a6b42', '#5f3c2a', '#d9a878'), { spd: .04 }, 'Move 4% faster', 'coin', 25, 'Bram lost it in the mud nine years ago. It walked back, and it is not saying where it has been.', [g('nights', 5, 'Go out on 5 nights')]),
  M('pot', 'Kettle', 'Always on the boil', 'common', L('pot', '#c98f35', '#85571f', '#ffd98a'), { regen: .15, hp: 5 }, '5 more health and a little healing', 'mend', 7, 'Posy says it was never this keen when it was only a kettle.', [g('lights', 15, 'Pick up 15 small lanterns')]),
  M('wisp', 'Hushling', 'Goes ahead of you', 'uncommon', L('ghost', '#e6ecdf', '#a9bdb8', '#ffffff'), { learn: .05 }, 'Learn 5% faster', 'light', 0, 'A very small hollow. It remembers one word, and the word is “supper”.', [g('kill.hollow', 300, 'Put down 300 hollows')]),
  M('acorn', 'Hundredth', 'Grows on you', 'uncommon', L('acorn', '#b98a5c', '#6b4a2e', '#e8c898', '#8fc46a'), { hp: 15 }, '15 more health', 'bloom', 6, 'The guild planted ninety-nine saplings. This one had other plans.', [g('best.wood', 300, 'Last 5:00 in the drowned wood')]),
  M('snail', 'Express', 'In no hurry', 'uncommon', L('snail', '#d9a06c', '#9a6040', '#ffe0b8', '#7fc4a8'), { greed: .15 }, '15% more coins', 'coin', 14, 'Delivers letters. The last one was posted before you were born.', [g('barrels', 80, 'Break 80 barrels, crates or urns')]),
  M('cog', 'Ticket', 'Wound up', 'uncommon', L('clock', '#d9a23f', '#8a6424', '#ffe9a8', '#5fd4c4'), { cdr: .04 }, 'Tools work 4% faster', 'chime', 11, 'A spare part from the town clock. Nobody has found where it goes. It has not mentioned it.', [g('best.town', 300, 'Last 5:00 in Tallowmere')]),
  M('snow', 'Flurry', 'Cold hands', 'uncommon', L('blob', '#d8f0fb', '#7fb4d8', '#ffffff', '#4a86ac'), { element: .06 }, '6% more elemental damage', 'chill', 5, 'Built by children on the mere, three winters ago. Still waiting for them to come and give it a nose.', [g('best.ice', 180, 'Last 3:00 on the frozen mere')]),
  M('jar', 'Tuesday', 'Do not shake', 'uncommon', L('jar', '#7fc4e8', '#3f7488', '#e6fbff', '#fff2a0'), { crit: .03 }, '3% more critical hits', 'bolt', 5, 'The one jar Odile told everybody not to open. It opened itself.', [g('combos', 25, 'Learn 25 combinations')]),
  M('crab', 'Tithe', 'Takes a cut', 'rare', L('crab', '#ef7a5a', '#a83d3d', '#ffc4a0'), { greed: .25 }, '25% more coins', 'coin', 10, 'Lives in the poor box of the abbey. Pays rent in buttons.', [g('best.shore', 180, 'Last 3:00 on the far shore')]),
  M('book', 'Overdue', 'Well read', 'rare', L('book', '#a8303d', '#661226', '#f6eeda', '#ffdf94'), { learn: .1 }, 'Learn 10% faster', 'gather', 16, 'Borrowed from the guild library in the year of the flood. The fine is now larger than the library.', [g('pages', 6, 'Find 6 pages of the marsh book')]),
  M('bell', 'Vesper', 'Rings true', 'rare', L('bell', '#c9a45c', '#8b6a38', '#ffeab0'), { area: .06 }, 'Everything reaches 6% further', 'chime', 8, 'Rang under the marsh for a hundred years. Dry land has not improved its timekeeping.', [g('shrines', 8, 'Pray at 8 shrines')]),
  M('owl', 'Whoever', 'Sees it coming', 'rare', L('owl', '#8a6a48', '#5c4430', '#e8d0a8', '#ffcf5c'), { crit: .05 }, '5% more critical hits', 'spark', 1.6, 'Asks the same question all night, and is never satisfied with the answer.', [g('elites', 40, 'Put down 40 of the large ones')]),
  M('gourd', 'Lantern Jack', 'Grins in the dark', 'rare', L('gourd', '#ef8a35', '#a84f1f', '#ffc46a', '#ffe9a8'), { might: .06 }, '6% more damage', 'spark', 2, 'Carved for a joke and lit for a bet. Won both.', [g('best.yard', 300, 'Last 5:00 in the forgotten cemetery')]),
  M('bloom', 'Wreath', 'Never wilts', 'rare', L('flower', '#ffb3c8', '#d8608a', '#fff0f5', '#8fc46a'), { regen: .4 }, 'Heal 0.4 health a second', 'mend', 5, 'Left on a stone with no name on it. It grew back every year, and then it grew legs.', [g('secret.garden', 1, 'Find the garden in the cemetery', 'Something is growing in the cemetery')]),
  M('golem', 'Doorstop', 'Will not be moved', 'epic', L('stone', '#6f8f7c', '#3f5a4c', '#a8c8b0', '#8fc46a'), { armor: 2, hp: 15 }, 'Take 2 less damage per hit, 15 more health', 'ward', 18, 'Carved to guard a tomb. When it heard that the tomb was empty it took the rest of the century off.', [g('boss.warden', 1, 'Defeat the Cemetery Guardian')]),
  M('mask', 'Encore', 'Applause, please', 'epic', L('mask', '#fff6ea', '#c9b0b8', '#ffffff', '#e04a5c'), { charge: .15 }, 'The ultimate fills 15% faster', 'chime', 7, 'From the last play in Tallowmere. It has been waiting for its cue ever since.', [g('ultimates', 40, 'Use 40 ultimates')]),
  M('lantern', 'Junior', 'Learning the trade', 'epic', L('lamp', '#d99a45', '#8a5b2e', '#fff2b8', '#ff7a4d'), { mag: .3, area: .05 }, 'Sparks come from 30% further, and 5% more reach', 'light', 0, 'A small lantern that followed a big one home. The guild has not told it that there is no guild.', [g('lamps', 150, 'Light 150 street lamps')]),
  M('comet', 'Little Orrin', 'Fell off the sky', 'legendary', L('star', '#ffe08a', '#d98a3d', '#ffffff', '#9fe8ff'), { might: .08, cdr: .04 }, '8% more damage, and tools work 4% faster', 'bolt', 2.6, 'The astrarchs kept it in a glass case with a label: one star, minor. It took that personally.', [g('boss.astrarch', 1, 'Defeat the Astrarch'), g('secret.dome', 1, 'Find the hidden dome in the drowned observatory', 'There is a room above the highest room')]),
  M('shade', 'The Hundred and First', 'Nobody’s shadow', 'legendary', L('ghost', '#5c4a8a', '#2c1d42', '#b9a0f0', '#ff6a7a'), { leech: .006, crit: .06 }, 'Heal for 0.6% of your damage, and 6% more critical hits', 'chill', 2.6, 'There were a hundred lamps and a hundred names. This one was never on the list, and would like to know why.', [g('clean', 3, 'Defeat 3 bosses without being hit'), g('dark', 360, 'Last 6:00 without lighting a lamp')]),
  M('dawn', 'Morning', 'What you were waiting for', 'mythic', L('star', '#ffc1b3', '#ff7a5c', '#fff8e8', '#ffdf94'), { might: .1, regen: .4, luck: 1 }, '10% more damage, steady healing, and luckier chests', 'gather', 6, 'Nobody unlocks this one. It just comes, after a long enough night.', [g('maps', 7, 'Defeat the last boss in all seven places')]),
];
export const MOTT = new Map(MOTTS.map(m => [m.id, m]));
