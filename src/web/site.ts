/** The front page of the site, made from the game's own data, so that it never says something the game does not do. */
import { HEROES, HERO_IDS } from '../game/characters/heroes.ts';
import { MOTTS } from '../game/characters/motts.ts';
import { MAPS } from '../game/maps/maps.ts';
import type { MapId } from '../game/types/index.ts';
import { COMBOS } from '../game/weapons/combos.ts';
import { FUSIONS, FUSION_IDS } from '../game/weapons/fusions.ts';
import { WEAPONS, WEAPON_IDS } from '../game/weapons/weapons.ts';
import { LOGO } from './logo.ts';
import { DEVLOGS } from './devlogs.ts';

const HOME = 'https://thelastlamplighter.vercel.app';
const SITE = 'The last lamplighter';
/** Titles for the <title> tag and social cards, by page. `plain` is the embedded, non-indexed copy. */
export const TITLE = { home: `${SITE} — a free survival game in your browser`, play: `${SITE} — play for free in your browser`, devlogs: `${SITE} — devlogs`, plain: SITE };
const ABOUT = 'A pixel-art survival game in your browser. Walk the dark road, let your weapons do the rest, and last until morning. Free, no download.';
const SHARE = `${HOME}/img/share.jpg`;

/** JSON-LD structured data. Search engines turn this into a rich result, not just a blue link. */
const jsonLd = (o: unknown): string => `<script type="application/ld+json">${JSON.stringify(o).replace(/[<>&]/g, c => (c === '<' ? '\\u003c' : c === '>' ? '\\u003e' : '\\u0026'))}</script>`;
const GAME_SCHEMA = {
  '@context': 'https://schema.org', '@type': 'VideoGame',
  name: SITE, url: `${HOME}/play`, description: ABOUT, image: SHARE,
  applicationCategory: 'Game', operatingSystem: 'Web browser', playMode: 'SinglePlayer',
  genre: ['Action', 'Roguelike', 'Survival'], gamePlatform: ['Web browser'], inLanguage: ['en', 'fil'],
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
};
const SITE_SCHEMA = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE, url: `${HOME}/`, description: ABOUT };

const head = (title: string, path: string, structured: readonly unknown[]): string => `<meta name="description" content="${ABOUT}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${HOME}${path}">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/logo.svg" type="image/svg+xml"><link rel="icon" href="/img/icon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/img/icon-180.png">
<meta name="theme-color" content="#0f1828"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="Lamplighter">
<meta property="og:site_name" content="${SITE}"><meta property="og:locale" content="en_US"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${ABOUT}"><meta property="og:url" content="${HOME}${path}"><meta property="og:image" content="${SHARE}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${SITE}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${ABOUT}"><meta name="twitter:image" content="${SHARE}">
${structured.map(jsonLd).join('\n')}`;
export const HEAD = { play: head(TITLE.play, '/play', [GAME_SCHEMA]) + `\n<script>if('serviceWorker'in navigator&&!/[?&]watch/.test(location.search))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))</script>` };

/** The two pages a search engine should find. */
export const sitemap = (): string => `<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n<url><loc>${HOME}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n<url><loc>${HOME}/play</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>\n<url><loc>${HOME}/devlogs</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>\n</urlset>\n`;
export const robots = (): string => `User-agent: *\nAllow: /\n\nSitemap: ${HOME}/sitemap.xml\n`;

/** Places in the order of the road. The names and notes live with the drawings, in the engine. */
const PLACES: Readonly<Record<MapId, readonly [name: string, note: string]>> = {
  marsh: ['The causeway', 'Split logs over black water. The road is quick underfoot, the ponds are not.'], town: ['Tallowmere', 'Narrow streets and shut doors. Walls stop whatever is spat at you, so use them.'],
  wood: ['The drowned wood', 'Old trees standing in water. The brambles catch at your cloak and prick.'], yard: ['The forgotten cemetery', 'Four hundred years of neighbours. Some of them have stopped lying down.'],
  ice: ['The frozen mere', 'Black ice under the snow. You will not stop where you mean to.'], shore: ['The far shore', 'Where the road comes out. Marsh gas burns here by itself, and does not care who stands in it.'],
  vault: ['The drowned observatory', 'Orrin put its best roof on the building with the holes in it. Then the sea came, and looked through them too.'],
  cinder: ['The Cinder Fen', 'A village that burned down and kept burning. The ash does not melt, and neither does the ground.'],
  glass: ['The Glass Wastes', 'A desert paved with the observatory’s broken sky. It is slippery, and it cuts.'],
  throne: ['The Sunken Throne', 'A cathedral with the sea inside it. The tide moves the furniture, and old kings.'],
};
export const placeNotes = PLACES;
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
const word = (n: number): string => WORDS[n] ?? String(n), Word = (n: number): string => word(n).replace(/^./, c => c.toUpperCase());

