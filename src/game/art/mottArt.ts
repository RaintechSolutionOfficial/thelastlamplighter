/** The Motts: twenty small bodies, coloured by each Mott's `look`. Units are art pixels; the origin is the ground under the middle. */
import type { Body, Look } from '../characters/motts.ts';
import { E, INK, P, at, type Ctx } from './pixel.ts';

/** Size of one frame, and where the ground is in it. */
export const MOTT_W = 30, MOTT_H = 30, MOTT_X = 15, MOTT_Y = 27;
/** 0 and 1 are the two steps of a walk, 2 is helping, 3 is a blink. */
export type MottFrame = 0 | 1 | 2 | 3;
const LINE = 1.6;

function eyes(c: Ctx, x: number, y: number, gap: number, f: MottFrame, col = INK): void {
  for (const s of [-1, 1]) {
    const q = x + s * gap;
    if (f === 3) P(c, `M${q - 1.4} ${y}H${q + 1.4}`, 0, col, 1.1);
    else if (f === 2) P(c, `M${q - 1.6} ${y + .8}L${q} ${y - 1.2}L${q + 1.6} ${y + .8}`, 0, col, 1.2);
    else { E(c, q, y, 1.25, 1.7, col); E(c, q - .4, y - .7, .5, .5, '#ffffff'); }
  }
}
function face(c: Ctx, x: number, y: number, gap: number, f: MottFrame, blush = '#ff8f86'): void {
  eyes(c, x, y, gap, f);
  E(c, x - gap - 1.7, y + 2.1, 1.1, .7, blush);
  E(c, x + gap + 1.7, y + 2.1, 1.1, .7, blush);
  if (f === 2) E(c, x, y + 2.4, 1.3, 1.5, '#7a2438', INK, .7); else P(c, `M${x - .9} ${y + 2}Q${x} ${y + 3} ${x + .9} ${y + 2}`, 0, INK, .9);
}
function feet(c: Ctx, gap: number, f: MottFrame, col: string): void {
  const l = f === 1 ? -1.6 : 0, r = f === 0 ? -1.6 : 0;
  E(c, -gap, -1 + l, 2.3, 1.5, col, INK, LINE);
  E(c, gap, -1 + r, 2.3, 1.5, col, INK, LINE);
}
function arms(c: Ctx, x: number, y: number, f: MottFrame, col: string): void {
  const up = f === 2 ? -4.5 : f === 1 ? .8 : 1.6;
  for (const s of [-1, 1]) { P(c, `M${s * x} ${y}L${s * (x + 3)} ${y + up}`, 0, INK, 3.4); P(c, `M${s * x} ${y}L${s * (x + 3)} ${y + up}`, 0, col, 1.6); }
}

