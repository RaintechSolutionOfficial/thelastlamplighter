import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { FOES, FOE_IDS } from '../src/game/enemies/enemies.ts';
import { MAPS } from '../src/game/maps/maps.ts';

const manifest = JSON.parse(readFileSync('src/engine/manifest.json','utf8')) as string[]; const engine = manifest.map(f => readFileSync(`src/engine/${f}`, 'utf8')).join('\n');
const table = /const SFX=\{([\s\S]*?)\n\};/.exec(engine)![1]!, sounds = new Set([...table.matchAll(/^ {2}(\w+):/gm)].map(m => m[1]!));

describe('the sounds', () => {
  test('every creature that is not a boss has a sound for when it falls', () => {
    expect(FOE_IDS.filter(k => !FOES[k].boss && !FOES[k].mini && !sounds.has(k))).toEqual([]);
  });
  test('every weapon has a voice of its own, and every element its own kind of hit', () => {
    const weapons = 'stone clack thorn icicle rocket firework coil thunder gust globe wasps pop vine adder star starhit plant mote rook grave saw chew anchor scythe whirl steam serpent splash pour toll spiral flare'.split(' ');
    const hits = 'hitfire hitstorm hitfrost hitvenom hitlight hitshadow hitsteel'.split(' ');
    expect([...weapons, ...hits].filter(k => !sounds.has(k))).toEqual([]);
  });
  test('every sound the game asks for by name exists', () => {
    // also the ones behind a choice or a default: sfx(b.desc?'trick':'medal'), sfx(o.s||'boom')
    const asked = new Set([...engine.matchAll(/\bsfx\(([^,)]*)/g)].flatMap(m => [...m[1]!.matchAll(/(?:^|[?:]|\|\|)'(\w+)'/g)].map(q => q[1]!)).concat([...engine.matchAll(/\bSFX\.(\w+)\(/g)].map(m => m[1]!)));
    for (const k of ['trick', 'medal', 'boom']) expect(asked).toContain(k);
    expect(asked.size).toBeGreaterThan(20);
    expect([...asked].filter(k => !sounds.has(k))).toEqual([]);
  });
});

describe('the places', () => {
  test('every place is in every list that needs one, and no creature stands twice in one wave', () => {
    const names = Object.keys(MAPS);
    for (const start of ['const AIR=', 'const WONAT=', 'const LITUP=', 'const DOOR=', 'n=Math.round({marsh']) {
      const at = engine.indexOf(start), text = engine.slice(at, engine.indexOf('}', at)); expect(at).toBeGreaterThan(0);
      expect([start, names.filter(k => !new RegExp(`\\b${k}:`).test(text) && !(start === 'const WONAT=' && k === 'marsh'))]).toEqual([start, []]); // the marsh has an ending for each hero instead
    }
    for (const wave of engine.match(/\{(?:\w+:[\d.]+,?)+\}/g)!) { const kinds = [...wave.matchAll(/(\w+):/g)].map(m => m[1]); expect([wave, new Set(kinds).size]).toEqual([wave, kinds.length]); }
  });
});
