#!/usr/bin/env node
// Small static server for the web app. Node 20 or newer, nothing to install.
//   node server.mjs [--port 8080] [--host 127.0.0.1] [--dir web]
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (name, fallback) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : fallback; };
const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), arg('dir', 'web')));
const PORT = Number(arg('port', process.env.PORT || 8080));
const HOST = arg('host', process.env.HOST || '127.0.0.1');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream'
};

const server = createServer(async (req, res) => {
  const end = (code, text, headers = {}) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...headers }); res.end(text); };
  if (req.method !== 'GET' && req.method !== 'HEAD') return end(405, 'Method not allowed\n', { Allow: 'GET, HEAD' });
  let path, query;
  try { const u = new URL(req.url, 'http://x'); path = decodeURIComponent(u.pathname); query = u.search; } catch { return end(400, 'Bad request\n'); }
  let file = normalize(join(ROOT, path));
  if ((file !== ROOT && !file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) || path.includes('\0')) return end(403, 'Forbidden\n');
  let info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    if (!path.endsWith('/')) return end(301, '', { Location: encodeURI(path.replace(/^\/{2,}/, '/')) + '/' + query });
    file = join(file, 'index.html'); info = await stat(file).catch(() => null);
  }
  if (!info?.isFile()) return end(404, 'Not found\n');
  const headers = { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'Last-Modified': info.mtime.toUTCString() };
  let start = 0, last = info.size - 1, code = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    if (range[1]) { start = Number(range[1]); if (range[2]) last = Math.min(last, Number(range[2])); } else start = Math.max(0, info.size - Number(range[2]));
    if (start > last) return end(416, '', { 'Content-Range': `bytes */${info.size}` });
    code = 206; headers['Content-Range'] = `bytes ${start}-${last}/${info.size}`;
  }
  headers['Content-Length'] = last - start + 1;
  res.writeHead(code, headers);
  if (req.method === 'HEAD' || !info.size) return res.end();
  createReadStream(file, { start, end: last }).on('error', () => res.destroy()).pipe(res);
});
server.on('error', error => { console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is in use. Try: node server.mjs --port 8081` : error.message); process.exit(1); });
server.listen(PORT, HOST, () => console.log(`Al Mutawwa: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/`));
