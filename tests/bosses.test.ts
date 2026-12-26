import { describe, expect, test } from 'bun:test';
import { FOES, FOE_IDS, MOVES, RAGE } from '../src/game/enemies/enemies.ts';
import type { BossId } from '../src/game/types/index.ts';

const bosses = (FOE_IDS as readonly string[]).filter(k => FOES[k as BossId]?.cls === 'boss') as BossId[];
const NEW = ['chorister', 'cinder', 'drowned', 'harrower', 'gloam'] as const;
const places = await Bun.file('src/engine/world/08-places.js').text();
const lists = [...places.matchAll(/bosses:(?:BOSSES|(\[\[[^\n}]*\]\]))/g)].map(m => m[1] ?? "[[180,'queen'],[360,'king'],[600,'snuffer']]");

describe('the bosses', () => {
  test('eleven bosses, each with three phases of moves and two angry lines', () => {
    expect(bosses.length).toBe(11);
    for (const k of NEW) expect(bosses).toContain(k);
    for (const k of bosses) {
      expect(MOVES[k].length).toBe(3);
      for (const ph of MOVES[k]) expect(ph.length).toBeGreaterThan(0);
      expect(RAGE[k].length).toBe(2);
      for (const l of RAGE[k]) expect(l.length).toBeGreaterThan(4);
    }
  });
  test('every new boss has a signature move of its own', () => {
    const own: Record<string, string> = { chorister: 'nova', cinder: 'blaze', drowned: 'tide', harrower: 'muster', gloam: 'bog' };
    for (const [k, m] of Object.entries(own)) expect(MOVES[k as BossId].flat()).toContain(m as never);
  });
  test('each new boss is waiting on a map at three or six minutes', () => {
    const seen = new Set<string>();
    for (const list of lists) for (const m of list.matchAll(/'([a-z]+)'/g)) if (m[1]) seen.add(m[1]);
    for (const k of NEW) expect(seen).toContain(k);
    expect(lists.length).toBe(10);
  });
  test('the ten-minute boss of every map is still the one that ends the night', () => {
    for (const list of lists) {
      const third = /\[600,'([a-z]+)'\]/.exec(list)?.[1] ?? '';
      expect(FOES[third as BossId]?.boss).toBe(1);
    }
  });
  test('every boss is weak to an element that exists', () => {
    for (const k of bosses) { expect(typeof FOES[k].weak).toBe('string'); expect(['fire', 'storm', 'frost', 'venom', 'light', 'shadow', 'steel']).toContain(FOES[k].weak as string); }
  });
  test('fifteen new creatures joined the night: ten small ones and five more shooters', () => {
    const mini = ['cinderimp', 'mirefrog', 'rimebat', 'ashfang', 'thornling', 'duskbat', 'reedling', 'frostling', 'sparkimp', 'graveimp'];
    const ranged = ['brambletoad', 'frostspitter', 'starspitter', 'ashspitter', 'gloomspitter'];
    for (const k of [...mini, ...ranged]) {
      expect(FOE_IDS).toContain(k as never);
      expect(FOES[k as keyof typeof FOES].cls).not.toBe('boss');
      expect(FOES[k as keyof typeof FOES].note.length).toBeGreaterThan(10);
    }
    for (const k of ranged) expect(FOES[k as keyof typeof FOES].shoot).toBeGreaterThan(0);
    expect(FOE_IDS.filter(k => FOES[k].cls === 'ranged').length).toBe(10);
  });
});