const when = (iso: string): string => { const d = new Date(iso); const mm = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0'), yy = d.getFullYear(); let h = d.getHours(); const am = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; const mi = String(d.getMinutes()).padStart(2, '0'); return `${mm}/${dd}/${yy} ${String(h).padStart(2, '0')}:${mi} ${am}`; };
const devlogItem = (d: typeof DEVLOGS[number], open = false): string => `<details class="devlog"${open ? ' open' : ''}><summary><div class="devtop"><time datetime="${d.at}">${when(d.at)}</time><span class="tag">${d.tag}</span></div><h3>${d.title}</h3><span class="chev" aria-hidden="true"></span></summary><div class="devbody">${d.img ? `<img src="/img/${d.img}.webp" width="960" height="600" loading="lazy" alt="">` : ''}${d.body.map(p => `<p>${p}</p>`).join('')}</div></details>`;

/** Makes a style sheet smaller. The spaces round + stay, because calc(1px+2px) is not valid, and so does one before a colon, because `body :is(b)` is not `body:is(b)`. */
export const minCSS = (code: string): string => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>~])\s*/g, '$1').replace(/: /g, ':').replace(/;}/g, '}').trim();
export async function frontPage(): Promise<string> {
  const art = await Bun.file('src/web/art.json').json().catch(() => ({})) as Record<string, string>, css = minCSS(await Bun.file('src/web/site.css').text()), js = await Bun.file('src/web/site.js').text();
  const pic = (k: string, n: number): string => `<img src="${art[k] ?? ''}" width="${n}" height="${n}" alt="">`, maps = Object.keys(PLACES) as MapId[];
  const lamp = `<i class="lamp" aria-hidden="true">${LOGO}</i>`, section = (id: string, title: string, body: string): string => `<section id="${id}"><div class="top">${lamp}<h2>${title}</h2></div>${body}</section>`;
  const page = await Bun.file('src/web/front.html').text(), fill: Record<string, string> = {
    head: head(TITLE.home, '/', [SITE_SCHEMA, GAME_SCHEMA]), title: TITLE.home, css: '\n' + css, js: '\n' + js, logo: LOGO,
    heroPick: HERO_IDS.map((k, i) => `<button data-hero="${k}" aria-pressed="${i === 0}" title="${HEROES[k].name}">${pic('!' + k, 36)}<span class="off">${HEROES[k].name}</span></button>`).join(''),
    mapPick: maps.map((k, i) => `<button data-map="${k}" aria-pressed="${i === 0}" title="${PLACES[k][0]}">${pic('@' + k, 36)}<span class="off">${PLACES[k][0]}</span></button>`).join(''),
    heroes: section('heroes', `${Word(HERO_IDS.length)} lamplighters`, `<p class="lead">You start as Wren. Everybody else is earned by something you do on the road, never bought. The yellow lines say what it takes.</p>
<div class="cards">${HERO_IDS.map(k => { const h = HEROES[k]; return `<button class="card" data-hero="${k}" style="--c:${h.col}">${pic('!' + k, 72)}<span><b>${h.name}</b><em>${h.title}</em><span>${h.speciality}</span><small>${h.unlock.length ? h.unlock.map(g => g.hint ?? g.text).join('<br>') : 'With you from the start'}</small></span></button>`; }).join('')}</div>`),
    places: section('places', `${Word(maps.length)} places on the way`, `<div class="places">${maps.map(k => `<button class="place" data-map="${k}"><img src="/img/${k}.webp" width="960" height="600" loading="lazy" alt="A fight in ${PLACES[k][0].replace(/^The /, 'the ')}"><span><b>${PLACES[k][0]}</b><span>${PLACES[k][1]}</span></span></button>`).join('')}</div>`),
    weapons: section('weapons', 'Five weapons at once', `<p class="lead">Choose from ${word(WEAPON_IDS.length)}. Each one becomes something else when it is fully grown, and they work on each other in <i>${COMBOS.length.toLocaleString('en')}</i> combinations.</p>
<ul class="arms">${WEAPON_IDS.map(k => `<li>${pic(k, 48)}<span class="arrow" aria-hidden="true"></span>${pic(k + '*', 48)}<span><b>${WEAPONS[k].evo.name}</b><small>from ${WEAPONS[k].name.toLowerCase()}</small></span></li>`).join('')}</ul>
<h3>Or make one out of two</h3><p class="lead">${Word(FUSION_IDS.length)} pairs belong together. Bring both to level six, and your next level offers to join them. The joined one does something new, still counts as both in every combination, and leaves a slot free.</p>
<ul class="joins">${FUSION_IDS.map(k => { const f = FUSIONS[k], [a, b] = f.from!; return `<li>${pic(k + '*', 72)}<span><b>${f.name}</b><small>${WEAPONS[a]!.name} + ${WEAPONS[b]!.name}</small><span>${f.perks[3]}</span></span></li>`; }).join('')}</ul>`),
    motts: section('motts', 'Somebody small comes along', `<p class="lead"><i>${MOTTS.length}</i> Motts are out there in the dark. When one finds you, it brings a gift and helps in a fight.</p><div class="motts">${MOTTS.map(m => `<figure>${pic('?' + m.id, 72)}<figcaption>${m.name}</figcaption></figure>`).join('')}</div>`),
    devlogs: section('devlogs', 'Devlogs from the road', `<p class="lead">Short notes from building the game — new places, boss trouble, and everything in between. The day-to-day posts are on Instagram: <a href="https://www.instagram.com/buttermufflesdev/">follow @buttermufflesdev</a>.</p><div class="devlogs">${DEVLOGS.slice(0, 3).map((d, i) => devlogItem(d, i === 0)).join('')}</div><p class="more"><a class="btn" href="/devlogs">Show more devlogs</a></p>`),
    install: section('install', 'Keep it on your phone', `<div class="keep"><div><p class="lead">Installed, it opens like any other app, fills the screen and works without a connection.</p><p id="how"></p><div class="row"><button id="add" class="go" hidden>Install the game</button><a class="btn" href="/play">Play in the browser</a></div></div><img class="phone" src="/img/phone.webp" width="780" height="1600" loading="lazy" alt="The game on a phone, held upright"></div>`),
    maps: String(Object.keys(MAPS).length),
  };
  return page.replace(/<!--(\w+)-->|\/\*(\w+)\*\//g, (all, a: string, b: string) => fill[a ?? b] ?? all);
}
export async function devlogsPage(): Promise<string> {
  // The front page's script looks for the heroes, the window and the install button, none of which are here. The entries open and close without one.
  const css = minCSS(await Bun.file('src/web/site.css').text()), js = `if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));`;
  const page = await Bun.file('src/web/devlogs.html').text();
  const fill: Record<string, string> = {
    head: head(TITLE.devlogs, '/devlogs', [SITE_SCHEMA]),
    title: TITLE.devlogs, css: '\n' + css, js: '\n' + js, logo: LOGO,
    items: DEVLOGS.map((d, i) => devlogItem(d, i === 0)).join(''),
  };
  return page.replace(/<!--(\w+)-->|\/\*(\w+)\*\//g, (all, a: string, b: string) => fill[a ?? b] ?? all);
}

export const worker = (version: string, code: string, pages: string): string => code.replace('/*version*/', version).replace('/*letters*/', [...new Set([...pages.matchAll(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/g)].map(m => m[0].replaceAll('&amp;', '&')))].map(u => `'${u}'`).join(', '));
