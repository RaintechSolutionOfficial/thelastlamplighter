import { describe, expect, test } from 'bun:test';
import { goalState, met, newlyEarned, record, share, type Progress } from '../src/game/achievements/progress.ts';
import { HEROES, HERO_IDS } from '../src/game/characters/heroes.ts';
import { MOTTS } from '../src/game/characters/motts.ts';
import { MAPS } from '../src/game/maps/maps.ts';
import { claim, loadSave, mergeSaves, readSave } from '../src/services/save.ts';
import { DIFFICULTY, SETTINGS, loadSettings } from '../src/services/settings.ts';

const kills = (p: Progress, n: number, kind = 'moth' as const): void => { for (let i = 0; i < n; i++) record(p, { t: 'kill', kind, elite: false, map: 'yard' }); };

describe('earning heroes', () => {
  test('nobody is bought: no hero has a price, and everybody but Wren has goals', () => { for (const h of HERO_IDS) { expect('cost' in HEROES[h]).toBe(false); if (h !== 'wren') expect(HEROES[h].unlock.length).toBeGreaterThan(0); } });
  test('the Blood Reaper needs the cemetery, its guardian and 5,000 kills, and shows progress', () => {
    const s = loadSave({}), goals = HEROES.morrow.unlock;
    kills(s.n, 4999);
    record(s.n, { t: 'boss', kind: 'warden', map: 'yard', clean: false, tools: 3 });
    expect(goalState(goals[2]!, s.n)).toMatchObject({ now: 4999, goal: 5000, done: false });
    expect(claim(s).heroes).not.toContain('morrow');
    record(s.n, { t: 'win', map: 'yard', hero: 'wren' });
    expect(met(goals, s.n)).toBe(false);
    kills(s.n, 1);
    expect(claim(s).heroes).toContain('morrow');
    expect(s.own).toContain('morrow');
  });
  test('each unlock is announced once', () => { const s = loadSave({}); s.n = { lamps: 20, 'best.marsh': 180 }; expect(claim(s).heroes).toEqual(['bram']); expect(claim(s).heroes).toEqual([]); });
  test('all goals can be reached: every counter they use is written somewhere', () => {
    const p: Progress = {};
    for (const map of ['marsh', 'town', 'wood', 'yard', 'ice', 'shore', 'vault', 'cinder', 'glass', 'throne'] as const) { record(p, { t: 'second', map, time: 900, level: 60, tools: 1, unhurt: 480, dark: true }); record(p, { t: 'win', map, hero: 'wren' }); }
    for (const kind of ['queen', 'king', 'warden', 'astrarch', 'snuffer'] as const) { for (let i = 0; i < 3; i++) record(p, { t: 'boss', kind, map: 'yard', clean: true, tools: 1 }); record(p, { t: 'ritual', boss: kind }); }
    record(p, { t: 'boss', kind: 'astrarch', map: 'vault', clean: true, tools: 1 }); // the Glass Wastes ask for this one by name
    for (const kind of ['moth', 'mud', 'hollow'] as const) for (let i = 0; i < 2000; i++) record(p, { t: 'kill', kind, elite: i < 60, map: 'yard' });
    for (let i = 0; i < 200; i++) for (const t of ['shrine', 'lamp', 'barrel', 'light', 'night', 'ultimate'] as const) record(p, { t });
    for (let i = 0; i < 40; i++) { record(p, { t: 'chest', rarity: 'rare' }); record(p, { t: 'combo', id: 'c' + i, tier: 'bond' }); record(p, { t: 'page', id: 'p' + i }); record(p, { t: 'evolve', id: ('w' + i) as never }); record(p, { t: 'join', id: ('j' + i) as never }); record(p, { t: 'relic', id: 'r' + i }); }
    for (const id of ['clock', 'garden', 'dome', 'cellar', 'hollowoak', 'wreck', 'belfry', 'kiln', 'lensbed']) record(p, { t: 'secret', id });
    for (const x of [...HERO_IDS.map(h => HEROES[h]), ...MOTTS]) for (const g of x.unlock) expect(`${x.id} ${g.stat} ${(p[g.stat] ?? 0) > 0}`).toBe(`${x.id} ${g.stat} true`);
    for (const [id, info] of Object.entries(MAPS)) expect(`${id} open ${met(info.open, p)}`).toBe(`${id} open true`); // every place's locks are counters this game writes
    expect(newlyEarned(MOTTS, [], p).length).toBeGreaterThan(20);
  });
  test('finding the same place twice counts once', () => { const p: Progress = {}; record(p, { t: 'secret', id: 'clock' }); record(p, { t: 'secret', id: 'clock' }); expect(p.secrets).toBe(1); });
  test('a hidden goal shows only its hint until it is done', () => { const g = HEROES.tock.unlock[1]!; expect(goalState(g, {}).text).toBe(g.hint!); expect(goalState(g, { 'secret.clock': 1 }).text).toBe(g.text); });
  test('progress over several goals is averaged', () => expect(share(HEROES.bram.unlock, { lamps: 10, 'best.marsh': 90 })).toBeCloseTo(.5));
  test('motts have their own names, homes and goals', () => { expect(new Set(MOTTS.map(m => m.name)).size).toBe(30); expect(new Set(MOTTS.map(m => m.id)).size).toBe(30); for (const m of MOTTS) { expect(m.unlock.length).toBeGreaterThan(0); expect(Object.keys(m.gift).length).toBeGreaterThan(0); } });
});
describe('the saved game', () => {
  const old = { coins: 512, best: 640, wins: 2, own: ['wren', 'bram', 'odile'], sel: 'odile', mute: true, music: false, up: { might: 2 }, st: { kills: { moth: 900, queen: 3 }, lamps: 44, chests: 9, wins: { bram: 1 }, evos: { ember: 1 } }, pages: { lamps: 2 }, tricks: { hot: 1 }, runs: [{ id: 1, pts: 5, t: 640, lv: 31, hero: 'bram' }], maps: { town: { best: 320 } } };
  test('an old save keeps its heroes, coins and choices', () => { const s = loadSave(old); expect(s.own).toEqual(['wren', 'bram', 'odile']); expect(s.sel).toBe('odile'); expect(s.coins).toBe(512); expect(s.up.might).toBe(2); expect(s.set.mute).toBe(true); expect(s.set.music).toBe(0); });
  test('what it had already done counts toward the new goals', () => { const s = loadSave(old); expect(s.n['kill.moth']).toBe(900); expect(s.n.lamps).toBe(44); expect(s.n['best.town']).toBe(320); expect(s.n['best.marsh']).toBe(640); expect(s.n['boss.queen']).toBe(3); expect(s.n.level).toBe(31); expect(claim(s).heroes).toContain('hollis'); });
  test('loading twice changes nothing', () => { const a = loadSave(old), b = loadSave(JSON.parse(JSON.stringify(a))); expect(b).toEqual(a); });
  test('broken saves load as a new game', () => { for (const t of ['', 'null', '[]', '{"own":5,"st":"x","maps":[1],"runs":{},"set":[]}', 'not json']) { const s = readSave(t); expect(s.own).toEqual(['wren']); expect(s.sel).toBe('wren'); expect(s.runs).toEqual([]); } });
  test('a hero that is not owned cannot be selected', () => expect(loadSave({ own: ['wren'], sel: 'corin' }).sel).toBe('wren'));
  test('merging two devices keeps everything earned', () => { const a = loadSave({ v: 2, at: 5, own: ['wren', 'fenn'], n: { kills: 10, lamps: 9 }, coins: 5, sel: 'fenn' }), b = loadSave({ v: 2, at: 9, own: ['wren', 'posy'], n: { kills: 40 }, coins: 1, sel: 'posy' }), m = mergeSaves(a, b); expect(new Set(m.own)).toEqual(new Set(['wren', 'fenn', 'posy'])); expect(m.n).toEqual({ kills: 40, lamps: 9 }); expect(m.sel).toBe('posy'); expect(m.coins).toBe(5); });
});
describe('settings', () => {
  test('bad values fall back to the defaults', () => { const s = loadSettings({ master: 900, music: 'loud', difficulty: 'impossible', numbers: 1 }); expect(s.master).toBe(100); expect(s.music).toBe(70); expect(s.difficulty).toBe('normal'); expect(s.numbers).toBe(true); });
  test('good values are kept', () => { const s = loadSettings({ master: 35, difficulty: 'grim', calm: true }); expect(s).toMatchObject({ master: 35, difficulty: 'grim', calm: true }); });
  test('every difficulty that can be chosen exists', () => { for (const [k] of SETTINGS.play.items.difficulty.of) expect(DIFFICULTY[k]).toBeDefined(); });
});
