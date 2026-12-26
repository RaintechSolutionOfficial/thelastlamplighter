import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { FOES, FOE_IDS } from '../src/game/enemies/enemies.ts';

const manifest = JSON.parse(readFileSync('src/engine/manifest.json','utf8')) as string[]; const engine = manifest.map(f => readFileSync(`src/engine/${f}`, 'utf8')).join('\n');
const table = /const SFX=\{([\s\S]*?)\n\};/.exec(engine)![1]!, sounds = new Set([...table.matchAll(/^ {2}(\w+):/gm)].map(m => m[1]!));

describe('the sounds', () => {
  test('every creature that is not a boss has a sound for when it falls', () => {
    expect(FOE_IDS.filter(k => !FOES[k].boss && !FOES[k].mini && !sounds.has(k))).toEqual([]);
  });
  test('every sound the game asks for by name exists', () => {
    // also the ones behind a choice or a default: sfx(b.desc?'trick':'medal'), sfx(o.s||'boom')
    const asked = new Set([...engine.matchAll(/\bsfx\(([^,)]*)/g)].flatMap(m => [...m[1]!.matchAll(/(?:^|[?:]|\|\|)'(\w+)'/g)].map(q => q[1]!)).concat([...engine.matchAll(/\bSFX\.(\w+)\(/g)].map(m => m[1]!)));
    for (const k of ['trick', 'medal', 'boom']) expect(asked).toContain(k);
    expect(asked.size).toBeGreaterThan(20);
    expect([...asked].filter(k => !sounds.has(k))).toEqual([]);
  });
});
