/**
 * The playable characters: one skeleton, twelve different bodies.
 * Units are art pixels. The origin is the ground between the feet and up is negative.
 */
import { E, INK, P, TAU, at, limb, type Ctx } from './pixel.ts';

/** West is east, mirrored when it is put on the screen. */
export type Facing = 's' | 'n' | 'e';
export type Anim = 'idle' | 'walk' | 'run' | 'attack' | 'cast' | 'hurt' | 'death' | 'victory' | 'dare';
export const ANIMS: Readonly<Record<Anim, { frames: number; fps: number; loop: boolean }>> = {
  idle: { frames: 24, fps: 8, loop: true },
  walk: { frames: 12, fps: 20, loop: true },
  run: { frames: 12, fps: 28, loop: true },
  attack: { frames: 8, fps: 36, loop: false },
  cast: { frames: 10, fps: 22, loop: false },
  hurt: { frames: 2, fps: 9, loop: false },
  death: { frames: 14, fps: 12, loop: false },
  victory: { frames: 12, fps: 16, loop: true },
  dare: { frames: 24, fps: 8, loop: true },
};

/** Size of one hero frame, and where the feet are in it. */
export const HERO_W = 64, HERO_H = 60, HERO_X = 32, HERO_Y = 52;

interface Pose {
  bob: number; turn: number; sx: number; sy: number;
  /** Feet: how far forward, how high. */
  a: [number, number]; b: [number, number];
  /** Weapon arm, 0 hanging down, PI straight up; the weapon's own angle; the lantern arm. */
  arm: number; wep: number; off: number;
  sway: number; shut: boolean; lamp: boolean; slide: number; shout: boolean;
}

/** A value between the key poses in `l`, `t` poses along. */
const between = (l: readonly number[], t: number): number => { const i = Math.min(l.length - 1, Math.floor(t)), a = l[i] ?? 0, b = l[Math.min(l.length - 1, i + 1)] ?? a; return a + (b - a) * (t - i); };

export function poseAt(anim: Anim, frame: number): Pose {
  const n = ANIMS[anim].frames, f = Math.max(0, Math.min(n - 1, frame)), u = f / n, s = Math.sin(u * TAU), c = Math.cos(u * TAU);
  const p: Pose = { bob: 0, turn: 0, sx: 1, sy: 1, a: [0, 0], b: [0, 0], arm: .5, wep: .12, off: 1.3, sway: 0, shut: false, lamp: true, slide: 0, shout: false };
  switch (anim) {
    // two slow breaths, and a blink at the end of the second; the coat and the lantern follow a little late
    case 'idle': { const w = u * 2 * TAU, late = Math.sin(w - .9); p.bob = .7 - Math.cos(w) * .7; p.arm += .05 - late * .06; p.off += late * .07; p.wep += late * .03; p.sway = .6 + late * .9; p.shut = f === 21 || f === 22; break; }
    case 'walk': p.a = [s * 3.6, Math.max(0, c) * 2.4]; p.b = [-s * 3.6, Math.max(0, -c) * 2.4]; p.bob = -Math.abs(c) * 1.2; p.arm = .5 - s * .35; p.off = 1.25 + s * .16; p.sway = 1.5 + s; p.wep = .16 + s * .08; break;
    case 'run': p.a = [s * 5.4, Math.max(0, c) * 4]; p.b = [-s * 5.4, Math.max(0, -c) * 4]; p.bob = -Math.abs(c) * 2.4; p.turn = .14; p.arm = .8 - s * .6; p.off = 1.4 + s * .22; p.sway = 4 + s; p.wep = .55; break;
    case 'attack': { const t = f / (n - 1) * 3, k = Math.round(t); p.arm = between([2.7, 2.1, .95, .5], t); p.wep = between([-.9, .35, 1.75, 1.2], t); p.turn = between([-.12, .06, .17, .08], t); p.a = [between([-1, 0, 3, 3], t), 0]; p.b = [-2, 0]; p.bob = between([0, -1, 1, 1], t); p.sway = between([0, 2, 4, 2], t); p.shout = k === 1 || k === 2; break; }
    case 'cast': { const t = f / (n - 1) * 4, k = Math.round(t); p.off = between([1.4, 2.4, 2.9, 2.9, 1.6], t); p.arm = between([.9, 1.5, 2.2, 2.2, 1], t); p.wep = between([.1, -.2, -.4, -.4, 0], t); p.bob = between([1, -1, -2, -2, 0], t); p.shut = k < 2; p.shout = k > 1 && k < 4; p.sway = between([0, 2, 3, 4, 1], t); break; }
    case 'hurt': p.turn = f ? -.12 : -.24; p.arm = 1.2; p.off = 1.4; p.shut = true; p.a = [2, 0]; p.b = [-3, 0]; p.bob = f ? 0 : 1; p.sway = -2; break;
    case 'death': { const t = f / (n - 1) * 6, k = Math.round(t); p.shut = true; p.turn = between([-.22, .1, .2, .75, 1.45, 1.52, 1.52], t); p.bob = between([0, 3, 5, 3, 0, 0, 0], t); p.sy = between([1, .92, .86, .95, 1, 1, 1], t); p.slide = between([0, 0, 0, -6, -13, -14, -14], t); p.arm = between([1.6, .8, .3, .2, .2, .1, .1], t); p.wep = between([.6, .9, 1.4, 1.2, .2, .1, .1], t); p.off = between([1.5, .7, .4, .6, .3, .2, .2], t); p.lamp = k < 5; p.shout = k === 0; break; }
    case 'victory': p.off = 2.95; p.arm = 2.5 + s * .25; p.wep = -.5 + s * .3; p.bob = -Math.max(0, s) * 4; p.a = [1, Math.max(0, s) * 1.5]; p.b = [-1, Math.max(0, s) * 1.5]; p.sway = 2 + c * 2; p.shout = true; break;
    // standing up to somebody much bigger: feet apart, the lantern held out and the weapon pointed. Breathes like 'idle'
    case 'dare': { const w = u * 2 * TAU, late = Math.sin(w - .9); p.bob = .7 - Math.cos(w) * .7; p.turn = .05; p.a = [3.4, 0]; p.b = [-3.2, 0]; p.off = 1.6 + late * .06; p.arm = 1.5 - late * .05; p.wep = .62 + late * .04; p.sway = 1.8 + late * 1.2; p.shut = f === 21 || f === 22; break; }
  }
  return p;
}

type Tone = readonly [base: string, dark: string, light: string];
/** Measurements handed to every part of a costume. */
interface M { d: Facing; hy: number; hw: number; hh: number; top: number; tw: number; leg: number; sway: number; p: Pose }
type Part = (c: Ctx, m: M) => void;

export interface Look {
  skin: string; blush: string;
  /** Leg length, torso half width and height, head half width and height. */
  leg: number; tw: number; th: number; hw: number; hh: number;
  coat: Tone; sleeve?: string; legs: string; boots: string; glove?: string;
  /** How far the coat hangs over the legs, and how much wider it is there. */
  hem: number; flare: number;
  /** 'none' floats. */
  stand?: 'none';
  arm: number; cape?: Tone; capeLen?: number;
  behind?: Part; body?: Part; hairBack?: Part; face?: Part; hat?: Part; eyes?: string;
  weapon: (c: Ctx, p: Pose) => void; lantern?: Tone; bend?: number;
  /** Seen from the side, for a wide body: how narrow it gets, how far the coat hangs, how much longer the steps are, how far out the lantern is held,
   *  and the weapon carried over the shoulder (its angle, and how far below the middle the hand is). */
  side?: { tw: number; hem: number; stride: number; reach: number; carry: number; hold: number };
}

/** Three tones for cloth. */
const cloth = (base: string, dark: string, light: string): Tone => [base, dark, light];
const WOOD = '#9a6b42', WOODD = '#6b4529', BRASS = '#d9a23f', BRASSL = '#ffe08a', STEEL = '#b9c4cc';
const RED: Tone = cloth('#e04a44', '#97283a', '#ff7f66'), LEAF: Tone = cloth('#6f9f43', '#3f6630', '#a3cf62');

/** Something in front of the head, seen from the front (x 0) or the side (pushed forward). */
const ahead = (m: M, k: number): number => m.d === 'e' ? m.hw * k : 0;

