/** Devlog entries for the front page, newest first. The day-to-day posts live on Instagram (@buttermufflesdev); these are the keeper copies. Body paragraphs may use <b> for emphasis. */
export interface Devlog { readonly at: string; readonly title: string; readonly tag: string; readonly img?: string; readonly body: readonly string[] }
export const DEVLOGS: readonly Devlog[] = [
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
