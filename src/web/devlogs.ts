/** Devlog entries for the front page, newest first. The day-to-day posts live on Instagram (@buttermufflesdev); these are the keeper copies. Body paragraphs may use <b> for emphasis. */
export interface Devlog { readonly at: string; readonly title: string; readonly tag: string; readonly img?: string; readonly body: readonly string[] }
export const DEVLOGS: readonly Devlog[] = [
  {
    at: '2026-12-27T03:20:00', title: 'Who told the first lamp to go out', tag: 'The last boss', img: 'unlit',
    body: [
      'There is somebody at the end of the road now. At ten minutes in the <b>Sunken Throne</b>, and nowhere else, the small creatures go out like candles and the <b>Unlit King</b> climbs up through the floor. No ring of fire this time. Only him, with more than three times the health of any other last boss.',
      'He has ten attacks, and each one marks the ground in its own way before it lands. He sweeps, dives, grows thorns, leaves eyes behind that go on looking at you, and once in a while he puts out every light but three. Stand in one of them.',
      'And sometimes <b>nothing can hurt him</b>. Then look around: soul lanterns, chained hearts or black mirrors are feeding his shield. Break all of them in time and he goes down on his knees. That is your moment.',
    ],
  },
  {
    at: '2026-12-27T03:10:00', title: 'Ten places, laid out again', tag: 'Places', img: 'shore',
    body: [
      'All ten maps are new under your feet. The ground is painted now, with soils that run into each other, rivers, lakes and coasts, footpaths that lead somewhere, and bridges where the road meets water. Every place has four kinds of neighbourhood, and thirty-one new landmarks to find your way by: a mill, a clock tower, a treehouse, a frozen wreck, a belfry, a forge, a drowned colossus.',
      'The buildings stand somewhere else every night. The rivers do not move, so you can still learn a place.',
      'And there are <b>traps</b>: spikes, snares, saw blades, stone faces that spit darts, jets, falling ice, whirlpools, and hands that come out of the graves. All of them can be seen in time, and none of them cares who it catches. Lead a crowd across one.',
    ],
  },
  {
    at: '2026-12-27T01:45:00', title: 'He noticed you', tag: 'The menu', img: 'roar',
    body: [
      'The first thing you see is new. The main menu used to be a plain list. Now one big button starts the night, or takes up the one you left, and six tiles show your lamplighters, Motts, weapons, maps, collections and your best night, with a bar for how much you have found.',
      'Your lamplighter no longer has their back to you. They <b>face whoever that is in front of the moon</b>, lantern held out and weapon pointed, and all twelve do it in their own way.',
      'And when you light the lantern, he answers. The lamplighter runs, the lamp goes out behind them, and he <b>roars</b>. If you have heard it often enough, any key or a touch takes you straight to the road.',
    ],
  },
  {
    at: '2026-12-27T00:50:00', title: 'Every creature, drawn again', tag: 'Creatures', img: 'foes',
    body: [
      'All fifty-two creatures and bosses have new drawings, and this time they were drawn to move. Each has eight poses for walking or flying, four for standing and breathing, and others for drawing back, striking and being hit. The toad king squashes flat before he leaps, the drowned knight lifts his sword over his shoulder, and the gravedigger brings his spade down on you.',
      'They also get about the way they should. Feet keep pace with the road instead of sliding over it. Toads and mudlings only travel while they are in the air. Wings beat, and the body rises with them. The goblin darts in, stabs and runs off again, the wyvern circles, climbs and dives, and the archer has to stand still to draw his bow.',
      'Most important on a crowded road: <b>you can see an attack coming</b>. Creatures draw back before they lunge, a troll only lifts his club over a ring on the ground, and arrows, hexes, slime and embers each have a shape of their own, with the same pink in them that has always meant danger.',
    ],
  },
  {
    at: '2026-12-27T00:45:00', title: 'Levels that take the whole night', tag: 'Balance', img: 'bosses',
    body: [
      'Levels came too quickly. After five minutes there was a new one every seven seconds, and good nights went past level seventy before the last boss had arrived. The first eight levels cost what they always did, because they decide whether you live. After that the price climbs, so that a strong night reaches <b>level 60 shortly before the ten minutes are up</b>.',
      'Fewer levels would have made the end harsher, so the last boss hits less hard than he did: one touch no longer costs a hundred health. The night bot has played it through dozens of times, and it sees the morning a little more often than before, because attacks can now be seen coming.',
      'And a small thing from the maps: <b>Set out</b> now sits at the bottom of the window, next to Done, where it stays in sight on a phone too.',
    ],
  },
  {
    at: '2026-12-26T23:50:00', title: 'Every weapon weighed again', tag: 'Weapons', img: 'town',
    body: [
      'Every weapon was measured in the game and set again. At level six the strongest did sixteen times the damage of the weakest; now it is less than three times. Weapons act more often and hit less hard, the longest wait is six seconds instead of fifteen, and size tapers off, so a giant stone no longer hides the whole road.',
      'One more each time from the <b>Twin flame</b> now goes only to weapons that throw or call small things, such as the ember, the storm jar and the rooks. The others get something they can use.',
      'It should also feel better to land a hit. Explosions burn, tear open and turn to smoke in real pixels, every element has a hit effect and a sound of its own, and there are thirty-two new weapon sounds.',
    ],
  },
  {
    at: '2026-12-26T20:55:00', title: 'Six new enemies and six mythic Motts', tag: 'Creatures', img: 'yard',
    body: [
      'New on the road: the <b>skeleton archer</b>, the <b>bog mage</b>, the <b>wyvern</b>, the <b>zombie</b>, the <b>goblin</b> and the <b>troll</b>. They keep their distance, come in packs, swoop or stamp, so standing still in a good spot works less often than it used to.',
      'To make up for it, six mythic Motts are out there as well: Solace, Hex, Rift, Aegis, Grimoire and Eclipse. None of them is easy to find: they ask for twenty nights won, thirty bosses beaten, or a morning in the last places of the road.',
    ],
  },
  {
    at: '2026-12-26T19:35:00', title: 'The three legendary places are open', tag: 'Places', img: 'throne',
    body: [
      '<b>The Cinder Fen</b>, <b>the Glass Wastes</b> and <b>the Sunken Throne</b> can be walked now. Each has ground, creatures and traps of its own, three tasks for the night, and a hidden place to look for.',
      'The way in is long on purpose. It starts with a win at the drowned observatory, fifteen minutes there and seven hidden places. The maps show what is still missing for each one, even while it is closed.',
    ],
  },
  {
    at: '2026-12-26T18:30:00', title: 'Three legendary places are coming', tag: 'Roadmap', img: 'cinder',
    body: [
      'Beyond the drowned observatory the road does not end — it gets worse. <b>The Cinder Fen</b> is a village that burned down and kept burning: ember fields that hurt to stand in, ash vents that breathe fire, and ash falling like snow. <b>The Glass Wastes</b> are slippery and sharp in equal measure, a maze of shelves and pillars where the ground itself cuts. And at the end, <b>The Sunken Throne</b>: a cathedral with the sea inside it.',
      'None of them open easily. Winning at the observatory is only the first lock — you will also need to last fifteen minutes there, find every hidden place, and later go eight minutes without being touched. The bosses past the observatory have stopped playing fair with their rotations, too: expect moves you have never seen them use, feints in their charge telegraphs, and blows aimed where you are walking to.',
      'The three places are being built now — terrain first, then the long unlock chains, then a balance pass with the night bot. More soon, here and on Instagram.',
    ],
  },
  {
    at: '2026-12-20T14:15:00', title: 'The shared board is live', tag: 'The board', img: 'vault',
    body: [
      'Every signed-in player now has one row on the shared leaderboard: their best night, with points, time, hero and place. The board shows the top fifty, and inside the game the <b>Everyone</b> tab reads it live — leave it open and watch other lamplighters climb past you (or fall behind).',
      'A row is only replaced when a new best actually beats it, and taking your row down removes it for good. Your ten best nights always stay under <b>My nights</b>, signed in or not.',
    ],
  },
  {
    at: '2026-12-12T09:00:00', title: 'Sign in, and your save follows you', tag: 'Cloud',
    body: [
      'You can now sign in with Google or an email on the game’s own page, and your save — heroes, medals, relics, everything — keeps a cloud copy that merges with this device instead of replacing it. Earned on one device stays earned on the other.',
      'Playing works exactly as before if you stay signed out: everything lives in this browser, offline included. Signing in only adds the cloud copy and a place on the shared board.',
    ],
  },
];
