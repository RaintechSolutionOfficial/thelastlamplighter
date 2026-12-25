/** Puts pictures on one sheet to look them over: bun dev/sheet.ts out.png width file file ... */
import { edge } from './edge.ts';
const [out, w, ...files] = process.argv.slice(2), b = await edge(), pics = await Promise.all(files.map(async f => `data:image/${f.endsWith('jpg') ? 'jpeg' : f.split('.').pop()};base64,` + Buffer.from(await Bun.file(f).arrayBuffer()).toString('base64')));
await b.size(1500, 1000); await b.go('about:blank', 200); await b.run(`document.body.style='margin:0;background:#456;display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px';document.body.innerHTML=${JSON.stringify(pics.map(p => `<img src="${p}" style="width:${w}px;height:auto">`).join(''))};Promise.all([...document.images].map(i=>i.decode()))`);
const h = await b.run<number>('document.documentElement.scrollHeight'); await b.size(1500, h); await b.shot(out!); await b.close();
