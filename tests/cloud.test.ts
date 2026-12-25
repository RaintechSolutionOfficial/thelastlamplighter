import { describe, expect, test } from 'bun:test';
import { mergeSaves, readSave } from '../src/services/save.ts';
import { FIREBASE_CONFIG, cloudHint, cloudPullMerge, cloudPush, cloudSignOut, cloudUser } from '../src/services/cloud.ts';

describe('cloud saves', () => {
  test('the web config carries every field a project fills in', () => {
    for (const k of ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'] as const)
      expect(typeof FIREBASE_CONFIG[k]).toBe('string');
  });
  test('signed out, the local save is left alone', async () => {
    const s = readSave('{"coins":50}');
    expect(cloudUser()).toBe(null);
    expect(cloudHint()).toBe(null);
    let taken = false; await cloudPullMerge(s, () => { taken = true; });
    expect(taken).toBe(false);
    expect(s.coins).toBe(50);
    cloudPush(s); // must be a harmless no-op
    await cloudSignOut(); // signing out from signed-out must not throw or leave a hint
    expect(cloudHint()).toBe(null);
  });
  test('a cloud copy merges without losing earned progress', () => {
    const local = readSave('{"coins":50,"own":["wren","bram"],"forge":{"ember":2}}');
    const remote = readSave('{"coins":20,"own":["wren","hollis"],"forge":{"ember":1,"pole":3},"st":{"pts":900}}');
    const m = mergeSaves(local, remote);
    expect(m.own).toContain('bram');
    expect(m.own).toContain('hollis');
    expect(m.coins).toBe(50);
    expect(m.forge.pole).toBe(3);
    expect(m.st.pts).toBe(900);
  });
});
