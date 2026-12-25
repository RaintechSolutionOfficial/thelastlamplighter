/** The logo: a lit lantern on a grid of 24 by 24. One drawing gives the logo, the tab icon and the app icons at any size. */
const GRID = [
  '........................',
  '.........kkkkkk.........',
  '........kmmmmmmk........',
  '.......kmk....kmk.......',
  '.......kmk....kmk.......',
  '.......kmkkkkkkmk.......',
  '........kkhmmMkk........',
  '.......khmmmmmMMk.......',
  '......khmmmmmmmMMk......',
  '.....kkkkkkkkkkkkkk.....',
  '.....kMkggggggggkMk.....',
  '.....kMkgggrggggkMk.....',
  '.....kMkgggrrgggkMk.....',
  '.....kMkggrorrggkMk.....',
  '.....kMkggrooorgkMk.....',
  '.....kMkgroowoorkMk.....',
  '.....kMkgrowwworkMk.....',
  '.....kMkggowwwogkMk.....',
  '.....kMkgggwwgggkMk.....',
  '.....kkkkkkkkkkkkkk.....',
  '....khmmmmmmmmmmMMMk....',
  '....kMMMMMMMMMMMMMMk....',
  '.....kkkkkkkkkkkkkk.....',
  '........................',
] as const;
const INKS: Readonly<Record<string, string>> = { k: '#0b0610', m: '#e0b04a', M: '#a86a22', h: '#fff0b0', g: '#ffdf94', r: '#ff6258', o: '#ff9a3d', w: '#fff8e0' };

/** Rows of whole pixels, joined where neighbours share a colour. */
const lantern = (dx = 0, dy = 0, k = 1): string => GRID.map((row, y) => {
  let out = '';
  for (let x = 0; x < row.length;) {
    let n = 1;
    while (row[x + n] === row[x]) n++;
    const col = INKS[row[x]!];
    if (col) out += `<rect x="${dx + x * k}" y="${dy + y * k}" width="${n * k}" height="${k}" fill="${col}"/>`;
    x += n;
  }
  return out;
}).join('');
/** A round moon made of whole pixels. */
const moon = (cx: number, cy: number, r: number, col: string): string => {
  let out = '';
  for (let y = -r; y < r; y++) { const w = Math.round(Math.sqrt(r * r - (y + .5) ** 2)); if (w > 0) out += `<rect x="${cx - w}" y="${cy + y}" width="${w * 2}" height="1" fill="${col}"/>`; }
  return out;
};
const svg = (size: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${body}</svg>`;

/** The lantern by itself, for use on a dark page. */
export const LOGO = svg(24, lantern());
/** The app icon: the lantern in front of the moon. `room` is the empty edge that a phone may cut away. */
export const appIcon = (room = 4): string => {
  const n = 24 + room * 2, c = n / 2;
  return svg(n, `<rect width="${n}" height="${n}" fill="#0f1828"/>${moon(c, c, 12, '#24405a')}${moon(c, c, 10, '#e9dcae')}${moon(c, c, 9, '#f6eeda')}${lantern(room, room)}`);
};
export const rows = GRID;
