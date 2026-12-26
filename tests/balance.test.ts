import { describe, expect, test } from 'bun:test';
import { FUSION_IDS } from '../src/game/weapons/fusions.ts';
import { TWINS, TWIN_MOST, fits, modText, settle } from '../src/game/weapons/mods.ts';
import { WEAPONS, WEAPON_IDS } from '../src/game/weapons/weapons.ts';
import type { ToolId } from '../src/game/types/index.ts';

const ALL = [...WEAPON_IDS, ...FUSION_IDS] as ToolId[];
describe('the balance of the tools', () => {
  test('only tools that throw or call small things take a second flame', () => {
    expect(ALL.filter(id => fits(id, 'count')).sort()).toEqual([...TWINS].sort());
    for (const big of ['puck', 'curling', 'saw', 'anchor', 'scythe', 'grave', 'church', 'lighthouse'] as ToolId[]) expect(TWINS).not.toContain(big);
  });
  test('a second flame that has no use becomes damage, and nothing else is lost', () => {
    expect(settle('puck', { count: 2, crit: .1 })).toEqual({ crit: .1, damage: .3 });
    expect(settle('ember', { count: TWIN_MOST })).toEqual({ count: TWIN_MOST });
    expect(settle('ember', { count: TWIN_MOST + 1, damage: .08 })).toEqual({ count: TWIN_MOST, damage: .23 });
    expect(settle('ember', { damage: .08 })).toEqual({ damage: .08 });
  });
  test('every tool waits between half a second and seven, and does damage', () => {
    for (const id of ALL) { const b = WEAPONS[id].base; expect([id, (b.dmg ?? 0) > 0]).toEqual([id, true]); if (b.cd) expect([id, b.cd >= .5 && b.cd <= 7]).toEqual([id, true]); }
  });
  test('no single upgrade more than about doubles a tool', () => {
    for (const id of WEAPON_IDS) for (const u of WEAPONS[id].ups) expect([id, (u.dmg ?? 0) <= (WEAPONS[id].base.dmg ?? 0) * 1.25]).toEqual([id, true]);
  });
  test('waiting less reads as what it is', () => expect(modText({ cooldown: .06 })).toBe('comes round 6% more often'));
});
