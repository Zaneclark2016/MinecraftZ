// MinecraftZ web host for Railway: serves the game and passes /cloud/api/... through to the Cloudflare worker.
// No dependencies; needs Node 18+.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const WORKER = (process.env.WORKER_URL || 'https://minecraftz-worlds.zaneclark16.workers.dev').replace(/\/+$/, '');
const ROOT = __dirname;
const FILES = {
  '/': 'index.html', '/index.html': 'index.html',
  '/service-worker.js': 'service-worker.js',
  '/minecraft.png': 'minecraft.png',
  '/admin': 'admin/index.html', '/admin/': 'admin/index.html', '/admin/index.html': 'admin/index.html',
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };
const MAX_BODY = 2 * 1024 * 1024;

// ---- per-player rate limits (the worker only sees this server's address, so it cannot tell players apart) ----
const buckets = new Map();
function allow(key, max) {
  const now = Date.now(), b = buckets.get(key);
  if (!b || now - b.t > 60000) { buckets.set(key, { t: now, n: 1 }); return true; }
  return ++b.n <= max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.t > 60000) buckets.delete(k); }, 30000).unref();
function clientIp(req) {
  const real = req.headers['x-real-ip'];
  if (real) return String(real).trim();
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return xff.length ? xff[xff.length - 1] : (req.socket.remoteAddress || '?');
}
// stricter limits on the endpoints the worker also limits by address
function limitFor(method, p) {
  if (method === 'POST' && /^\/api\/account\/(login|register)$/.test(p)) return ['auth', 20];
  if (/^\/api\/codes(\/|$)/.test(p)) return ['codes', 20];
  return ['all', 600];
}

function send(res, code, body, headers) {
  res.writeHead(code, Object.assign({ 'x-content-type-options': 'nosniff' }, headers || {}));
  res.end(body);
}

async function proxy(req, res, rest) {
  const u = new URL(rest, 'http://x');
  if (!u.pathname.startsWith('/api/')) return send(res, 404, 'Not found', { 'content-type': 'text/plain' });
  const ip = clientIp(req), [kind, max] = limitFor(req.method, u.pathname);
  if (!allow(kind + '|' + ip, max) || !allow('all|' + ip, 600)) return send(res, 429, JSON.stringify({ error: 'Too many requests. Wait a minute.' }), { 'content-type': 'application/json' });
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > MAX_BODY) return send(res, 413, JSON.stringify({ error: 'Too much data.' }), { 'content-type': 'application/json' }); chunks.push(c); }
  const body = Buffer.concat(chunks);
  const headers = {};
  for (const h of ['content-type', 'authorization']) if (req.headers[h]) headers[h] = req.headers[h];
  try {
    const r = await fetch(WORKER + u.pathname + u.search, {
      method: req.method, headers,
      body: req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS' ? undefined : body,
      signal: AbortSignal.timeout(25000),
    });
    const out = Buffer.from(await r.arrayBuffer());
    const h = { 'content-type': r.headers.get('content-type') || 'application/json', 'cache-control': 'no-store' };
    send(res, r.status, out, h);
  } catch (e) {
    send(res, 502, JSON.stringify({ error: 'The cloud service could not be reached.' }), { 'content-type': 'application/json' });
  }
}

http.createServer((req, res) => {
  const url = req.url || '/';
  const p = url.split('?')[0];
  if (p === '/healthz') return send(res, 200, 'ok', { 'content-type': 'text/plain' });
  if (p.startsWith('/cloud/')) { proxy(req, res, url.slice('/cloud'.length)).catch(() => send(res, 500, 'Error', { 'content-type': 'text/plain' })); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', { 'content-type': 'text/plain' });
  const file = FILES[p];
  if (!file) return send(res, 404, 'Not found', { 'content-type': 'text/plain' });
  fs.readFile(path.join(ROOT, file), (err, data) => {
    if (err) return send(res, 404, 'Not found', { 'content-type': 'text/plain' });
    const html = file.endsWith('.html') || file.endsWith('.js');
    send(res, 200, req.method === 'HEAD' ? '' : data, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': html ? 'no-cache' : 'public, max-age=86400' });
  });
}).listen(PORT, () => console.log('MinecraftZ host listening on ' + PORT));