const BODY: Readonly<Record<Body, (c: Ctx, l: Look, f: MottFrame) => void>> = {
  stone(c, l, f) {
    feet(c, 4, f, l.dark);
    arms(c, 8, -8, f, l.dark);
    P(c, 'M-9 -3L-9.500 -11L-6 -17L3 -18L9 -13L9.500 -4L6 -1.500H-6Z', l.col, INK, LINE);
    P(c, 'M-8 -4L-8.300 -10L-5.500 -15L-4.500 -8L-6 -2.500Z', l.dark);
    P(c, 'M-4 -16L2.500 -16.800L7 -13', 0, l.light, 1.8);
    if (l.extra) { P(c, 'M-7 -16Q-3 -21 3 -18.500Q8 -17 9 -12.500Q5 -14 2 -13.500Q-2 -15.500 -7 -13Z', l.extra, INK, 1.2); P(c, 'M1 -19L2 -23M2 -21L5 -23', 0, l.extra, 1.4); }
    face(c, 1, -9, 3, f);
  },
  blob(c, l, f) {
    const q = f === 1 ? 1 : 0;
    P(c, `M-10 -2Q-11 -${10 - q} -5 -${15 - q}Q-1 -${19 - q} 1 -${20 - q}Q2 -${17 - q} 6 -${14 - q}Q11 -9 10 -2Q5 .5 0 0Q-5 .5 -10 -2Z`, l.col, INK, LINE);
    P(c, 'M-9 -2.500Q-9.500 -8 -6 -12Q-6.500 -5 -2 -1Q-6 0 -9 -2.500Z', l.dark);
    P(c, 'M3 -14Q7 -11 7.500 -7', 0, l.light, 2);
    if (l.extra) { P(c, 'M-9 -5.500Q0 -2 9 -5.500L9.300 -3Q0 .5 -9.300 -3Z', l.extra, INK, 1); P(c, 'M5 -3.500L6 1L9 0L8 -4Z', l.extra, INK, 1); }
    if (f === 2) arms(c, 8, -8, f, l.col);
    face(c, .5, -8.500, 3, f);
  },
  ghost(c, l, f) {
    const s = f === 1 ? 1 : 0;
    P(c, `M-8 -3Q-10 -21 0 -22Q10 -21 8 -3L5.500 -${1 + s}L3 -4L0 -${2 - s}L-3 -4L-5.500 -${1 + s}Z`, l.col, INK, LINE);
    P(c, 'M-7 -4Q-8.500 -16 -3 -20Q-5 -10 -3.500 -4.500L-5.500 -2.500Z', l.dark);
    P(c, 'M2 -19.500Q6 -17 6 -11', 0, l.light, 1.8);
    arms(c, 7, -10, f, l.col);
    if (l.extra) { for (const x of [-2.600, 3.200]) { E(c, x, -13, 1.6, f === 3 ? .5 : 2, l.extra); if (f !== 3) E(c, x, -13.400, .6, .8, '#ffffff'); } } else face(c, .3, -13, 3, f);
  },
  cap(c, l, f) {
    feet(c, 3, f, l.light);
    P(c, 'M-5.500 -2Q-6.500 -8 -5 -12H5Q6.500 -8 5.500 -2Q0 0 -5.500 -2Z', l.light, INK, LINE);
    P(c, 'M-11 -11Q-10 -22 0 -23Q10 -22 11 -11Q5 -8.500 0 -9Q-5 -8.500 -11 -11Z', l.col, INK, LINE);
    P(c, 'M-10 -11.500Q-9 -19 -3 -21.500Q-6 -15 -5 -10Z', l.dark);
    const s = l.extra ?? '#ffffff';
    E(c, 1, -18, 2.200, 1.800, s); E(c, 6.500, -13.500, 1.700, 1.500, s); E(c, -5.500, -14, 1.500, 1.300, s);
    face(c, 0, -6.500, 2.400, f);
  },
  flower(c, l, f) {
    const leaf = l.extra ?? '#8fc46a';
    feet(c, 2.600, f, leaf);
    P(c, 'M0 -1V-9', 0, INK, 4.200); P(c, 'M0 -1V-9', 0, leaf, 2.200);
    const u = f === 2 ? -5 : -1;
    P(c, `M-1 -4Q-6 ${-6 + u} -8 ${-4 + u}Q-6 -1.500 -1 -2.500Z`, leaf, INK, 1.100); P(c, `M1 -4Q6 ${-6 + u} 8 ${-4 + u}Q6 -1.500 1 -2.500Z`, leaf, INK, 1.100);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + (f === 1 ? .2 : 0); E(c, Math.cos(a) * 6.400, -15 + Math.sin(a) * 6, 3.600, 3.400, i % 2 ? l.col : l.dark, INK, 1.200); }
    E(c, 0, -15, 5.600, 5.300, l.light, INK, 1.300);
    face(c, 0, -15.500, 2.200, f);
  },
  clock(c, l, f) {
    feet(c, 3.500, f, l.dark);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + (f === 1 ? .39 : 0); at(c, Math.cos(a) * 9.400, -11 + Math.sin(a) * 9, a, () => P(c, 'M-2 -2H2V2H-2Z', l.dark, INK, 1.200)); }
    E(c, 0, -11, 9, 8.600, l.col, INK, LINE);
    E(c, 0, -11, 6.600, 6.200, l.light, INK, 1);
    P(c, 'M8 -19L12 -23', 0, INK, 3.400); P(c, 'M8 -19L12 -23', 0, l.extra ?? l.light, 1.600); E(c, 12, -23, 2, 2, l.extra ?? l.light, INK, 1.100);
    face(c, 0, -12, 2.500, f);
  },
  pot(c, l, f) {
    feet(c, 4, f, l.dark);
    P(c, 'M8 -11Q13 -12 13 -17L10.500 -17.500Q10 -14 7 -14Z', l.col, INK, LINE);
    P(c, 'M-8 -12Q-14 -13 -13 -7Q-11 -4 -8 -5', 0, INK, 3.600); P(c, 'M-8 -12Q-14 -13 -13 -7Q-11 -4 -8 -5', 0, l.dark, 1.600);
    P(c, 'M-8 -15H8Q11 -8 7.500 -2Q0 0 -7.500 -2Q-11 -8 -8 -15Z', l.col, INK, LINE);
    P(c, 'M-7 -14Q-9 -8 -6.500 -2.500L-3 -1.500Q-6 -8 -4.500 -14Z', l.dark);
    const y = f === 2 ? -3 : f === 1 ? -.7 : 0;
    P(c, `M-8.500 ${-15 + y}Q-6 ${-19 + y} 0 ${-19 + y}Q6 ${-19 + y} 8.500 ${-15 + y}Z`, l.light, INK, LINE); E(c, 0, -20 + y, 1.700, 1.500, l.dark, INK, 1.200);
    if (f === 2) for (const x of [-3, 2]) P(c, `M${x} -17Q${x + 2} -19 ${x} -21`, 0, '#ffffff', 1.100);
    face(c, .5, -9, 3, f);
  },
  boot(c, l, f) {
    const y = f === 1 ? -1 : 0;
    P(c, `M-7 ${-22 + y}H3V${-10 + y}Q11 ${-10 + y} 12 -3V-1H-7Z`, l.col, INK, LINE);
    P(c, `M-6 ${-19 + y}V-2.500H-2.500V${-19 + y}Z`, l.dark);
    P(c, `M-8 ${-22 + y}Q-2 ${-25 + y} 4 ${-22 + y}V${-18.500 + y}H-8Z`, l.light, INK, 1.300);
    P(c, 'M-8 -2.500H12.500V.5H-8Z', '#3a2a2a', INK, 1.200);
    P(c, `M3 ${-15 + y}L8 ${-17 + y}M3 ${-12.500 + y}L7 ${-12 + y}`, 0, '#f6eeda', 1.200);
    if (f === 2) P(c, 'M-9 -15L-13 -19M-9 -11L-13 -11', 0, '#ffdf94', 1.300);
    face(c, 3, -6.500 + y * .5, 2.600, f);
  },
  candle(c, l, f) {
    feet(c, 3.200, f, l.dark);
    P(c, 'M-6.500 -2V-12Q-6.500 -15 -4 -14Q-2 -17 1 -14.500Q5 -16 6.500 -12V-2Q0 0 -6.500 -2Z', l.col, INK, LINE);
    P(c, 'M-5.500 -3V-12L-3 -13V-2Z', l.dark);
    P(c, 'M4.500 -12V-7.500', 0, l.light, 1.800);
    const h = f === 2 ? 3 : f === 1 ? .8 : 0;
    P(c, 'M0 -14V-17', 0, INK, 1.500);
    P(c, `M0 ${-25 - h}Q4.500 -19.500 2.800 -17Q0 -14.500 -2.800 -17Q-4.500 -19.500 0 ${-25 - h}Z`, l.extra ?? '#ff8a3d', INK, 1.200); E(c, 0, -17.800, 1.200, 1.700, '#fff2b8');
    face(c, .3, -8, 2.600, f);
  },
  jar(c, l, f) {
    feet(c, 3.800, f, l.dark);
    P(c, 'M-6 -17H6V-14.500Q9.500 -12 9 -6Q8.500 -1.500 0 -1Q-8.500 -1.500 -9 -6Q-9.500 -12 -6 -14.500Z', l.dark, INK, LINE);
    P(c, 'M-7.500 -9Q0 -12 7.500 -9Q8 -2.500 0 -2.300Q-8 -2.500 -7.500 -9Z', l.col);
    P(c, 'M6 -12Q7.500 -9 7 -6', 0, l.light, 1.600);
    P(c, 'M-7 -21H7V-17H-7Z', '#b98a5c', INK, 1.300);
    const s = l.extra ?? '#fff2a0';
    P(c, f === 1 ? 'M5 -15L2 -12H4.500L1.500 -9' : 'M-5 -15L-2 -12.500H-4.500L-1 -9.500', 0, s, 1.300);
    if (f === 2) P(c, 'M-10 -20L-13 -23M10 -20L13 -23M0 -23V-26', 0, s, 1.500);
    face(c, 0, -6.500, 2.800, f, '#ffb3c8');
  },
  owl(c, l, f) {
    P(c, 'M-3.500 -1V1M-2 -1V1M3.500 -1V1M2 -1V1', 0, '#ef9a4d', 1.300);
    P(c, 'M-8.500 -7Q-9 -17 -8 -21L-4 -18.500Q0 -20 4 -18.500L8 -21Q9 -17 8.500 -7Q8 -1.500 0 -1Q-8 -1.500 -8.500 -7Z', l.col, INK, LINE);
    P(c, 'M-4.500 -9Q0 -12 4.500 -9Q5 -3 0 -2.500Q-5 -3 -4.500 -9Z', l.light); P(c, 'M-2 -7L-1 -6M2 -7L1 -6M0 -5V-4', 0, l.dark, 1);
    const w = f === 2 ? 'M-8 -12Q-14 -17 -13 -21Q-9 -17 -7 -8Z' : 'M-8 -12Q-11 -8 -8.500 -3Q-6 -6 -6.500 -11Z';
    P(c, w, l.dark, INK, 1.200); at(c, 0, 0, 0, () => P(c, w, l.dark, INK, 1.200), -1, 1);
    for (const x of [-3.500, 3.500]) { E(c, x, -14, 3.300, 3.200, f === 3 ? l.dark : l.extra ?? '#ffcf5c', INK, 1.200); if (f !== 3) E(c, x + (f === 1 ? .6 : 0), -14, 1.300, 1.500, INK); }
    P(c, 'M-1.300 -12.500H1.300L0 -9.800Z', '#ef9a4d', INK, .9);
  },
  snail(c, l, f) {
    const x = f === 1 ? 1 : 0;
    P(c, `M-9 -.5Q-10 -4 -5 -4.500H4Q6 -9 ${8 + x} -11Q${12 + x} -11 ${11.500 + x} -5Q11 -1 7 -.5Z`, l.light, INK, LINE);
    for (const q of [7, 11]) { P(c, `M${q + x} -10L${q + x + (q > 8 ? 1 : -.5)} ${f === 2 ? -17 : -15}`, 0, INK, 2.600); P(c, `M${q + x} -10L${q + x + (q > 8 ? 1 : -.5)} -15`, 0, l.light, 1.200); E(c, q + x + (q > 8 ? 1 : -.5), f === 2 ? -17 : -15, 1.400, 1.400, INK); }
    E(c, -2, -10, 8, 7.600, l.extra ?? l.col, INK, LINE); E(c, -2, -10, 5, 4.700, 0, l.dark, 1.500); E(c, -1.500, -10, 2, 1.900, 0, l.dark, 1.500); P(c, 'M-7 -14Q-4 -17 0 -16.500', 0, '#ffffff', 1.300);
    P(c, `M${8 + x} -5.500Q${9 + x} -4.500 ${10.500 + x} -5.500`, 0, INK, 1);
  },
  bell(c, l, f) {
    const r = f === 2 ? .22 : f === 1 ? .08 : -.08;
    feet(c, 3, f, l.dark);
    at(c, 0, -20, r, () => {
      E(c, 0, -.500, 2.400, 2.200, 0, INK, 3); E(c, 0, -.500, 2.400, 2.200, 0, l.dark, 1.400);
      P(c, 'M-9 16Q-6 13 -6 7Q-6 1 0 1Q6 1 6 7Q6 13 9 16Q0 19 -9 16Z', l.col, INK, LINE); P(c, 'M-8 15.500Q-5 12 -5 7Q-5 3 -2 2Q-3 10 -4 16Z', l.dark); P(c, 'M3 3.500Q4.500 5 4.500 9', 0, l.light, 1.700);
      face(c, .5, 9, 2.500, f);
    });
    if (f === 2) P(c, 'M-11 -16Q-13 -11 -11 -7M11 -16Q13 -11 11 -7', 0, l.light, 1.200);
  },
  book(c, l, f) {
    feet(c, 3.600, f, l.dark);
    arms(c, 8, -10, f, l.dark);
    P(c, 'M-8 -20H7Q9 -20 9 -18V-2.500H-6Q-8 -2.500 -8 -4.500Z', l.col, INK, LINE); P(c, 'M-6.500 -4.500H9V-2.500H-6.500Z', l.light, INK, .9); P(c, 'M-7 -19V-4.500H-4.500V-19Z', l.dark);
    P(c, 'M-2.500 -18H7V-15.500H-2.500Z', l.extra ?? '#ffdf94'); P(c, 'M5 -2.500V2L6.500 .7L8 2V-2.500Z', l.extra ?? '#ffdf94', INK, .9);
    face(c, 2.300, -11, 2.700, f);
  },
  star(c, l, f) {
    const r = f === 1 ? .1 : f === 2 ? -.12 : 0, d: string[] = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.571, q = i % 2 ? 5.600 : 10.800; d.push(`${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`); }
    if (l.extra) for (let i = 0; i < 4; i++) E(c, -6 - i * 2.200, -4 + i * 1.200 + (f === 1 ? 1 : 0), 1.700 - i * .3, 1.700 - i * .3, l.extra);
    at(c, 1, -12, r, () => { P(c, `M${d.join('L')}Z`, l.col, INK, 2.400); P(c, 'M-9 -3L-3 -2L-5 7L-6 8L-5 2Z', l.dark); P(c, 'M1 -8.500L3 -4', 0, l.light, 1.600); face(c, 0, -.5, 2.500, f); });
  },
  acorn(c, l, f) {
    feet(c, 3, f, l.dark);
    arms(c, 6.500, -7, f, l.dark);
    P(c, 'M-7.500 -11H7.500Q8 -4 0 -.5Q-8 -4 -7.500 -11Z', l.light, INK, LINE);
    P(c, 'M-9 -11Q-9 -18.500 0 -19Q9 -18.500 9 -11Q0 -8.500 -9 -11Z', l.col, INK, LINE); P(c, 'M-8 -11.500Q-7.500 -16.500 -3 -18Q-5 -14 -4 -10.500Z', l.dark); P(c, 'M0 -17L3 -14M4 -17L7 -14M0 -13L2 -11', 0, l.dark, 1);
    P(c, 'M0 -19V-22', 0, INK, 2.600); const g = l.extra ?? '#8fc46a', y = f === 2 ? -1.500 : 0; P(c, `M0 -21Q-6 ${-22 + y} -6 ${-26 + y}Q-1 ${-26 + y} 0 -21Q1 ${-26 + y} 6 ${-25 + y}Q5 -21.500 0 -21Z`, g, INK, 1.100);
    face(c, 0, -7.300, 2.500, f);
  },
  lamp(c, l, f) {
    feet(c, 3.300, f, l.dark);
    arms(c, 7, -9, f, l.dark);
    E(c, 0, -22, 2.600, 2.400, 0, INK, 3); E(c, 0, -22, 2.600, 2.400, 0, l.col, 1.300);
    P(c, 'M-6.500 -16H6.500L7.500 -4H-7.500Z', l.light, INK, LINE); P(c, 'M-8 -16L-3 -20.500H3L8 -16Z', l.col, INK, LINE); P(c, 'M-8.500 -4.500H8.500V-1.500H-8.500Z', l.col, INK, 1.300);
    const h = f === 2 ? 2 : f === 1 ? .6 : 0; P(c, `M0 ${-15 - h * .3}Q2.200 -12.800 0 -12Q-2.200 -12.800 0 ${-15 - h * .3}Z`, l.extra ?? '#ff7a4d');
    face(c, 0, -9.300, 2.600, f);
  },
  gourd(c, l, f) {
    feet(c, 4, f, l.dark);
    P(c, 'M-10 -9Q-10.500 -17 -4 -16.500Q0 -18.500 4 -16.500Q10.500 -17 10 -9Q9.500 -1 4 -1.300Q0 -.3 -4 -1.300Q-9.500 -1 -10 -9Z', l.col, INK, LINE); P(c, 'M-4 -15.500Q-7 -9 -4 -2.500M4 -15.500Q7 -9 4 -2.500', 0, l.dark, 1.300); P(c, 'M-7.500 -13.500Q-8.500 -11 -8 -8', 0, l.light, 1.500);
    P(c, 'M-1.500 -17Q-1 -21 3 -21.500L3.500 -19.500Q1.500 -19 1.500 -16.500Z', '#6f8f4a', INK, 1.200);
    const g = l.extra ?? '#ffe9a8';
    if (f === 3) P(c, 'M-5 -10H-2M2 -10H5', 0, g, 1.300); else { P(c, 'M-5.500 -9L-3.500 -12.500L-1.500 -9Z', g, INK, .8); P(c, 'M5.500 -9L3.500 -12.500L1.500 -9Z', g, INK, .8); }
    P(c, `M-5.500 -6.500L-3.500 -5.500L-1.500 -6.500L0 -5.300L1.500 -6.500L3.500 -5.500L5.500 -6.500Q4 ${f === 2 ? -1.500 : -3} 0 ${f === 2 ? -1.500 : -3}Q-4 ${f === 2 ? -1.500 : -3} -5.500 -6.500Z`, g, INK, .8);
  },
  crab(c, l, f) {
    for (const s of [-1, 1]) for (const i of [0, 1]) { const y = (f + i) % 2 ? -.8 : 0; P(c, `M${s * (5 + i * 2)} -4L${s * (8.500 + i * 2.500)} ${y}`, 0, INK, 2.800); P(c, `M${s * (5 + i * 2)} -4L${s * (8.500 + i * 2.500)} ${y}`, 0, l.dark, 1.200); }
    for (const s of [-1, 1]) { const y = f === 2 ? -17 : -11 + (f === 1 ? -s : s); P(c, `M${s * 8} -8L${s * 10.500} ${y + 2}`, 0, INK, 3); E(c, s * 11, y, 2.900, 2.700, l.col, INK, 1.300); P(c, `M${s * 11} ${y}L${s * 13} ${y - 3}`, 0, INK, 1.300); }
    P(c, 'M-9.500 -6Q-9 -13 0 -13Q9 -13 9.500 -6Q7 -1.500 0 -1.500Q-7 -1.500 -9.500 -6Z', l.col, INK, LINE); P(c, 'M-8 -5.500Q-7.500 -10 -4 -11.500Q-5 -6 -3 -2.500Q-6.500 -3 -8 -5.500Z', l.dark); P(c, 'M3 -11Q6.500 -10 7.500 -7', 0, l.light, 1.600);
    for (const x of [-2.500, 3]) { P(c, `M${x} -12V-15`, 0, INK, 2); E(c, x, -16, 1.700, 1.800, f === 3 ? l.col : '#ffffff', INK, 1.100); if (f !== 3) E(c, x + .3, -16, .8, 1, INK); }
    P(c, f === 2 ? 'M-2 -6Q.5 -2.500 3 -6Z' : 'M-1.500 -5.500Q.5 -4 2.500 -5.500', f === 2 ? '#7a2438' : 0, INK, 1);
  },
  mask(c, l, f) {
    const e = l.extra ?? '#e04a5c', w = f === 1 ? 1.500 : 0;
    P(c, `M-8 -15Q-13 ${-12 + w} -11 ${-5 + w}L-13 ${-2 + w}M8 -15Q13 ${-12 - w} 11 ${-5 - w}L13 ${-2 - w}`, 0, INK, 4); P(c, `M-8 -15Q-13 ${-12 + w} -11 ${-5 + w}L-13 ${-2 + w}M8 -15Q13 ${-12 - w} 11 ${-5 - w}L13 ${-2 - w}`, 0, e, 2);
    P(c, 'M-8.500 -19Q0 -22 8.500 -19Q9.500 -8 5 -4Q0 -1.500 -5 -4Q-9.500 -8 -8.500 -19Z', l.col, INK, LINE); P(c, 'M-7.500 -18Q-8 -9 -4.500 -5Q-5.500 -12 -4 -19Z', l.dark); E(c, 5, -9.500, 1.500, 1, '#ff9aa6'); E(c, -4.500, -9.500, 1.500, 1, '#ff9aa6');
    for (const s of [-1, 1]) P(c, f === 3 ? `M${s * 3.500 - 1.700} -13H${s * 3.500 + 1.700}` : `M${s * 3.500 - 1.900} -12.500Q${s * 3.500} -16 ${s * 3.500 + 1.900} -12.500`, 0, INK, 1.500);
    P(c, f === 2 ? 'M-3.500 -9Q0 -2 3.500 -9Z' : 'M-3.500 -8.500Q0 -4.500 3.500 -8.500Z', '#7a2438', INK, 1); P(c, 'M0 -20.500L1.500 -18L0 -16L-1.500 -18Z', e);
  },
};
export function drawMott(c: Ctx, look: Look, f: MottFrame): void { BODY[look.body](c, look, f); }
