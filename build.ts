/**
 * Builds the game into one self-contained page, index.html, and into dist, the site with its front page: bun build.ts
 * src/game and src/services are TypeScript modules, bundled and handed to the engine as named constants.
 * src/engine holds the engine: plain JavaScript files that share one scope, joined in manifest order.
 */
import { cp, mkdir, readdir } from 'node:fs/promises';
import { LOGO } from './src/web/logo.ts';
import { HEAD, TITLE, devlogsPage, frontPage, robots, sitemap, worker } from './src/web/site.ts';

const bundle = await Bun.build({ entrypoints: ['src/index.ts'], target: 'browser', format: 'iife', minify: { syntax: true, whitespace: true } });
if (!bundle.success) { for (const m of bundle.logs) console.error(m); process.exit(1); }
const modules = await bundle.outputs[0]!.text();
const names = Object.keys((await import('./src/index.ts')).api).sort();

const manifest = JSON.parse(await Bun.file('src/engine/manifest.json').text()) as string[];
const files = manifest.map(p => `src/engine/${p}`);
const parts = await Promise.all(files.map(f => Bun.file(f).text())), show = await Bun.file('src/web/show.js').text();
const engine = [...parts.slice(0, -1), show, ...parts.slice(-1)].join(''); // everything, to look for clashes
const clash = names.filter(n => new RegExp(`^(?:const|let|function|class) ${n}\\b`, 'm').test(engine));
if (clash.length) { console.error('Declared in the engine and in a module: ' + clash.join(', ')); process.exit(1); }

// Two functions with one name would silently replace each other, because the engine files share a scope.
const seen = new Map<string, number>();
for (const m of engine.matchAll(/(?:^|[;}\n])\s*(?:async )?function (\w+)\(/g)) seen.set(m[1]!, (seen.get(m[1]!) ?? 0) + 1);
const twice = [...seen].filter(([, n]) => n > 1).map(([n]) => n);
if (twice.length) { console.error('Declared twice in the engine: ' + twice.join(', ')); process.exit(1); }

const minJS = (code: string): string => new Bun.Transpiler({ loader: 'js', minifyWhitespace: true, minifySyntax: true } as any).transformSync(code);
const minCSS = (code: string): string => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>+~])\s*/g, '$1').replace(/;}/g, '}').trim();
const css = minCSS(await Bun.file('src/styles.css').text()), shell = await Bun.file('src/page.html').text();
function page(web: boolean): string {
  const last = parts.length - 1, body = web ? [...parts.slice(0, last), show, parts[last]] : parts;
  const script = minJS(`"use strict";const WEB=${web};${modules}const {${names.join(',')}}=Lamplighter;\n${body.join('')}`);
  if (script.includes('</script')) { console.error('The script would end the page early.'); process.exit(1); }
  return (web ? shell.replace(/<meta name="claude:search"[^>]*>/, () => HEAD.play).replace('rel="stylesheet"', 'rel="stylesheet" crossorigin') : shell).replace('<!--logo-->', () => LOGO).replace('<!--title-->', () => (web ? TITLE.play : TITLE.plain)).replace('/*styles*/', () => css).replace('/*script*/', () => script);
}
const game = page(false), play = page(true);
await Bun.write('index.html', game);

// The site: front page, game, pictures, icons, and the worker that keeps a copy for playing offline.
await mkdir('dist', { recursive: true });
const front = await frontPage();
const devlogs = await devlogsPage();
await cp('src/web/img', 'dist/img', { recursive: true });
await Bun.write('dist/index.html', front);
await Bun.write('dist/devlogs.html', devlogs);
await Bun.write('dist/play.html', play);
await Bun.write('dist/logo.svg', LOGO);
await Bun.write('dist/favicon.ico', Bun.file('src/web/img/icon-32.png')); // browsers ask for this name by themselves, and take a PNG
await Bun.write('dist/manifest.webmanifest', await Bun.file('src/web/manifest.webmanifest').text());
await Bun.write('dist/vercel.json', await Bun.file('src/web/vercel.json').text());
await Bun.write('dist/robots.txt', robots());
await Bun.write('dist/sitemap.xml', sitemap());
const pictures = await Promise.all((await readdir('src/web/img')).sort().map(f => Bun.file('src/web/img/' + f).arrayBuffer()));
await Bun.write('dist/sw.js', worker(Bun.hash(front + devlogs + play + await Bun.file('src/web/manifest.webmanifest').text() + pictures.map(p => Bun.hash(p)).join()).toString(36), await Bun.file('src/web/worker.js').text(), front + devlogs + play));
const kb = (s: string): string => (s.length / 1024).toFixed(0);
console.log(`index.html ${kb(game)} KB, ${files.length} engine files, ${names.length} names from the modules\ndist: front page ${kb(front)} KB, devlogs ${kb(devlogs)} KB, game ${kb(play)} KB`);