export const LOOKS = {
  /* The apprentice: small, big pointed hood, brass sparking wand. */
  wren: {
    skin: '#f0b98c', blush: '#d98b6a', leg: 5, tw: 5.2, th: 8, hw: 6.4, hh: 6, coat: RED, sleeve: '#c23b40', legs: '#4b3a4c', boots: '#5c3a2c', hem: 3, flare: 2, arm: 6.5, cape: RED, capeLen: 9,
    body(c, m) { if (m.d !== 'n') { P(c, `M-4 ${m.top + 4}H4`, 0, '#7a2433', 1); E(c, ahead(m, .2), m.top + 1.6, 1.7, 1.7, BRASSL, INK, 1); } },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .25); P(c, `M${x - 5} ${m.hy - 1}Q${x - 4} ${m.hy - 6} ${x + 1} ${m.hy - 5}Q${x + 5} ${m.hy - 5} ${x + 4.6} ${m.hy - 1}Q${x + 2} ${m.hy - 4} ${x - .5} ${m.hy - 2}Q${x - 3} ${m.hy - 3} ${x - 5} ${m.hy - 1}Z`, '#7a4a2a', 0); },
    hat(c, m) {
      const { hy, hw, hh } = m, r = hw + 2.2, t = hy - hh - 3;
      if (m.d === 'n') { P(c, `M${-r} ${hy + 6}Q${-r - 1} ${t + 3} -2 ${t}Q1 ${t - 5} 6 ${t - 7}Q5 ${t - 2} 4 ${t + 1}Q${r + 1} ${t + 4} ${r} ${hy + 6}Q0 ${hy + 9} ${-r} ${hy + 6}Z`, RED[0], INK, 1.3); P(c, `M${-r + 1} ${hy + 5}Q${-r} ${t + 5} -2 ${t + 2}Q-4 ${hy} -3 ${hy + 6}Z`, RED[1]); P(c, `M1 ${t + 3}Q2 ${hy} 1 ${hy + 6}`, 0, RED[1], 1); return; }
      if (m.d === 's') { P(c, `M${-r} ${hy + 6}Q${-r - 1.5} ${t + 3} -2 ${t}Q1 ${t - 5} 7 ${t - 6}Q5 ${t - 2} 4 ${t + 1}Q${r + 1.5} ${t + 4} ${r} ${hy + 6}Q${hw} ${hy + 8} ${hw - 1.6} ${hy + 4}Q${hw + .4} ${hy - 3} 0 ${hy - 5.4}Q${-hw - .4} ${hy - 3} ${-hw + 1.6} ${hy + 4}Q${-hw} ${hy + 8} ${-r} ${hy + 6}Z`, RED[0], INK, 1.3); P(c, `M${-r + 1} ${hy + 5}Q${-r - .4} ${t + 5} -3 ${t + 2}Q${-hw - 1} ${hy - 4} ${-hw + .4} ${hy + 5}Z`, RED[1]); P(c, `M3 ${t + 2.4}Q${r - 1} ${t + 5} ${r - 1} ${hy}`, 0, RED[2], 1.1); return; }
      P(c, `M${-r + 1} ${hy + 6}Q${-r - 1} ${t + 5} -4 ${t + 1}Q-9 ${t - 1} -12 ${t + 1 - m.sway * .4}Q-8 ${t - 5} 0 ${t - 1}Q6 ${t + 1} 6 ${hy - 4}Q1 ${hy - 4} .6 ${hy + 1}Q.6 ${hy + 4} 2 ${hy + 7}Q-4 ${hy + 9} ${-r + 1} ${hy + 6}Z`, RED[0], INK, 1.3); P(c, `M${-r + 2} ${hy + 5}Q${-r + .4} ${t + 6} -4 ${t + 3}Q-6 ${hy} -4 ${hy + 6}Z`, RED[1]); P(c, `M-1 ${t + 1.4}Q4 ${t + 2} 4.600 ${hy - 5}`, 0, RED[2], 1.1);
    },
    weapon(c) { limb(c, 0, 4, 0, -9, 1.6, BRASS); E(c, 0, -11, 2.4, 2.4, '#ff8a3d', INK, 1.1); E(c, 0, -11.4, 1, 1.2, '#fff2b8'); P(c, 'M-1.8 -7.400H1.800', 0, BRASSL, 1.4); },
  },
  /* The ferryman: a barrel of a man, oilskin hat, rope, oar. */
  bram: {
    skin: '#d99a6c', blush: '#b8704c', leg: 5, tw: 9, th: 10.5, hw: 6.8, hh: 6, coat: cloth('#c98f35', '#85571f', '#efc05f'), sleeve: '#4f6b78', legs: '#3f4a5a', boots: '#6b4a36', hem: 2.5, flare: 0, arm: 8,
    side: { tw: .7, hem: .4, stride: 1.25, reach: 3.4, carry: -.74, hold: 10 },
    body(c, m) { if (m.d === 'e') { for (const y of [3.6, 6.800]) E(c, 4.6, m.top + y, .8, .8, BRASSL); P(c, `M-4.6 ${m.top + 2}Q-1 ${m.top + 7.500} 5.4 ${m.top + 9}`, 0, INK, 3.2); P(c, `M-4.6 ${m.top + 2}Q-1 ${m.top + 7.500} 5.4 ${m.top + 9}`, 0, '#e8d8b0', 1.6); return; } if (m.d === 'n') { P(c, `M-7 ${m.top + 1}L6 ${m.top + 10}`, 0, '#e8d8b0', 2); return; } P(c, `M${ahead(m, .4)} ${m.top + 1}V${-m.leg}`, 0, '#85571f', 1.1); for (const y of [4, 7.500]) E(c, ahead(m, .4) + 2, m.top + y, .8, .8, BRASSL); P(c, `M-8 ${m.top + 2}Q0 ${m.top + 9} 8 ${m.top + 9}`, 0, INK, 3.4); P(c, `M-8 ${m.top + 2}Q0 ${m.top + 9} 8 ${m.top + 9}`, 0, '#e8d8b0', 1.7); },
    face(c, m) { if (m.d === 'n') return; if (m.d === 'e') { const y = m.hy; P(c, `M-3.4 ${y - 1.500}Q-1.6 ${y + 1.500} 1.4 ${y + 2.6}Q4.6 ${y + 1.8} 7.2 ${y + 3}Q8.6 ${y + 7} 5.4 ${y + 10.500}Q-1 ${y + 9.500} -3.8 ${y + 3}Z`, '#8a4a26', INK, 1.1); P(c, `M1 ${y + 5}L2.6 ${y + 8}M4.6 ${y + 5}L5 ${y + 8}`, 0, '#b8693a', 1); return; } const x = ahead(m, .3), y = m.hy; P(c, `M${x - 6.4} ${y}Q${x - 3} ${y + 2.6} ${x} ${y + 1.8}Q${x + 3} ${y + 2.6} ${x + 6.4} ${y}Q${x + 7} ${y + 7} ${x + 1} ${y + 11}Q${x - 7} ${y + 8} ${x - 6.4} ${y}Z`, '#8a4a26', INK, 1.1); P(c, `M${x - 3} ${y + 5}L${x - 1.500} ${y + 8}M${x + 2.4} ${y + 5}L${x + 1.4} ${y + 8}`, 0, '#b8693a', 1); P(c, `M${x - 1.600} ${y + 3.9}H${x + 1.600}`, 0, INK, 1); },
    hat(c, m) { const { hy, hw, hh } = m, y = hy - hh + (m.d === 'e' ? 1 : 2.6), b = m.d === 'e' ? -2 : 0; P(c, `M${-hw - 3 + b} ${y + 3}Q${-hw} ${y} 0 ${y - .6}Q${hw} ${y} ${hw + 2.4} ${y + 1.6}Q${hw} ${y + 3} 0 ${y + 2.4}Q${-hw} ${y + 4} ${-hw - 3 + b} ${y + 3}Z`, '#efc05f', INK, 1.2); P(c, `M${-hw + .6} ${y + .6}Q${-hw + 1} ${y - 7} 0 ${y - 7.4}Q${hw - 1} ${y - 7} ${hw - .6} ${y + .4}Q0 ${y - 1.6} ${-hw + .6} ${y + .6}Z`, '#c98f35', INK, 1.2); P(c, `M${-hw + 1.6} ${y - 1}Q${-hw + 2} ${y - 6} -1 ${y - 6.4}Q-3 ${y - 4} -3 ${y - 1.200}Z`, '#85571f'); },
    weapon(c) { limb(c, 0, 13, 0, -15, 1.8, WOOD); P(c, 'M-2.600 -14Q-3.600 -23 0 -25Q3.600 -23 2.600 -14Z', '#b98a5c', INK, 1.2); P(c, 'M0 -16V-23', 0, WOODD, 1); },
  },
  /* The firefly keeper: long and thin, wide straw hat, leaf poncho, a jar of light on the back. */
  hollis: {
    skin: '#a86f47', blush: '#85502f', leg: 8, tw: 5, th: 9, hw: 5.6, hh: 5.8, coat: LEAF, sleeve: '#e0d3a8', legs: '#7a6a4a', boots: '#4a3a2a', hem: 1, flare: 3.6, arm: 7,
    behind(c, m) { const x = m.d === 'e' ? -8 : 0, y = m.top + 3; if (m.d === 's') return; P(c, `M${x - 3.6} ${y - 4}H${x + 3.6}V${y + 5}H${x - 3.600}Z`, '#bfe8d8', INK, 1.2); P(c, `M${x - 3.8} ${y - 5}H${x + 3.8}`, 0, WOODD, 2.2); E(c, x - 1, y - .600, 1.2, 1.2, '#ffe08a'); E(c, x + 1.4, y + 2.4, 1.2, 1.2, '#fff8c8'); },
    body(c, m) { P(c, `M${-m.tw - 3.6} ${-m.leg - 1}L${-m.tw - 1.400} ${-m.leg + 2.6}L-2.600 ${-m.leg}L0 ${-m.leg + 3}L2.600 ${-m.leg}L${m.tw + 1.4} ${-m.leg + 2.6}L${m.tw + 3.6} ${-m.leg - 1}`, LEAF[0], INK, 1); P(c, `M0 ${m.top + 2}V${-m.leg}M-4 ${m.top + 5}L0 ${m.top + 7}L4 ${m.top + 5}`, 0, LEAF[1], 1); if (m.d === 's') P(c, `M-4 ${m.top}L4 ${m.top + 4}`, 0, WOODD, 1.3); },
    hairBack(c, m) { P(c, `M${-m.hw - .6} ${m.hy - 2}V${m.hy + 5}Q0 ${m.hy + 7.4} ${m.d === 'e' ? 0 : m.hw + .6} ${m.hy + 5}V${m.hy - 2}Z`, '#2f2226', INK, 1.1); },
    hat(c, m) { const y = m.hy - m.hh + 2.4; P(c, `M-13 ${y + 2}Q0 ${y - 5.4} 13 ${y + 2}Q0 ${y + 5} -13 ${y + 2}Z`, '#ecc768', INK, 1.3); P(c, `M-12 ${y + 2}Q-6 ${y - 1} -4 ${y + 3}Q-9 ${y + 3} -12 ${y + 2}Z`, '#b98d3a'); P(c, `M-5 ${y - 1}Q-4 ${y - 8.4} 0 ${y - 8.6}Q4 ${y - 8.4} 5 ${y - 1}Q0 ${y + .8} -5 ${y - 1}Z`, '#ecc768', INK, 1.2); P(c, `M-4.600 ${y - 1.900}Q0 ${y - .4} 4.600 ${y - 1.900}`, 0, '#b8452f', 2); E(c, 5, y - 3, 1.3, 1.3, '#d9ff8a', INK, .9); },
    weapon(c) { limb(c, 0, 9, 0, -9, 1.500, WOOD); E(c, 0, -14, 5, 5, '#cfe8c022', INK, 2.6); E(c, 0, -14, 5, 5, 0, '#e8dcb0', 1.3); P(c, 'M-4 -12Q-2 -5 5 -4Q3 -9 4 -12', '#e8f4dc88', '#b8c8a8', .9); E(c, 1, -13, 1.2, 1.2, '#ffe08a'); },
  },
  /* The oil mixer: ginger bun, goggled apron, a belt of bottles and burnt gloves. */
  ines: {
    skin: '#f4c9a4', blush: '#e08f74', leg: 5.500, tw: 5.6, th: 9, hw: 6.2, hh: 6, coat: cloth('#7f52b8', '#4e2f7c', '#ab84e0'), sleeve: '#e8ddcc', legs: '#4e2f7c', boots: '#3a2a30', glove: '#6b4a38', hem: 4.6, flare: 3, arm: 6.6,
    body(c, m) { if (m.d === 'n') { P(c, `M-5 ${m.top + 5}H5M0 ${m.top + 5}L-2.500 ${m.top + 10}M0 ${m.top + 5}L2.500 ${m.top + 10}`, 0, '#e2c9a0', 1.5); return; } const x = ahead(m, .22); P(c, `M${x - 3.6} ${m.top + 2}H${x + 3.6}L${x + 4.6} 0H${x - 4.6}Z`, '#e2c9a0', INK, 1); P(c, `M${x - 3} ${-3.4}L${x - .4} ${-1.600}M${x + 2} ${m.top + 5}V${m.top + 7}`, 0, '#7a5a3a', 1.4); for (const [i, k] of [['#ff7a4d', -5], ['#8fe0a0', 0], ['#6fc8f0', 5]] as const) { E(c, x + k * .9, m.top + 7.600, 1.500, 1.9, i, INK, .9); } },
    hairBack(c, m) { P(c, `M${-m.hw - 1.2} ${m.hy + 3}Q${-m.hw - 2} ${m.hy - 8} 0 ${m.hy - 8}Q${m.hw + 2} ${m.hy - 8} ${m.d === 'e' ? 2 : m.hw + 1.2} ${m.hy + 3}Z`, '#d9622c', INK, 1.2); },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .4); P(c, `M${x + 1.6} ${m.hy + 3}L${x + 3.4} ${m.hy + 1.600}`, 0, '#5a4038', 1.1); },
    hat(c, m) { const y = m.hy - m.hh, b = m.d === 'e' ? -3 : m.d === 's' ? 1 : 0; E(c, b, y - 3.4, 4.4, 4, '#d9622c', INK, 1.2); P(c, `M${b - 2.600} ${y - 2.4}Q${b - 2} ${y - 5.6} ${b + 1} ${y - 5.6}`, 0, '#ff9a5c', 1.1); P(c, `M${b - 7} ${y - 6}L${b + 6} ${y - 1.600}`, 0, INK, 2.6); P(c, `M${b - 7} ${y - 6}L${b + 6} ${y - 1.600}`, 0, BRASSL, 1.1); if (m.d === 'n') { P(c, `M${-m.hw} ${m.hy + 3}Q${-m.hw - 1.6} ${y} 0 ${y - .6}Q${m.hw + 1.6} ${y} ${m.hw} ${m.hy + 3}Q0 ${m.hy + 5} ${-m.hw} ${m.hy + 3}Z`, '#d9622c'); P(c, `M-3 ${m.hy + 2}Q-3 ${y + 3} 0 ${y + 1}M3 ${m.hy + 2}Q3 ${y + 3} 1 ${y + 1}`, 0, '#a3441c', 1); return; } P(c, `M${-m.hw - .4} ${m.hy + .6}Q${-m.hw - 1} ${y - 1} 0 ${y - 1.2}Q${m.hw + 1} ${y - 1} ${m.hw + .4} ${m.hy - .6}Q${m.hw - 1} ${m.hy - 3.600} 1 ${m.hy - 3}Q-3 ${m.hy - 3.400} ${-m.hw - .4} ${m.hy + .6}Z`, '#d9622c', INK, 1.1); },
    weapon(c) { P(c, 'M-1.800 -1V-5H1.800V-1Q6 1 5 6Q4 9.400 0 9.400Q-4 9.400 -5 6Q-6 1 -1.800 -1Z', '#bfe0d8', INK, 1.2); P(c, 'M-4.400 4Q0 2.400 4.400 4Q4.600 8.400 0 8.400Q-4.600 8.400 -4.400 4Z', '#ff7a4d'); P(c, 'M-1.400 -5.600H1.400', 0, '#b98a5c', 2.2); P(c, 'M0 -7Q3 -9 1 -12', 0, '#ffab2e', 1.6); },
  },
  /* The storm catcher: cropped white hair on end, copper goggles, a coil on the back. */
  odile: {
    skin: '#8a5636', blush: '#6b3d24', leg: 7, tw: 5, th: 8.6, hw: 6, hh: 5.8, coat: cloth('#3f86b8', '#24527c', '#7cc4e8'), legs: '#2c3448', boots: '#7a4a2e', glove: '#c9742a', hem: .6, flare: .6, arm: 6.6,
    behind(c, m) { const x = m.d === 'e' ? -7 : m.d === 's' ? 5 : 0, y = m.top; P(c, `M${x - 3} ${y + 8}V${y}H${x + 3}V${y + 8}Z`, '#c9742a', INK, 1.2); limb(c, x, y, x, y - 13, 1.200, '#d98a4a'); for (const j of [2, 5, 8]) P(c, `M${x - 2.600} ${y - j}H${x + 2.600}`, 0, '#ffb870', 1.2); E(c, x, y - 15, 2, 2, '#c9f6ff', INK, 1); if (m.sway > 2) P(c, `M${x + 1} ${y - 16}L${x + 5} ${y - 19}L${x + 4} ${y - 16.500}L${x + 8} ${y - 18}`, 0, '#fff', 1); },
    body(c, m) { if (m.d === 'n') return; const x = ahead(m, .3); P(c, `M${x - 4.4} ${m.top + 1}L${x} ${m.top + 6}L${x + 4.4} ${m.top + 1}`, 0, '#e8f4f8', 1.7); P(c, `M${x} ${m.top + 6}V${-m.leg}`, 0, '#24527c', 1); P(c, `M-5 ${-m.leg - 1.600}H5`, 0, '#7a4a2e', 1.9); },
    hat(c, m) { const { hy, hw, hh } = m, y = hy - hh, f = m.d === 'e' ? 1 : 0; P(c, `M${-hw - 1} ${hy + (m.d === 'n' ? 4 : 0)}L${-hw - 3.6} ${y + 2}L${-hw} ${y + 1.6}L${-hw - 1} ${y - 4}L-2.400 ${y - .6}L0 ${y - 6.6}L2.400 ${y - 1}L${hw + 1} ${y - 4.4}L${hw} ${y + 1}L${hw + 3.4} ${y + 1.6}L${hw + 1 - f} ${hy + (m.d === 'n' ? 4 : -1)}Q${hw - 1} ${m.d === 'n' ? hy + 5 : hy - 4} 0 ${m.d === 'n' ? hy + 5.600 : hy - 4}Q${-hw + 1} ${m.d === 'n' ? hy + 5 : hy - 4} ${-hw - 1} ${hy + (m.d === 'n' ? 4 : 0)}Z`, '#eaf2f4', INK, 1.2); P(c, `M${-hw} ${y + 3}L-3 ${y + 1.600}M-1 ${y + 1}L.5 ${y - 3}`, 0, '#a8bcc8', 1.1); P(c, `M${-hw - .6} ${y + 5}Q0 ${y + 3.600} ${hw + .6} ${y + 5}`, 0, INK, 3.2); P(c, `M${-hw - .6} ${y + 5}Q0 ${y + 3.600} ${hw + .6} ${y + 5}`, 0, '#7a4a2e', 1.4); if (m.d === 'n') return; for (const x of m.d === 'e' ? [3.6] : [-2.8, 2.8]) { E(c, x, y + 4.600, 2.3, 2.2, '#c9742a', INK, 1); E(c, x, y + 4.600, 1.2, 1.2, '#c9f6ff'); } },
    weapon(c) { limb(c, 0, 5, 0, -7, 1.4, '#c9742a'); P(c, 'M-3.400 -16H3.400V-7Q0 -5.400 -3.400 -7Z', '#2f5a72', INK, 1.2); P(c, 'M-3.800 -16.600H3.800', 0, '#c9742a', 2); P(c, 'M1.200 -14.400L-1.600 -11.400H1L-1 -8.400', 0, '#fff2a0', 1.2); },
  },
  /* The supper keeper: round as a pudding, flowered bonnet, apron, the big ladle. */
  posy: {
    skin: '#f7cfae', blush: '#f08f86', leg: 4, tw: 8, th: 9.500, hw: 7, hh: 6.2, coat: cloth('#e07f9f', '#a34c70', '#ffb3c8'), legs: '#a34c70', boots: '#6b3a4a', hem: 3.4, flare: 2.6, arm: 6,
    body(c, m) { if (m.d === 'n') { P(c, `M-7 ${m.top + 5}H7`, 0, '#fff6ea', 1.6); P(c, `M0 ${m.top + 5}Q-6 ${m.top + 2} -5 ${m.top + 7}ZM0 ${m.top + 5}Q6 ${m.top + 2} 5 ${m.top + 7}Z`, '#fff6ea', INK, .9); return; } const x = ahead(m, .22); P(c, `M${x - 4} ${m.top + 1.600}H${x + 4}L${x + 6} -1.400Q${x} .6 ${x - 6} -1.400Z`, '#fff6ea', INK, 1); P(c, `M${x - 3} -5H${x + 3}V-2.600H${x - 3}Z`, 0, '#d8c4b4', 1); P(c, `M${x - 3.6} ${m.top + 5}H${x + 3.6}`, 0, '#d8c4b4', 1); },
    hairBack(c, m) { P(c, `M${-m.hw - .6} ${m.hy}V${m.hy + 5}Q0 ${m.hy + 7} ${m.d === 'e' ? 0 : m.hw + .6} ${m.hy + 5}V${m.hy}Z`, '#8a5a34', INK, 1.1); },
    face(c, m) { if (m.d === 'n') return; for (const s of m.d === 'e' ? [1] : [-1, 1]) E(c, s * m.hw * .62, m.hy + 2.6, 1.500, 1, '#f08f86'); },
    hat(c, m) { const { hy, hw, hh } = m, y = hy - hh; if (m.d === 'e') P(c, `M${-hw - 2} ${hy + 4}Q${-hw - 4} ${y - 3} 0 ${y - 3}Q${hw + 1} ${y - 2} ${hw + 2.6} ${hy - 4}Q2 ${hy - 5} 1 ${hy + 1}Q0 ${hy + 5} ${-hw - 2} ${hy + 4}Z`, '#fff6ea', INK, 1.3); else P(c, `M${-hw - 2} ${hy + 4}Q${-hw - 4} ${y - 3.600} 0 ${y - 3.600}Q${hw + 4} ${y - 3.600} ${hw + 2} ${hy + 4}${m.d === 'n' ? `Q0 ${hy + 7}` : `Q${hw + .6} ${hy - 5} 0 ${hy - 5}Q${-hw - .6} ${hy - 5}`} ${-hw - 2} ${hy + 4}Z`, '#fff6ea', INK, 1.3); P(c, `M${-hw - 1} ${hy + 1}Q${-hw - 1.4} ${y} -3 ${y - 1.4}`, 0, '#d8c4b4', 1.4); for (const [x, q, k] of [[-5, -.6, '#ff6a7a'], [-1, -2.6, '#ffd25c'], [3.6, -1.900, '#8fb8ff'], [7, 1, '#ff6a7a']] as const) { E(c, x, y + q, 2, 2, k, INK, .9); E(c, x, y + q, .7, .7, '#fff8dc'); } if (m.d === 's') P(c, `M-2.500 ${hy + 7}L0 ${hy + 8.4}L2.500 ${hy + 7}`, 0, '#ff6a7a', 1.7); },
    weapon(c) { limb(c, 0, 5, 0, -11, 1.5, STEEL); P(c, 'M-4.600 -14.600H4.600Q4.600 -9 0 -9Q-4.600 -9 -4.600 -14.600Z', STEEL, INK, 1.2); P(c, 'M-3 -13.400H3', 0, '#ffb45c', 1.6); },
  },
  /* The old post cutter: bent double under a very tall hat, with a beard to his belt. */
  fenn: {
    skin: '#e0b896', blush: '#c08a70', leg: 4, tw: 6, th: 9, hw: 5.6, hh: 5.400, coat: cloth('#7f8d9a', '#525e6c', '#b0bdc8'), legs: '#3f4854', boots: '#3a3036', hem: 4, flare: 2.4, arm: 6.600, bend: .16,
    body(c, m) { if (m.d === 'n') return; const x = ahead(m, .3); P(c, `M${-m.tw} ${m.top + 8}H${m.tw}`, 0, '#7a5a3a', 1.900); E(c, x, m.top + 8, 1.300, 1.3, BRASSL); },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .4), y = m.hy; P(c, `M${x - 5} ${y + .6}Q${x - 2} ${y + 3} ${x} ${y + 2.200}Q${x + 2} ${y + 3} ${x + (m.d === 'e' ? 3 : 5)} ${y + .6}Q${x + 5} ${y + 9} ${x + 1} ${y + 15 + m.sway * .3}Q${x - 5} ${y + 9} ${x - 5} ${y + .6}Z`, '#f4f1e6', INK, 1.1); P(c, `M${x - 2.600} ${y + 5}Q${x - 2} ${y + 9} ${x} ${y + 12}M${x + 2} ${y + 5}Q${x + 2} ${y + 8} ${x + 1} ${y + 10}`, 0, '#c4c8c4', 1); P(c, `M${x - 3.6} ${y - 1.700}L${x - 1.200} ${y - 1.200}M${x + 1.200} ${y - 1.200}L${x + 3.6} ${y - 1.700}`, 0, '#f4f1e6', 1.4); },
    hat(c, m) { const y = m.hy - m.hh + 2.4, s = m.d === 'e' ? -1 : 1, q = m.sway * .5; P(c, `M-10 ${y + 2.4}Q0 ${y - 2} 10 ${y + 1.6}Q0 ${y + 4.6} -10 ${y + 2.4}Z`, '#525e6c', INK, 1.2); P(c, `M-5.600 ${y}Q-4 ${y - 9} ${s * 1} ${y - 15}Q${s * 5} ${y - 19} ${s * 10} ${y - 17 + q}Q${s * 6} ${y - 14} ${s * 4.6} ${y - 10}Q5.600 ${y - 5} 5.600 ${y}Q0 ${y + 1.600} -5.600 ${y}Z`, '#6b7884', INK, 1.3); P(c, `M-4.600 ${y - .6}Q-3 ${y - 8} 0 ${y - 13}Q-1 ${y - 5} -1.600 ${y}Z`, '#525e6c'); P(c, `M-5.200 ${y - 1.500}Q0 ${y} 5.200 ${y - 1.500}`, 0, '#c9a45c', 1.7); P(c, `M1 ${y - 7}L4 ${y - 6}`, 0, '#8d9aa6', 1.2); },
    weapon(c) { limb(c, 0, 5, 0, -5, 1.600, WOOD); P(c, 'M-.8 -5Q-2 -15 -10 -16Q-3 -20 3 -14Q6 -10 1.400 -4.600Z', '#dfe8ea', INK, 1.2); P(c, 'M-7 -16.600Q0 -17 2.600 -11', 0, '#fff', 1); },
  },
  /* The clock mender: top hat with the hour on it, tailcoat, monocle, the minute hand for a spear. */
  tock: {
    skin: '#c98d63', blush: '#a3664a', leg: 7.6, tw: 5.2, th: 9.6, hw: 5.600, hh: 5.8, coat: cloth('#2f8a7c', '#1a5550', '#62c0aa'), legs: '#3a3148', boots: '#241c28', glove: '#f4efe0', hem: 0, flare: 0, arm: 7,
    behind(c, m) { const y = -m.leg - 2; if (m.d === 's') return; const x = m.d === 'e' ? -3 : 0; P(c, `M${x - 4.400} ${y}L${x - 5 - m.sway * .4} ${y + 7}L${x - 1} ${y + 5}L${x} ${y + 1}L${x + (m.d === 'e' ? 0 : 1)} ${y + 5}L${x + (m.d === 'e' ? 1 : 5)} ${y + 7}L${x + (m.d === 'e' ? 2 : 4.400)} ${y}Z`, '#1a5550', INK, 1.1); },
    body(c, m) { if (m.d === 'n') { P(c, `M0 ${m.top + 1}V${-m.leg}`, 0, '#1a5550', 1.1); return; } const x = ahead(m, .3); P(c, `M${x - 3} ${m.top}L${x} ${m.top + 6.600}L${x + 3} ${m.top}Z`, '#f4efe0', INK, .9); P(c, `M${x - 2} ${m.top + 1.400}L${x + 2} ${m.top + 3.4}M${x + 2} ${m.top + 1.400}L${x - 2} ${m.top + 3.4}`, 0, '#c23b40', 1.4); P(c, `M${x - 1} ${m.top + 8}Q${x + 2} ${m.top + 10} ${x + 4.600} ${m.top + 7}`, 0, BRASSL, 1); for (const s of m.d === 'e' ? [-1] : [-1, 1]) { E(c, s * (m.tw + .6), m.top + 1.4, 2.600, 2.400, BRASS, INK, 1); E(c, s * (m.tw + .6), m.top + 1.4, .9, .9, '#7a5320'); } },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .3), y = m.hy; P(c, `M${x} ${y + 2.4}Q${x - 2} ${y + 1.600} ${x - 4.400} ${y + 3.600}Q${x - 2} ${y + 4.400} ${x} ${y + 3.200}Q${x + 2} ${y + 4.400} ${x + 4.400} ${y + 3.600}Q${x + 2} ${y + 1.600} ${x} ${y + 2.4}Z`, '#3a2a26'); const g = m.d === 'e' ? 3 : 2.5; E(c, g, y + .3, 2.100, 2.300, '#dff6ff55', BRASSL, 1); },
    hairBack(c, m) { P(c, `M${-m.hw - .4} ${m.hy - 2}V${m.hy + 2.600}Q0 ${m.hy + 5} ${m.d === 'e' ? -1 : m.hw + .4} ${m.hy + 2.6}V${m.hy - 2}Z`, '#3a2a26', INK, 1); },
    hat(c, m) { const y = m.hy - m.hh + 1.800; P(c, `M-9 ${y + 1.400}Q0 ${y - 1.400} 9 ${y + 1}Q0 ${y + 3.600} -9 ${y + 1.400}Z`, '#33283e', INK, 1.2); P(c, `M-5.400 ${y}L-6.400 ${y - 13}Q0 ${y - 15.4} 6.400 ${y - 13}L5.400 ${y}Q0 ${y + 1.400} -5.400 ${y}Z`, '#4a3a58', INK, 1.3); P(c, `M-4.600 ${y - .6}L-5.400 ${y - 12}H-2.600V${y - .200}Z`, '#33283e'); P(c, `M-5.300 ${y - 1.700}Q0 ${y - .3} 5.300 ${y - 1.700}`, 0, '#c23b40', 1.900); if (m.d === 'n') return; const x = m.d === 'e' ? 2 : 0; E(c, x, y - 7.200, 3.900, 3.900, BRASS, INK, 1.1); E(c, x, y - 7.200, 2.700, 2.700, '#fff8e0'); P(c, `M${x} ${y - 9}V${y - 7.200}H${x + 1.600}`, 0, INK, 1); },
    weapon(c) { limb(c, 0, 12, 0, -10, 1.500, '#4a4058'); P(c, 'M0 -21L3.600 -12.400L0 -9.600L-3.600 -12.400Z', '#5c5270', INK, 1.2); P(c, 'M0 -19V-11', 0, '#a89cc8', 1); E(c, 0, -7.400, 2.200, 2.200, BRASS, INK, 1); },
  },
  /* The box runner: tricorn and plume, long braids, gold-trimmed coat, a sparklock pistol. */
  sable: {
    skin: '#6b4128', blush: '#4f2c1a', leg: 7, tw: 5.400, th: 9.4, hw: 5.8, hh: 5.8, coat: cloth('#3c4488', '#23285a', '#6f7ad0'), legs: '#c9b48a', boots: '#33222a', hem: 4, flare: 2.6, arm: 6.800,
    body(c, m) { const g = '#e8bb4a'; if (m.d === 'n') { P(c, `M0 ${m.top + 6}V-3M-4 ${-m.leg - 2}H4`, 0, g, 1.1); return; } const x = ahead(m, .35); P(c, `M${x - 1.800} ${m.top}L${x - 2.400} -3.400M${x + 1.800} ${m.top}L${x + 2.400} -3.400`, 0, g, 1.2); P(c, `M${x - 1} ${m.top + 1}H${x + 1}V-4H${x - 1}Z`, '#f0e4cc'); for (const y of [3, 6]) for (const s of [-1, 1]) E(c, x + s * 3.6, m.top + y, .7, .7, BRASSL); P(c, `M-6 ${-m.leg - 1.200}H6`, 0, '#7a2f3a', 2); },
    hairBack(c, m) { const y = m.hy; P(c, `M${-m.hw - 1} ${y - 3}Q${-m.hw - 3} ${y + 4} ${-m.hw - .4} ${y + 9 + m.sway * .2}L${-m.hw + 2} ${y + 8}V${y}Z`, '#251a20', INK, 1.1); if (m.d !== 'e') P(c, `M${m.hw + 1} ${y - 3}Q${m.hw + 3} ${y + 4} ${m.hw + .4} ${y + 9}L${m.hw - 2} ${y + 8}V${y}Z`, '#251a20', INK, 1.1); for (const s of m.d === 'e' ? [-1] : [-1, 1]) E(c, s * (m.hw + .2), y + 8.600, 1, 1, BRASSL); if (m.d === 'n') P(c, `M${-m.hw} ${y}Q0 ${y + 13} ${m.hw} ${y}Z`, '#251a20', INK, 1.1); },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .3); P(c, `M${x - 5.400} ${m.hy + 1.900}Q${x} ${m.hy + 3} ${x + (m.d === 'e' ? 3.600 : 5.4)} ${m.hy + 1.900}Q${x + 4} ${m.hy + 6} ${x} ${m.hy + 7.600}Q${x - 4} ${m.hy + 6} ${x - 5.400} ${m.hy + 1.900}Z`, '#b8303c', INK, 1); P(c, `M${x - 2} ${m.hy + 4}L${x} ${m.hy + 5.600}`, 0, '#7a1f2c', 1); },
    hat(c, m) { const y = m.hy - m.hh + 1.800; P(c, `M-2 ${y - 5}Q-11 ${y - 6} -13 ${y - 14 - m.sway * .3}Q-5 ${y - 15} -.6 ${y - 7}Z`, '#e04a44', INK, 1.1); P(c, `M-10 ${y - 9}Q-6 ${y - 7} -3 ${y - 4}`, 0, '#ff9a86', 1); P(c, `M-11.500 ${y - 3.6}Q-6 ${y - 6} 0 ${y - 7.500}Q6 ${y - 6} 11.500 ${y - 3.6}Q8 ${y + 1.600} 0 ${y + 2.6}Q-8 ${y + 1.600} -11.500 ${y - 3.6}Z`, '#23285a', INK, 1.3); P(c, `M-10.400 ${y - 3}Q-5 ${y + .6} 0 ${y + .9}Q5 ${y + .6} 10.400 ${y - 3}`, 0, '#e8bb4a', 1.300); P(c, `M-5 ${y - 3}Q0 ${y - 5.4} 5 ${y - 3}`, 0, '#3c4488', 1.500); },
    weapon(c) { P(c, 'M-1.600 3L-1 -3H2V3Z', '#7a4a2e', INK, 1.1); limb(c, .5, -3, .5, -10, 1.900, STEEL); P(c, 'M-1.400 -10.600H2.400', 0, BRASSL, 1.700); P(c, 'M-1.600 -3.600L-3.600 -5.600', 0, BRASS, 1.500); },
  },
  /* A hollow who remembered: bark and pale cloth, antler branches in leaf, no feet at all. */
  alder: {
    skin: '#dfe6d6', blush: '#b8c4ae', leg: 6, tw: 6, th: 10, hw: 6.200, hh: 7, coat: cloth('#c9d2c0', '#8a9a90', '#f2f6ea'), sleeve: '#7a6248', legs: '#8a9a90', boots: '#8a9a90', glove: '#7a6248', hem: 4, flare: 1.500, stand: 'none', arm: 8, eyes: '#9ff0b0',
    behind(c, m) { const y = m.hy - m.hh + 2; for (const s of [-1, 1]) { const d = `M${s * 3} ${y}Q${s * 5} ${y - 7} ${s * 10} ${y - 9}M${s * 5} ${y - 5}Q${s * 4} ${y - 10} ${s * 6} ${y - 14}M${s * 8} ${y - 8}L${s * 13} ${y - 13}`; P(c, d, 0, INK, 3.4); P(c, d, 0, '#8a6a48', 1.500); for (const [x, q] of [[10, -9.500], [6, -14.500], [13, -13.500]] as const) E(c, s * x, y + q, 1.900, 1.200, '#8fc46a', INK, .9, s * -.5); } },
    body(c, m) { const x = ahead(m, .2); P(c, `M${x - 3} ${m.top + 2}Q${x} ${m.top + 5} ${x - 1} ${m.top + 10}M${x + 3} ${m.top + 3}Q${x + 2} ${m.top + 6} ${x + 3} ${m.top + 9}`, 0, '#8a9a90', 1); if (m.d !== 'n') { E(c, x, m.top + 5.500, 2.400, 2.900, '#3f5a48', INK, 1); E(c, x, m.top + 5.500, 1.200, 1.700, '#bfffb8'); } P(c, `M-7 ${m.top + 1.500}Q0 ${m.top + 4} 7 ${m.top + 1.500}`, 0, '#6f9f43', 2.200); },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .3); P(c, `M${x} ${m.hy - 6}L${x + 1} ${m.hy - 3}`, 0, '#8a9a90', 1); E(c, x, m.hy + 4, 1.300, 1.500, INK); },
    weapon(c) { P(c, 'M0 8Q2 0 0 -7Q-2 -11 1 -15', 0, INK, 3.900); P(c, 'M0 8Q2 0 0 -7Q-2 -11 1 -15', 0, '#8a6a48', 2); P(c, 'M0 -7Q5 -8 6 -12M.6 -15Q-4 -15 -5 -18', 0, '#8a6a48', 1.500); E(c, 6, -13, 2, 1.400, '#8fc46a', INK, .9); E(c, -5, -19, 2, 1.400, '#8fc46a', INK, .9); E(c, 1.400, -17, 2, 2.200, '#d9ff9a', INK, 1); },
  },
  /* The Blood Reaper: bone mask, spined shoulders, a scythe taller than its owner. */
  morrow: {
    skin: '#ece2cf', blush: '#c9b89c', leg: 7, tw: 7, th: 10, hw: 5.800, hh: 6, coat: cloth('#3a2030', '#22121e', '#6b3348'), sleeve: '#22121e', legs: '#22121e', boots: '#5c1f2c', glove: '#ece2cf', hem: 3.400, flare: 1.500, arm: 7.500, cape: cloth('#a3203a', '#661226', '#d8465a'), capeLen: 13, eyes: '#ff3d4a',
    body(c, m) { if (m.d !== 'n') { const x = ahead(m, .25); for (const y of [2, 4.600, 7.200]) P(c, `M${x - 4 + y * .2} ${m.top + y}Q${x} ${m.top + y + 1.800} ${x + 4 - y * .2} ${m.top + y}`, 0, '#d8cbb2', 1.200); P(c, `M-6 ${-m.leg - .6}H6`, 0, '#a3203a', 1.900); } for (const s of m.d === 'e' ? [-1] : [-1, 1]) { P(c, `M${s * 3} ${m.top + 2.400}Q${s * 6} ${m.top - 3} ${s * 10} ${m.top + 2.600}Z`, '#7f8c98', INK, 1.2); P(c, `M${s * 6} ${m.top - .8}L${s * 8.600} ${m.top - 6}L${s * 8.800} ${m.top + 1}Z`, '#d8cbb2', INK, 1); } },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .35), y = m.hy; P(c, `M${x - 4.800} ${y - 3}Q${x} ${y - 5} ${x + 4.800} ${y - 3}L${x + 4} ${y + 2.500}L${x + 2} ${y + 3}L${x + 1.800} ${y + 6}H${x - 1.800}L${x - 2} ${y + 3}L${x - 4} ${y + 2.500}Z`, '#ece2cf', INK, 1); for (const s of m.d === 'e' ? [.700] : [-1, 1]) { E(c, x + s * 2.200, y + .2, 1.700, 1.900, INK); E(c, x + s * 2.200, y + .4, .9, 1, '#ff3d4a'); } P(c, `M${x - .9} ${y + 4}V${y + 6}M${x + .9} ${y + 4}V${y + 6}`, 0, INK, .8); },
    hat(c, m) { const { hy, hw, hh } = m, r = hw + 2.200, t = hy - hh - 2; if (m.d === 'n') { P(c, `M${-r} ${hy + 6}Q${-r - 1} ${t + 2} 0 ${t - 4}Q${r + 1} ${t + 2} ${r} ${hy + 6}Q0 ${hy + 9} ${-r} ${hy + 6}Z`, '#3a2030', INK, 1.3); P(c, `M0 ${t - 2}V${hy + 6}`, 0, '#22121e', 1.200); return; } if (m.d === 's') { P(c, `M${-r} ${hy + 6}Q${-r - 1.500} ${t + 2} 0 ${t - 5}Q${r + 1.500} ${t + 2} ${r} ${hy + 6}Q${hw} ${hy + 7} ${hw - 1} ${hy + 3}Q${hw} ${hy - 4} 0 ${hy - 6}Q${-hw} ${hy - 4} ${-hw + 1} ${hy + 3}Q${-hw} ${hy + 7} ${-r} ${hy + 6}Z`, '#3a2030', INK, 1.3); P(c, `M2 ${t - 1}Q${r - .6} ${t + 4} ${r - 1} ${hy + 1}`, 0, '#6b3348', 1.200); return; } P(c, `M${-r + 1} ${hy + 6}Q${-r - 1} ${t + 3} -2 ${t - 1}Q4 ${t - 4} 8 ${hy - 5}Q3 ${hy - 6} 1.200 ${hy - 1}Q.8 ${hy + 4} 1 ${hy + 7}Q-4 ${hy + 8} ${-r + 1} ${hy + 6}Z`, '#3a2030', INK, 1.3); P(c, `M0 ${t}Q4 ${t} 6 ${hy - 6}`, 0, '#6b3348', 1.200); },
    weapon(c) { limb(c, 0, 14, 0, -17, 1.700, '#5c4a42'); P(c, 'M-1.500 -16Q8 -21 16 -10Q8 -15 -1 -11.600Z', '#d8e0e4', INK, 1.300); P(c, 'M1 -15Q8 -18 13 -13', 0, '#fff', 1); P(c, 'M4 -13.400Q8 -14 11 -12', 0, '#e04a5c', 1.300); E(c, 0, -14, 1.900, 1.900, '#a3203a', INK, 1); },
  },
  /* Corin Pell, the first lamplighter, with the snuffer lifted off at last. */
  corin: {
    skin: '#e8c8ae', blush: '#c79a84', leg: 8.600, tw: 5.600, th: 10.500, hw: 5.600, hh: 6, coat: cloth('#4a3568', '#2c1d42', '#7d62a8'), legs: '#2c1d42', boots: '#1f1628', glove: '#f1e6d6', hem: 6, flare: 2.400, arm: 7.600, cape: cloth('#2c1d42', '#1c1230', '#4a3568'), capeLen: 14, lantern: cloth('#e8bb4a', '#8a6424', '#fff2b8'),
    body(c, m) { const g = '#e0b04a'; if (m.d === 'n') return; const x = ahead(m, .3); P(c, `M${x} ${m.top + 1}V-3`, 0, g, 1.200); for (const y of [3, 6, 9]) P(c, `M${x - 2.200} ${m.top + y}H${x + 2.200}`, 0, g, 1); P(c, `M-5.500 ${m.top + 1}Q0 ${m.top + 4.500} 5.500 ${m.top + 1}Q0 ${m.top - 2} -5.500 ${m.top + 1}Z`, '#c9a45c', INK, 1.1); },
    behind(c, m) { if (m.d === 's') return; const x = m.d === 'e' ? -7 : 0, y = m.top + 3; P(c, `M${x - 5} ${y + 5}Q${x - 1.500} ${y + 1} ${x - .8} ${y - 6}H${x + .8}Q${x + 1.500} ${y + 1} ${x + 5} ${y + 5}Q${x} ${y + 7} ${x - 5} ${y + 5}Z`, '#c9a45c', INK, 1.2); },
    hairBack(c, m) { const y = m.hy; P(c, `M${-m.hw - 1} ${y - 3}Q${-m.hw - 2.500} ${y + 5} ${-m.hw} ${y + 10}Q0 ${y + (m.d === 'n' ? 13 : 8)} ${m.d === 'e' ? 0 : m.hw} ${y + 10}Q${m.d === 'e' ? 1 : m.hw + 2.500} ${y + 5} ${m.hw + (m.d === 'e' ? -2 : 1)} ${y - 3}Z`, '#d8d4dc', INK, 1.1); },
    face(c, m) { if (m.d === 'n') return; const x = ahead(m, .4); P(c, `M${x - 3.900} ${m.hy + 2.400}L${x - 2.500} ${m.hy + 3.400}M${x + 2.500} ${m.hy + 3.400}L${x + (m.d === 'e' ? 2.600 : 3.900)} ${m.hy + 2.400}`, 0, '#c79a84', .9); P(c, `M${x - 1.500} ${m.hy + 4.200}H${x + 1.500}`, 0, '#8a5a50', 1); },
    hat(c, m) { const { hy, hw, hh } = m, y = hy - hh; if (m.d === 'n') { P(c, `M${-hw - 1} ${hy + 5}Q${-hw - 1.500} ${y - 1.600} 0 ${y - 1.900}Q${hw + 1.500} ${y - 1.600} ${hw + 1} ${hy + 5}Q0 ${hy + 9} ${-hw - 1} ${hy + 5}Z`, '#d8d4dc', INK, 1.1); P(c, `M-2 ${y + 1}Q-3 ${hy} -2 ${hy + 7}M2.500 ${y + 1}Q3 ${hy} 2 ${hy + 7}`, 0, '#a49cb0', 1); return; } P(c, `M${-hw - .8} ${hy + 2}Q${-hw - 1.500} ${y - 1.900} 0 ${y - 2}Q${hw + 1.500} ${y - 1.900} ${hw + .8} ${hy + (m.d === 'e' ? -2 : 2)}Q${hw} ${hy - 3} 1.500 ${hy - 4.400}Q-3 ${hy - 3.400} ${-hw - .8} ${hy + 2}Z`, '#d8d4dc', INK, 1.1); P(c, `M-3 ${y + 1.600}Q-4.500 ${y + 3} ${-hw + .4} ${hy - 1}`, 0, '#a49cb0', 1); P(c, `M${-hw - .4} ${y + 2.400}Q0 ${y + .6} ${hw + .4} ${y + 2.400}`, 0, '#e0b04a', 1.300); },
    weapon(c) { limb(c, 0, 13, 0, -16, 1.500, '#3a3148'); P(c, 'M0 -16Q0 -20 4 -20', 0, INK, 3.200); P(c, 'M0 -16Q0 -20 4 -20', 0, '#c9a45c', 1.500); P(c, 'M1.800 -12.500Q3.500 -15 3.700 -18.500H4.600Q4.800 -15 6.500 -12.500Q4 -11.500 1.800 -12.500Z', '#c9a45c', INK, 1); },
  },
} satisfies Record<string, Look>;
export type HeroId = keyof typeof LOOKS;

