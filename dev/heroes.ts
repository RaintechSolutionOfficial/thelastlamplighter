import { ANIMS, HERO_H, HERO_W, HERO_X, HERO_Y, LOOKS, drawHero, type Anim, type Facing, type HeroId } from '../src/game/art/heroArt.ts';
import { context, pix } from '../src/game/art/pixel.ts';
const e = document.getElementById('c') as HTMLCanvasElement, c = context(e), ids = Object.keys(LOOKS) as HeroId[];
const one = (id: HeroId, d: Facing, a: Anim, f: number): HTMLCanvasElement => pix(HERO_W, HERO_H, 1, HERO_X, HERO_Y, q => drawHero(q, id, d, a, f));
const start = (w: number, h: number, z: number): void => { e.width = w; e.height = h; e.style.width = w * z + 'px'; c.fillStyle = '#2a4a48'; c.fillRect(0, 0, w, h); };
const api = {
  cast(z = 2, from = 0, n = 6) { start(n * 3 * 44, 60, z); ids.slice(from, from + n).forEach((id, i) => (['s', 'e', 'n'] as const).forEach((d, j) => c.drawImage(one(id, d, 'idle', 0), (i * 3 + j) * 44 - 10, 0))); },
  grid(z = 3) { start(6 * 56, 2 * 58, z); ids.forEach((id, i) => c.drawImage(one(id, 's', 'idle', 0), (i % 6) * 56 - 4, Math.floor(i / 6) * 58)); },
  dirs(from = 0, z = 3) { start(6 * 56, 3 * 58, z); ids.slice(from, from + 6).forEach((id, i) => (['s', 'e', 'n'] as const).forEach((d, j) => c.drawImage(one(id, d, 'idle', 0), i * 56 - 4, j * 58))); },
  anims(id: HeroId, d: Facing = 'e', z = 2) { const l = Object.keys(ANIMS) as Anim[]; start(7 * 60, l.length * 50, z); l.forEach((a, j) => { for (let f = 0; f < ANIMS[a].frames; f++) c.drawImage(one(id, d, a, f), f * 60 - 2, j * 50 - 6); }); },
};
Object.assign(window, { art: api, one });
api.dirs(0);
