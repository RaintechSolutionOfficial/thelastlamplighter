import { describe, expect, test } from 'bun:test';
import { COMBOS, REACTIONS, activeCombos, comboMods, kitOf, meets, reactionOf, type Kit } from '../src/game/weapons/combos.ts';
import { MODS, MOD_IDS, RARITY, fits, modText, modValue } from '../src/game/weapons/mods.ts';
import { FUSIONS, FUSION_IDS, joinable, joinsOf } from '../src/game/weapons/fusions.ts';
import { CHARM_IDS, ELEMENTS, PASSIVES, WEAPONS, WEAPON_IDS } from '../src/game/weapons/weapons.ts';
import { RARITIES, type CharmId, type Element, type HeroId, type ToolId } from '../src/game/types/index.ts';

describe('the catalogue', () => {
  test('has 7,698 entries of twelve kinds', () => {
    const n: Record<string, number> = {}; for (const c of COMBOS) n[c.tier] = (n[c.tier] ?? 0) + 1;
    expect(n).toEqual({ fitting: 33 * 14, ultimate: 33 * 14, bond: 33 * 32 / 2, legend: 33 * 32 / 2, triad: 33 * 32 * 31 / 6, arcane: 35, gift: 84, secret: 12, kin: 21, pocket: 91, colours: 2, crown: 17 });
    expect(COMBOS.length).toBe(7698);
  });
  test('no two share an id, a name or a requirement', () => {
    expect(new Set(COMBOS.map(c => c.id)).size).toBe(COMBOS.length);
    const names = COMBOS.map(c => c.name.toLowerCase()), twice = names.filter((n, i) => names.indexOf(n) !== i);
    expect(twice).toEqual([]);
    expect(new Set(COMBOS.map(c => JSON.stringify(c.needs))).size).toBe(COMBOS.length);
  });
  test('no two do exactly the same thing', () => expect(new Set(COMBOS.map(c => JSON.stringify([c.effect, c.effect.k === 'mods' ? '' : c.needs]))).size).toBe(COMBOS.length));
  test('every effect changes something and is described', () => {
    for (const c of COMBOS) {
      expect(c.text.length).toBeGreaterThan(8);
      const e = c.effect;
      expect(e.to.length).toBeGreaterThan(0);
      if (e.k === 'mods') expect(Object.keys(e.m).length).toBeGreaterThan(0);
      if (e.k === 'proc' || e.k === 'chant') expect(REACTIONS[e.react]).toBeDefined();
    }
  });
  test('every pair of elements reacts, in either order', () => { for (const a of Object.keys(ELEMENTS) as Element[]) for (const b of Object.keys(ELEMENTS) as Element[]) expect(reactionOf(a, b)).toBe(reactionOf(b, a)); });
  test('the names the design asks for exist', () => { const all = [...COMBOS.map(c => c.name), ...Object.values(REACTIONS).map(r => r.name), ...WEAPON_IDS.map(w => WEAPONS[w].evo.name)]; for (const n of ['Inferno storm', 'Frozen thunder', 'Eclipse', 'Toxic inferno', 'Executioner', 'Arcane Nova']) expect(all).toContain(n); });
});
describe('what a kit unlocks', () => {
  const kit = (o: Partial<Kit> = {}): Kit => ({ hero: 'wren', tools: [], charms: {}, ...o });
  test('nothing for a new night', () => expect(activeCombos(kit({ tools: [{ id: 'ember', lv: 1, evo: false }] }))).toEqual([]));
  test('a bond needs both tools at level three', () => {
    expect(activeCombos(kit({ tools: [{ id: 'ember', lv: 3, evo: false }, { id: 'storm', lv: 2, evo: false }] })).map(c => c.id)).toEqual([]);
    expect(activeCombos(kit({ tools: [{ id: 'ember', lv: 3, evo: false }, { id: 'storm', lv: 3, evo: false }] })).map(c => c.id)).toEqual(['b:ember.storm']);
  });
  test('a legendary pair takes the place of its bond', () => { const ids = activeCombos(kit({ tools: [{ id: 'ember', lv: 6, evo: true }, { id: 'storm', lv: 6, evo: true }] })).map(c => c.id); expect(ids).toContain('l:ember.storm'); expect(ids).not.toContain('b:ember.storm'); });
  test('a secret belongs to one hero', () => { const k = { tools: [{ id: 'ember' as const, lv: 6, evo: true }], charms: { heart: 5 } }; expect(activeCombos(kit(k)).map(c => c.id)).toContain('s:wren'); expect(activeCombos(kit({ ...k, hero: 'bram' })).map(c => c.id)).not.toContain('s:wren'); });
  test('modifications add up on the right tool only', () => { const m = comboMods(activeCombos(kit({ tools: [{ id: 'ember', lv: 2, evo: false }, { id: 'pole', lv: 1, evo: false }], charms: { wick: 2, whet: 2 } }))); expect(m.ember?.damage).toBeCloseTo(.06); expect(m.ember?.crit).toBeCloseTo(.04); expect(m.pole).toBeUndefined(); });
  test('a full kit stays within reason', () => {
    const tools = (['ember', 'storm', 'thorn', 'broth', 'snuff'] as const).map(id => ({ id, lv: 6, evo: true })), charms = { wick: 5, whet: 5, resin: 5, heart: 5, twin: 2 }, on = activeCombos(kit({ tools, charms })), m = comboMods(on);
    for (const t of tools) { expect(m[t.id]?.damage ?? 0).toBeLessThan(1.35); expect(m[t.id]?.crit ?? 0).toBeLessThan(.6); }
    expect(on.length).toBeGreaterThan(40);
  });
  test('looking only at what a kit could complete finds the same as looking at everything', () => {
    let q = 11; const r = (n: number): number => (q = (q * 16807) % 2147483647) % n;
    for (let i = 0; i < 60; i++) {
      const tools = new Map<ToolId, { id: ToolId; lv: number; evo: boolean }>(); for (let j = 0; j < 1 + r(5); j++) { const id = r(4) ? WEAPON_IDS[r(33)]! : FUSION_IDS[r(17)]!, joined = !!WEAPONS[id].from, lv = joined ? 6 : 1 + r(6); tools.set(id, { id, lv, evo: joined || lv === 6 && r(2) === 0 }); }
      const charms: Partial<Record<CharmId, number>> = {}; for (let j = 0; j < r(6); j++) { const c = CHARM_IDS[r(14)]!; charms[c] = 1 + r(PASSIVES[c].max); }
      const k = kitOf((['wren', 'odile', 'posy', 'corin'] as HeroId[])[r(4)]!, [...tools.values()], charms), all = COMBOS.filter(c => c.needs.every(n => meets(n, k))).map(c => c.id), on = activeCombos(k).map(c => c.id);
      const dropped = all.filter(id => !on.includes(id)); expect(on.filter(id => !all.includes(id))).toEqual([]); expect(dropped.filter(id => !/^[bk]:/.test(id))).toEqual([]);
    }
  });
  test('a larger set of kindred tools takes the place of the smaller one', () => {
    const fire = (['ember', 'flask', 'rocket', 'pipe'] as const).map(id => ({ id, lv: 1, evo: false })), kin = (n: number): string[] => activeCombos(kit({ tools: fire.slice(0, n) })).map(c => c.id).filter(id => id.startsWith('k:'));
    expect([1, 2, 3, 4].map(kin)).toEqual([[], ['k:fire.2'], ['k:fire.3'], ['k:fire.4']]);
  });
  test('two charms share a pocket at level three', () => { const on = (a: number, b: number): string[] => activeCombos(kit({ charms: { wick: a, twin: b } })).map(c => c.id); expect(on(3, 2)).toEqual(['p:wick.twin']); expect(on(2, 2)).toEqual([]); });
  test('four and five elements', () => { const l = (['ember', 'storm', 'thorn', 'broth', 'snuff'] as const).map(id => ({ id, lv: 1, evo: false })), on = (n: number): string[] => activeCombos(kit({ tools: l.slice(0, n) })).map(c => c.id).filter(id => id.startsWith('c:')); expect([3, 4, 5].map(on)).toEqual([[], ['c:4'], ['c:4', 'c:5']]); });
});
describe('joined tools', () => {
  test('are made of two different tools at level six, and every tool goes into at least one', () => {
    for (const f of FUSION_IDS) { const [a, b] = FUSIONS[f].from!; expect(a).not.toBe(b); expect(WEAPON_IDS).toContain(a); expect(WEAPON_IDS).toContain(b); expect(WEAPON_IDS as string[]).not.toContain(f); }
    for (const w of WEAPON_IDS) expect(joinsOf(w).length).toBeGreaterThan(0);
    expect(new Set(FUSION_IDS.map(f => [...FUSIONS[f].from!].sort().join())).size).toBe(17);
    expect(joinable([{ id: 'ember', lv: 6 }, { id: 'rocket', lv: 5 }])).toEqual([]);
    expect(joinable([{ id: 'ember', lv: 6 }, { id: 'rocket', lv: 6 }])).toEqual(['festival']);
  });
  test('count as both tools they were made of', () => {
    const k = kitOf('wren', [{ id: 'festival', lv: 6, evo: true }, { id: 'storm', lv: 6, evo: true }], { wick: 5 }), on = activeCombos(k).map(c => c.id);
    for (const id of ['l:ember.storm', 'l:storm.rocket', 'l:ember.rocket', 't:ember.storm.rocket', 'u:ember.wick', 'u:rocket.wick', 'k:fire.2', 'x:festival']) expect(on).toContain(id);
    expect(comboMods(activeCombos(k)).festival?.damage).toBeCloseTo(.3);
  });
  test('ask for their crown at its top level', () => expect(activeCombos(kitOf('wren', [{ id: 'festival', lv: 6, evo: true }], { wick: 4 })).map(c => c.id)).not.toContain('x:festival'));
});
describe('modifications', () => {
  test('get better with rarity', () => { for (const m of MOD_IDS) { let last = 0; for (const r of RARITIES) { const v = modValue(m, r); expect(v).toBeGreaterThanOrEqual(last); expect(v).toBeGreaterThan(0); last = v; } } });
  test('every tool can take most of them', () => { for (const w of WEAPON_IDS) expect(MOD_IDS.filter(m => fits(w, m)).length).toBeGreaterThan(8); });
  test('read as words', () => expect(modText({ damage: .08, count: 1 })).toBe('+8% damage, +1 thrown or called each time'));
  test('rarities add up to 100', () => expect(Object.values(RARITY).reduce((a, r) => a + r.weight, 0)).toBeCloseTo(100));
  test('every charm evolves something, and none more than three tools', () => { const l = WEAPON_IDS.map(w => WEAPONS[w].evo.need); expect(new Set(l).size).toBe(CHARM_IDS.length); for (const c of CHARM_IDS) expect(l.filter(x => x === c).length).toBeLessThan(4); expect(MODS.leech.icon).toBe('leech'); });
});