function lantern(c: Ctx, tone: Tone, on: boolean): void {
  P(c, 'M0 0V2', 0, INK, 2);
  P(c, 'M-2.600 3.400H2.600V9H-2.600Z', on ? '#ffe9a8' : '#4a5a60', INK, 1.200);
  if (on) E(c, 0, 6.400, 1.100, 1.700, '#ffffff');
  P(c, 'M-3 3.200L0 .8L3 3.200Z', tone[0], INK, 1);
  P(c, 'M-3 9.400H3', 0, tone[1], 1.400);
}

/** Whether the weapon rests on the shoulder. */
const carried = (d: Facing, anim: Anim, s?: Look['side']): boolean => d === 'e' && !!s && (anim === 'idle' || anim === 'walk' || anim === 'run');

/** Seen from the side the lantern leads the way and the weapon trails, so the face stays clear. */
function held(p: Pose, d: Facing, anim: Anim, s?: Look['side']): Pose {
  if (d === 'e' && s) { p.a[0] *= s.stride; p.b[0] *= s.stride; if (carried(d, anim, s)) { p.arm = .62 + (p.arm - .5) * .3; p.wep = s.carry + (p.wep - .16) * .25; p.off += .4; return p; } }
  if (d === 'e' && (anim === 'idle' || anim === 'walk' || anim === 'run')) { p.arm = -.95 + (p.arm - .5) * .6; p.wep = anim === 'run' ? -.75 : -.42; p.off += .1; }
  return p;
}

