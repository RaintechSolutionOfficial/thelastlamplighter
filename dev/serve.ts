/** Serves dist the way the live site does (short addresses, same headers): bun dev/serve.ts [port] */
export const serve = (port = 8742) => Bun.serve({
  port, hostname: '127.0.0.1',
  async fetch(req) {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p.includes('..')) return new Response('No', { status: 400 });
    if (p === '/') p = '/index.html'; else if (!/\.\w+$/.test(p)) p += '.html';
    const f = Bun.file('dist' + p);
    return /^\/\.|vercel\.json$/.test(p) || !await f.exists() ? new Response('Not found', { status: 404 }) : new Response(f, { headers: { 'Cache-Control': 'no-cache', 'Content-Security-Policy': "frame-ancestors 'self'", 'X-Content-Type-Options': 'nosniff' } });
  },
});
if (import.meta.main) console.log('http://localhost:' + serve(Number(process.argv[2]) || 8742).port);
