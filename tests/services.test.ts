import { describe, expect, test } from 'bun:test';
import { HERO_IDS } from '../src/game/characters/heroes.ts';
import { CODEX, CREDITS, ROAD_LINES, SHELVES } from '../src/game/lore/codex.ts';
import { MAPS } from '../src/game/maps/maps.ts';
import { toFilipino } from '../src/services/language.ts';
import { checkRun, readRun } from '../src/services/run.ts';
import { loadSave } from '../src/services/save.ts';
import { SETTINGS, allowed, loadSettings, settingOf } from '../src/services/settings.ts';

const night = { hero: 'wren', map: 'marsh', t: 120, lv: 8, hp: 60, kills: 300, x: 10, y: 20, weps: [{ id: 'ember', lv: 3, mods: {} }], pas: { wick: 2 } };

describe('settings', () => {
  const all = Object.values(SETTINGS).flatMap(g => Object.entries(g.items));
  test('no two settings share a name to save under', () => expect(new Set(all.map(([k]) => k)).size).toBe(all.length));
  test('every default is allowed, and nonsense falls back to it', () => {
    for (const [k, s] of all) { expect(allowed(s, s.def)).toBe(s.def); expect(allowed(s, { a: 1 })).toBe(s.def); expect(settingOf(k)).toBe(s); }
    expect(loadSettings({ master: 9999, difficulty: 'easy', mute: 'yes' })).toMatchObject({ master: 100, difficulty: 'normal', mute: false });
  });
  test('what was chosen comes back', () => expect(loadSettings(JSON.parse(JSON.stringify({ master: 35, effects: 20, quality: 'low', language: 'tl', scale: 130 })))).toMatchObject({ master: 35, effects: 20, quality: 'low', language: 'tl', scale: 130 }));
});

describe('a night that can be continued', () => {
  test('a good one is read back whole', () => expect(readRun(JSON.stringify(night))).toEqual(night));
  test('an extra of the wrong kind is left out, and the rest is kept', () => {
    const r = checkRun({ ...night, drops: null, used: null, lamps: 'x', bossN: '2', won: 1, pts: null, glass: 5, td: { a: 1 } })!;
    expect(Object.keys(r).sort()).toEqual([...Object.keys(night), 'glass', 'td'].sort());
    expect(checkRun({ ...night, drops: [null, { k: 'coin', x: 1, y: 2 }, { k: 'coin' }] })!.drops).toEqual([{ k: 'coin', x: 1, y: 2 }]);
    expect(checkRun({ ...night, weps: [{ id: 'ember', lv: 3, mods: { damage: 'x', blast: .1 } }] })!.weps[0]!.mods).toEqual({ blast: .1 });
  });
  test('a broken or invented one is refused', () => {
    expect(readRun(null)).toBeNull(); expect(readRun('{')).toBeNull(); expect(readRun('[]')).toBeNull();
    for (const bad of [{ hero: 'nobody' }, { hero: 'constructor' }, { map: 'moon' }, { hp: 0 }, { hp: null }, { t: '5' }, { weps: [] }, { weps: [{ id: 'sword', lv: 1 }] }, { weps: [{ id: 'ember', lv: 99 }] }, { weps: Array(6).fill({ id: 'ember', lv: 1 }) }, { pas: { luck: 1 } }, { pas: [] }]) expect(checkRun({ ...night, ...bad })).toBeNull();
  });
});

describe('the codex', () => {
  test('ids are unique, every entry has a shelf and words', () => {
    expect(new Set(CODEX.map(e => e.id)).size).toBe(CODEX.length);
    for (const e of CODEX) { expect(Object.keys(SHELVES)).toContain(e.shelf); expect(e.text.length).toBeGreaterThan(40); }
  });
  test('every place has something to say on the way', () => { for (const m of Object.keys(MAPS)) expect(ROAD_LINES[m]!.length).toBeGreaterThan(0); expect(CREDITS.length).toBeGreaterThan(3); });
});

describe('Filipino', () => {
  test('menus are translated and names are kept', () => {
    for (const s of ['Settings', 'Heroes', 'New game', 'Continue', 'Maps', 'Weapons', 'Credits', 'Exit', 'Done', 'Back']) expect(toFilipino(s)).not.toBe(s);
    for (const h of HERO_IDS) expect(toFilipino(`Welcome ${h}`)).toContain(h);
    expect(toFilipino('A sentence nobody translated')).toBe('A sentence nobody translated');
  });
});

describe('newcomers whose entrance was not seen yet', () => {
  test('wait in the save, but only if they are really there', () => expect(loadSave({ v: 2, own: ['wren', 'bram'], motts: ['wick'], due: ['!bram', '!corin', '?wick', '?nobody', 'bram', 4] }).due).toEqual(['!bram', ...(loadSave({ v: 2, motts: ['wick'] }).motts.length ? ['?wick'] : [])]));
  test('an older save has none', () => expect(loadSave({ v: 2 }).due).toEqual([]));
});