/** Draws a hero standing on (0, 0). */
export function drawHero(c: Ctx, id: HeroId, d: Facing, anim: Anim = 'idle', frame = 0, armed = true): void {
  const L: Look = LOOKS[id], S = d === 'e' ? L.side : undefined, p = held(poseAt(anim, frame), d, anim, S), float = L.stand === 'none' ? 3 + Math.sin(frame / ANIMS[anim].frames * TAU) * 1.500 : 0;
  c.save();
  c.translate(p.slide, 0);
  if (anim === 'death' && d !== 'e') { c.rotate(p.turn * (d === 's' ? 1 : -1)); } else if (d === 'e' || anim === 'hurt') c.rotate(p.turn);
  if (L.bend && d === 'e' && anim !== 'death') c.transform(1, 0, -L.bend, 1, 0, 0);
  c.scale(p.sx, p.sy);
  const legs = Math.max(1.500, L.leg - Math.max(0, p.bob) * .5), up = p.bob - float;
  const m: M = { d, leg: L.leg, tw: L.tw, hw: L.hw, hh: L.hh, top: -(L.leg + L.th), hy: -(L.leg + L.th + L.hh - 1.500), sway: p.sway, p };
  const { tw } = m, side = d === 'e', torso = side ? tw * (S?.tw ?? .78) : tw, hemLen = S?.hem ?? L.hem, reach = -torso * .1 + (S?.reach ?? 0) + (anim === 'dare' ? 4.5 : 0), rests = carried(d, anim, S);

  // legs
  const leg = (f: [number, number], x: number, dark: boolean): void => {
    if (L.stand === 'none') return;
    const fx = side ? f[0] : 0, fy = -f[1] + (side ? 0 : f[0] * .22), hip = -legs + Math.max(0, up);
    limb(c, x, hip, x + fx, fy - 2, 2.600, dark ? shade(L.legs) : L.legs);
    P(c, side ? `M${x + fx - 2} ${fy - 3}H${x + fx + 1.400}Q${x + fx + 4} ${fy - 2} ${x + fx + 3.800} ${fy}H${x + fx - 2}Z` : `M${x + fx - 2.200} ${fy - 3}H${x + fx + 2.200}L${x + fx + 2.700} ${fy}H${x + fx - 2.700}Z`, dark ? shade(L.boots) : L.boots, INK, 1.100);
  };
  const hipX = side ? 1 : Math.max(2.300, tw * .45);
  // arms: from the shoulder, `a` turns the arm out (front and back views) or forward (side view)
  const shoulder = m.top + 2.200, arm = (sx: number, a: number, out: number, w: number, hold?: () => void, dark = false): void => {
    const x = sx + Math.sin(a) * L.arm * out, y = shoulder + Math.cos(a) * L.arm;
    const bx = (sx + x) / 2 + out * .8, by = (shoulder + y) / 2 + .6, col = L.sleeve ?? L.coat[0];
    if (!dark) hold?.call(null);
    P(c, `M${sx} ${shoulder}Q${bx} ${by} ${x} ${y}`, 0, INK, w + 1.900);
    P(c, `M${sx} ${shoulder}Q${bx} ${by} ${x} ${y}`, 0, dark ? shade(col) : col, w);
    if (dark) hold?.call(null);
    E(c, x, y, 1.700, 1.700, L.glove ?? L.skin, INK, 1);
  };
  const handAt = (sx: number, a: number, out: number): [number, number] => [sx + Math.sin(a) * L.arm * out, shoulder + Math.cos(a) * L.arm];
  const weapon = (sx: number, out: number) => (): void => { if (!armed) return; const [x, y] = handAt(sx, p.arm, out); at(c, x, y, p.wep * out + (side ? .1 : 0), () => { if (out < 0) c.scale(-1, 1); L.weapon(c, p); }); };
  const lamp = (sx: number, out: number) => (): void => { if (!armed) return; const [x, y] = handAt(sx, p.off, out); at(c, x, y, side ? -p.turn * .8 : 0, () => lantern(c, L.lantern ?? cloth(BRASS, '#6b4a3c', BRASSL), p.lamp)); };

  const cape = (front: boolean): void => {
    if (!L.cape) return;
    const [b, k] = L.cape, n = L.capeLen ?? 9, y0 = m.top + .6, y1 = Math.min(-1, m.top + n + 2), s = p.sway;
    if (side) { P(c, `M1 ${y0}Q${-tw - 1} ${y0 + 1} ${-tw - 2 - s} ${y1}L${-tw + 1 - s * .7} ${y1 - 1.500}L${-1 - s * .3} ${y1 + .600}Q1 ${y0 + 6} 1 ${y0}Z`, b, INK, 1.200); P(c, `M-1 ${y0 + 2}Q${-tw + .5} ${y0 + 3} ${-tw - s * .8} ${y1 - 1.500}L-2.500 ${y1 - 1.500}Z`, k); return; }
    const w = tw + 2.600 + s * .25;
    P(c, `M${-tw + 1} ${y0}Q${-w - .6} ${y0 + 4} ${-w} ${y1}L${-w * .5} ${y1 - 1.400}L0 ${y1 + .600}L${w * .5} ${y1 - 1.400}L${w} ${y1}Q${w + .600} ${y0 + 4} ${tw - 1} ${y0}Z`, front ? b : k, INK, 1.200);
    if (front) P(c, `M${-tw + 2} ${y0 + 2}Q${-w + 1.400} ${y0 + 5} ${-w + 1.500} ${y1 - 1.500}L${-w * .45} ${y1 - 2}L-2 ${y0 + 3}Z`, k);
  };

  c.save();
  c.translate(0, up);
  if (d !== 'n') { L.behind?.(c, m); cape(false); }
  if (side) arm(reach, p.off, 1, 2.300, lamp(reach, 1), true);
  if (d === 'n') { arm(tw - .6, p.arm, 1, 2.500, weapon(tw - .6, 1), true); arm(-tw + .6, p.off, -1, 2.500, lamp(-tw + .6, -1), true); }
  c.restore();

  leg(p.b, side ? hipX - 1.600 : hipX, side);
  leg(p.a, side ? hipX - .400 : -hipX, false);

  c.save();
  c.translate(0, up);
  if (d === 's') L.hairBack?.(c, m);
  // torso
  const y0 = m.top, y1 = -L.leg + 1.500, y2 = y1 + hemLen, w1 = torso, w2 = torso + L.flare, k = side ? -p.sway * .5 : 0;
  const hem = L.stand === 'none' ? `L${w2} ${y2 - 1}L${w2 * .62} ${y2 + 3}L${w2 * .3} ${y2}L0 ${y2 + 5}L${-w2 * .34} ${y2 + .600}L${-w2 * .66} ${y2 + 4}L${-w2 + k} ${y2 - 1}` : `L${w2} ${y2}Q0 ${y2 + 1.700} ${-w2 + k} ${y2}`;
  P(c, `M${-w1 + 1.500} ${y0}Q0 ${y0 - 1.600} ${w1 - 1.500} ${y0}Q${w1 + .8} ${y0 + 2} ${w1} ${y1 - 1.500}${hem}L${-w1} ${y1 - 1.500}Q${-w1 - .8} ${y0 + 2} ${-w1 + 1.500} ${y0}Z`, L.coat[0], INK, 1.300);
  P(c, `M${-w1 + 1.600} ${y0 + 1.200}Q${-w1 + .4} ${y0 + 3} ${-w1 + .8} ${y1 - 1.500}L${-w2 + 1 + k} ${y2 - .6}L${-w2 * .45 + k} ${y2}L${-w1 * .5} ${y1 - 1}Q${-w1 * .6} ${y0 + 3} ${-w1 + 1.600} ${y0 + 1.200}Z`, L.coat[1]);
  P(c, `M${w1 - 1.200} ${y0 + 1.800}Q${w1 - .4} ${y0 + 4} ${w1 - .9} ${y1 - 2}`, 0, L.coat[2], 1);
  L.body?.(c, m);
  if (d === 's') arm(tw - .6, p.off, 1, 2.500, lamp(tw - .6, 1));
  if (d === 'n') { L.behind?.(c, m); cape(true); }
  if (rests && armed) { const [x, y] = handAt(torso * .15, p.arm, 1); at(c, x, y, p.wep, () => { c.translate(0, -(S?.hold ?? 0)); L.weapon(c, p); }); } // over the shoulder: in front of the coat and behind the head
  // head
  c.save();
  if (p.shut && anim !== 'cast') c.translate(side ? 1 : 0, 1);
  if (d !== 's') L.hairBack?.(c, m);
  if (d !== 'n') {
    E(c, side ? .600 : 0, m.hy, L.hw, L.hh, L.skin, INK, 1.300);
    P(c, side ? `M${-L.hw + 1.500} ${m.hy + 2}Q0 ${m.hy + L.hh - .400} ${L.hw * .7} ${m.hy + L.hh * .6}Q0 ${m.hy + L.hh + 1} ${-L.hw + 1.500} ${m.hy + 2}Z` : `M${-L.hw + .9} ${m.hy + 1}Q${-L.hw * .5} ${m.hy + L.hh - 1.400} ${L.hw * .3} ${m.hy + L.hh - .8}Q${-L.hw * .8} ${m.hy + L.hh} ${-L.hw + .9} ${m.hy + 1}Z`, L.blush);
    if (side) E(c, L.hw + .700, m.hy + 1.500, 1.200, 1, L.skin, INK, .8);
    if (!L.eyes || id === 'alder') for (const q of side ? [L.hw * .5] : [-L.hw * .42, L.hw * .42]) {
      if (p.shut) P(c, `M${q - 1.300} ${m.hy + .8}H${q + 1.300}`, 0, INK, 1.100);
      else { E(c, q, m.hy + .4, L.eyes ? 1.800 : 1.100, L.eyes ? 2.300 : 1.700, INK); E(c, q + .3, m.hy - (L.eyes ? 0 : .5), L.eyes ? 1 : .55, L.eyes ? 1.300 : .7, L.eyes ?? '#ffffff'); }
    }
    if (p.shout && !p.shut && id !== 'bram' && id !== 'morrow') E(c, side ? L.hw * .55 : 0, m.hy + 3.700, 1.200, 1.300, '#5c1f2c');
  } else E(c, 0, m.hy, L.hw, L.hh, L.skin, INK, 1.300);
  L.face?.(c, m);
  L.hat?.(c, m);
  c.restore();
  if (d === 's') arm(-tw + .600, p.arm, -1, 2.500, weapon(-tw + .600, -1));
  if (side) arm(torso * .15, p.arm, 1, 2.500, rests ? undefined : weapon(torso * .15, 1));
  c.restore();
  c.restore();
}

const shades = new Map<string, string>();
/** A darker version of a colour, for the far side of the body. */
function shade(hex: string): string {
  let v = shades.get(hex);
  if (!v) { v = '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * .62).toString(16).padStart(2, '0')).join(''); shades.set(hex, v); }
  return v;
}

/** Where the lantern hangs, in art pixels from the ground point, so the light can sit on it. */
export function lampAt(id: HeroId, d: Facing, anim: Anim, frame: number): [number, number] {
  const L: Look = LOOKS[id], p = held(poseAt(anim, frame), d, anim, L.side), a = p.off, sy = -(L.leg + L.th) + 2.200 + p.bob, out = d === 'n' ? -1 : 1, sx = d === 'e' ? L.side?.reach ?? 0 : (L.tw - .6) * out;
  return [sx + Math.sin(a) * L.arm * out, sy + Math.cos(a) * L.arm + 6];
}
