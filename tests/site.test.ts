import { describe, expect, test } from 'bun:test';
import { HEROES } from '../src/game/characters/heroes.ts';
import { MAPS } from '../src/game/maps/maps.ts';
import { appIcon, LOGO, rows } from '../src/web/logo.ts';
import { DEVLOGS } from '../src/web/devlogs.ts';
import { frontPage, HEAD, minCSS, placeNotes } from '../src/web/site.ts';

describe('the front page', () => {
  test('tells the places by the names they have in the game', async () => {
    const drawn = await Bun.file('src/engine/world/08-places.js').text();
    expect(Object.keys(placeNotes).sort()).toEqual(Object.keys(MAPS).sort());
    for (const [k, [name, note]] of Object.entries(placeNotes)) { const said = new RegExp(`  ${k}:\\{name:'([^']+)',at:[^']+'[^']+',note:'([^']+)'`).exec(drawn); expect([k, said?.[1], said?.[2]]).toEqual([k, name, note]); }
  });
  test('says everything that a hero takes, and keeps secrets as hints', async () => {
    const page = await frontPage();
    for (const h of Object.values(HEROES)) for (const g of h.unlock) { expect(page).toContain(g.hint ?? g.text); if (g.hint) expect(page).not.toContain(g.text); }
  });
  test('has every part filled in, and no picture missing', async () => {
    const page = await frontPage();
    expect(page).not.toMatch(/<!--\w+-->|\/\*(css|js)\*\/|undefined|src=""/);
    for (const [, f] of page.matchAll(/(?:src|href)="\/((?:img\/)[^"]+)"/g)) expect(await Bun.file('src/web/' + f).exists()).toBe(true);
    expect(HEAD.play).toContain('manifest');
  });
  test('the modules bar links every section, and the devlogs are newest first', async () => {
    const page = await frontPage();
    for (const id of ['heroes', 'places', 'weapons', 'motts', 'devlogs', 'install']) { expect(page).toContain(`href="#${id}"`); expect(page).toContain(`id="${id}"`); }
    expect(page).toContain('@buttermufflesdev');
    expect(page).toContain('/devlogs');
    expect(page).toContain('Show more devlogs');
    const dates = DEVLOGS.map(d => d.at);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const d of DEVLOGS) { expect(d.title.length).toBeGreaterThan(4); expect(d.body.length).toBeGreaterThan(0); expect(d.at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/); }
  });
  test('the app can be installed: every icon in the manifest is there', async () => {
    const m = await Bun.file('src/web/manifest.webmanifest').json() as { icons: { src: string }[]; screenshots: { src: string }[] };
    for (const i of [...m.icons, ...m.screenshots]) expect(await Bun.file('src/web' + i.src).exists()).toBe(true);
  });
});
test('the logo is a clean grid of 24 by 24', () => { expect(rows.length).toBe(24); for (const r of rows) expect(r).toMatch(/^[.kmMhgrow]{24}$/); expect(LOGO.startsWith('<svg')).toBe(true); expect(appIcon(8)).toContain('viewBox="0 0 40 40"'); });
test('making a style sheet smaller does not change what it says', async () => {
  expect(minCSS('a { right: calc(20px + var(--s)); }\nb :is(i, u) > s { color : red; }')).toBe('a{right:calc(20px + var(--s))}b :is(i,u)>s{color :red}');
  for (const f of ['src/styles.css', 'src/web/site.css']) { const raw = (await Bun.file(f).text()).replace(/\/\*[\s\S]*?\*\//g, ''); for (const what of [/ \+ /g, /\S :(?=is|has|not|where)/g]) expect((minCSS(raw).match(what) ?? []).length).toBe((raw.match(what) ?? []).length); }
});
