/** Pixel-art drawing helpers. Shapes are drawn as vectors at 4x, then each pixel takes the colour that covers most of it. */
export type Ctx = CanvasRenderingContext2D;
export type Paint = string | 0;

export const TAU = Math.PI * 2;
export const INK = '#120b16';
/** INK as it sits in canvas memory (ABGR). */
const INK32 = 0xff160b12;

let dye: Readonly<Record<string, string>> | null = null;
/** Swaps colours while `draw` runs, so one drawing can be reused in other colours. */
export function dyed<T>(map: Readonly<Record<string, string>> | null, draw: () => T): T {
  const before = dye;
  dye = map;
  try { return draw(); } finally { dye = before; }
}
const tint = (p: Paint): Paint => (p && dye?.[p]) || p;

/** A path, filled and/or outlined. */
export function P(c: Ctx, d: string, fill: Paint, line: Paint = 0, w = 1.2): void {
  const f = tint(fill), s = tint(line), path = new Path2D(d);
  if (f) { c.fillStyle = f; c.fill(path); }
  if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(path); }
}
/** An ellipse, filled and/or outlined. */
export function E(c: Ctx, x: number, y: number, a: number, b: number, fill: Paint, line: Paint = 0, w = 1.2, turn = 0): void {
  const f = tint(fill), s = tint(line);
  c.beginPath();
  c.ellipse(x, y, Math.max(0, a), Math.max(0, b), turn, 0, TAU);
  if (f) { c.fillStyle = f; c.fill(); }
  if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); }
}
/** A thick outlined line: arms, legs, handles. */
export function limb(c: Ctx, x0: number, y0: number, x1: number, y1: number, w: number, col: string): void {
  const d = `M${x0} ${y0}L${x1} ${y1}`;
  P(c, d, 0, INK, w + 1.9);
  P(c, d, 0, col, w);
}
/** Runs `draw` with the origin moved, turned and scaled. */
export function at(c: Ctx, x: number, y: number, turn: number, draw: () => void, sx = 1, sy = sx): void {
  c.save();
  c.translate(x, y);
  if (turn) c.rotate(turn);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  draw();
  c.restore();
}

export function canvas(w: number, h = w): HTMLCanvasElement {
  const e = document.createElement('canvas');
  e.width = Math.max(1, Math.floor(w));
  e.height = Math.max(1, Math.floor(h));
  return e;
}
export function context(e: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings): Ctx {
  const c = e.getContext('2d', options);
  if (!c) throw new Error('This browser cannot draw a 2D canvas.');
  return c;
}

let big: HTMLCanvasElement | null = null;
/** Draws `fn` as a w × h picture made of whole pixels, with no blending. (ox, oy) is where the drawing's origin sits.
 *  `read` is for pictures that become an <img>: they stay in ordinary memory, because fetching them back from the graphics card makes the game wait. */
export function pix(w: number, h: number, k: number, ox: number, oy: number, fn: (c: Ctx) => void, read = false): HTMLCanvasElement {
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); if (!(k > 0)) k = 1;
  big ??= canvas(16);
  if (big.width < w * 4) big.width = w * 4;
  if (big.height < h * 4) big.height = h * 4;
  const c = context(big, { willReadFrequently: true });
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, w * 4, h * 4);
  c.setTransform(k * 4, 0, 0, k * 4, ox * 4, oy * 4);
  c.save();
  c.beginPath();
  c.rect(-ox / k, -oy / k, w / k, h / k);
  c.clip();
  fn(c);
  c.restore();
  const src = new Uint32Array(c.getImageData(0, 0, w * 4, h * 4).data.buffer);
  const out = canvas(w, h), d = context(out, read ? { willReadFrequently: true } : undefined), im = d.createImageData(w, h), dst = new Uint32Array(im.data.buffer);
  const row = w * 4, cols = new Uint32Array(16), cnt = new Float64Array(16);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0, clear = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const v = src[(y * 4 + j) * row + x * 4 + i] as number;
      if (v >>> 24 < 150) { clear++; continue; }
      let q = 0;
      while (q < n && cols[q] !== v) q++;
      if (q === n) { cols[n] = v; cnt[n++] = 0; }
      cnt[q] = (cnt[q] as number) + (v === INK32 ? 1.35 : 1);
    }
    if (clear < 9) {
      let b = 0;
      for (let q = 1; q < n; q++) if ((cnt[q] as number) > (cnt[b] as number)) b = q;
      dst[y * w + x] = (cols[b] as number) | 0xff000000;
    }
  }
  d.putImageData(im, 0, 0);
  return out;
}
/** The same picture in one flat colour, for hit flashes and silhouettes. */
export function flat(im: HTMLCanvasElement, col: string): HTMLCanvasElement {
  const o = canvas(im.width, im.height), c = context(o);
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = col;
  c.fillRect(0, 0, o.width, o.height);
  return o;
}
